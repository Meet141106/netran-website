import asyncio
import json
import logging
import os
import re
import uuid
import ipaddress
from contextlib import suppress
from datetime import datetime, timezone
from html import escape
from html.parser import HTMLParser
from pathlib import Path
from typing import List, Optional
from urllib.parse import urlparse

from dotenv import load_dotenv
from fastapi import FastAPI, APIRouter, HTTPException, UploadFile, File, Query
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, EmailStr, Field, ConfigDict
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from pymongo import ASCENDING, DESCENDING, IndexModel

from emergentintegrations.llm.chat import LlmChat, UserMessage, TextDelta, StreamDone

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / ".env")

mongo_url = os.environ["MONGO_URL"]
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ["DB_NAME"]]

INDEXES: dict[str, list[IndexModel]] = {
    "status_checks": [
        IndexModel([("id", ASCENDING)], name="id", unique=True),
        IndexModel([("timestamp", DESCENDING)], name="timestamp_desc"),
    ],
    "enquiries": [IndexModel([("created_at", DESCENDING)], name="created_desc")],
    "waitlist": [IndexModel([("email", ASCENDING)], name="email")],
    "newsletter": [IndexModel([("email", ASCENDING)], name="email")],
}


async def ensure_indexes() -> None:
    for collection, models in INDEXES.items():
        for model in models:
            try:
                await db[collection].create_indexes([model])
            except Exception as exc:
                logging.getLogger(__name__).error("ensure_indexes(%s.%s): %s", collection, model.document["name"], exc)


app = FastAPI()
api_router = APIRouter(prefix="/api")

OWNER_EMAIL = os.environ.get("OWNER_EMAIL", "contact@netran.in")

# ---------------- Managed email (Emergent proxy) ----------------
import httpx

EMAIL_BASE_URL = "https://integrations.emergentagent.com"
EMAIL_KEY = os.environ["EMERGENT_EMAIL_KEY"]
EMAIL_FROM_NAME = os.environ["EMAIL_FROM_NAME"]
EMAIL_REPLY_TO = os.environ.get("EMAIL_REPLY_TO")

_SHORTENERS = ("bit.ly", "tinyurl.com", "t.co", "is.gd", "cutt.ly", "goo.gl", "rebrand.ly")
_CRED_ASK = ("reply with your password", "reply with the code", "send your password", "cvv",
             "send us your password", "enter your password below", "confirm your card number",
             "your full card number", "seed phrase", "recovery phrase", "verify your card",
             "social security number", "confirm your bank details")
_HOSTISH = re.compile(r"\b(?:https?://)?((?:[a-z0-9-]+\.)+[a-z]{2,})", re.I)


def _host_ok(host: str) -> bool:
    if not host or "xn--" in host:
        return False
    try:
        ipaddress.ip_address(host)
        return False
    except ValueError:
        pass
    return not any(host == s or host.endswith("." + s) for s in _SHORTENERS)


def _same_site(shown: str, real: str) -> bool:
    return shown == real or real.endswith("." + shown) or shown.endswith("." + real)


class _EmailScan(HTMLParser):
    def __init__(self):
        super().__init__()
        self.tags, self.urls, self.anchors = set(), [], []
        self._href, self._text = None, []

    def handle_starttag(self, tag, attrs):
        self.tags.add(tag.lower())
        self.urls += [v for k, v in attrs if k.lower() in ("href", "src") and v]
        if tag.lower() == "a":
            self._href = dict((k.lower(), v) for k, v in attrs).get("href")
            self._text = []

    def handle_data(self, data):
        if self._href is not None:
            self._text.append(data)

    def handle_endtag(self, tag):
        if tag.lower() == "a" and self._href is not None:
            self.anchors.append((self._href, "".join(self._text)))
            self._href, self._text = None, []


def _assert_safe_email(subject: str, html: str) -> None:
    scan = _EmailScan()
    scan.feed(html)
    if scan.tags & {"form", "input", "textarea", "select"}:
        raise ValueError("No forms or input fields in email (G2)")
    body = f"{subject}\n{html}".lower()
    for p in _CRED_ASK:
        if p in body:
            raise ValueError(f"Email asks the recipient for credentials: {p!r} (G2)")
    for url in scan.urls:
        low = url.strip().lower()
        if low.startswith(("mailto:", "tel:", "cid:", "#")):
            continue
        if not low.startswith("https://"):
            raise ValueError(f"Email links/assets must be absolute https: {url!r} (G3)")
        host = urlparse(low).hostname or ""
        if not _host_ok(host) or urlparse(low).username is not None:
            raise ValueError(f"Shortened, numeric-host or credential-bearing URL: {url!r} (G3)")
    for href, text in scan.anchors:
        real = urlparse(href.strip().lower()).hostname or ""
        if not real:
            continue
        for m in _HOSTISH.finditer(text):
            if not _same_site(m.group(1).lower(), real):
                raise ValueError(f"Anchor text {m.group(1)!r} != real link host {real!r} (G3)")


async def send_email(*, to: str, subject: str, html: str, reply_to: str | None = None) -> str | None:
    _assert_safe_email(subject, html)
    payload = {"to": [to], "subject": subject, "html": html, "from_name": EMAIL_FROM_NAME}
    if reply_to or EMAIL_REPLY_TO:
        payload["contact_email"] = reply_to or EMAIL_REPLY_TO
    async with httpx.AsyncClient(timeout=30) as http:
        resp = await http.post(
            f"{EMAIL_BASE_URL}/api/v1/email/send",
            headers={"X-Email-Key": EMAIL_KEY},
            json=payload,
        )
    resp.raise_for_status()
    return resp.json().get("id")


def _owner_notify_html(title: str, rows: list[tuple[str, str]]) -> str:
    cells = "".join(
        f'<tr><td style="padding:6px 12px;color:#666;font-size:13px">{escape(k)}</td>'
        f'<td style="padding:6px 12px;font-size:13px"><strong>{escape(v)}</strong></td></tr>'
        for k, v in rows
    )
    return (
        f'<table role="presentation" width="100%" style="background:#f6f7fb;padding:24px">'
        f"<tr><td><table role=\"presentation\" width=\"100%\" style=\"max-width:560px;background:#ffffff;"
        f'border-radius:12px;border:1px solid #e6e8f0"><tr><td style="padding:24px;font-family:Arial,sans-serif">'
        f'<h2 style="margin:0 0 4px;font-size:18px">{escape(EMAIL_FROM_NAME)} — {escape(title)}</h2>'
        f'<p style="margin:0 0 16px;color:#666;font-size:13px">New submission from netran.in</p>'
        f'<table role="presentation" width="100%">{cells}</table>'
        f'<p style="margin:16px 0 0;font-size:12px;color:#888">Reply within 24 hours — it\'s the promise. '
        f'Sent by {escape(EMAIL_FROM_NAME)}. We never ask for your password or card details by email.</p>'
        f"</td></tr></table></td></tr></table>"
    )


# ---------------- Models ----------------
class StatusCheck(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    client_name: str
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class StatusCheckCreate(BaseModel):
    client_name: str


class EnquiryIn(BaseModel):
    name: str = Field(min_length=2, max_length=80)
    email: EmailStr
    company: Optional[str] = Field(default=None, max_length=80)
    service_type: str = Field(max_length=60)
    budget: str = Field(max_length=40)
    timeline: str = Field(max_length=40)
    details: str = Field(min_length=10, max_length=4000)
    attachment: Optional[str] = Field(default=None, max_length=160)


class WaitlistIn(BaseModel):
    email: EmailStr
    product: str = Field(max_length=60)


class NewsletterIn(BaseModel):
    email: EmailStr


class IdeaIn(BaseModel):
    idea: str = Field(min_length=4, max_length=400)
    session_id: Optional[str] = None


def _iso(dt: datetime) -> str:
    return dt.isoformat()


# ---------------- Core routes ----------------
@api_router.get("/")
async def root():
    return {"message": "Netran API — from idea to shipped, fast."}


@api_router.get("/health")
async def health():
    return {"ok": True, "studio": "netran", "location": "Mumbai, India"}


@api_router.post("/status", response_model=StatusCheck)
async def create_status_check(input: StatusCheckCreate):
    status_obj = StatusCheck(**input.model_dump())
    doc = status_obj.model_dump()
    doc["timestamp"] = _iso(doc["timestamp"])
    _ = await db.status_checks.insert_one(doc)
    return status_obj


@api_router.get("/status", response_model=List[StatusCheck])
async def get_status_checks(limit: int = Query(20, ge=1, le=100)):
    items = await db.status_checks.find({}, {"_id": 0}).sort("timestamp", -1).limit(limit).to_list(limit)
    for check in items:
        if isinstance(check["timestamp"], str):
            check["timestamp"] = datetime.fromisoformat(check["timestamp"])
    return items


# ---------------- Forms ----------------
@api_router.post("/contact")
async def submit_contact(data: EnquiryIn):
    doc = data.model_dump()
    doc.update({"id": str(uuid.uuid4()), "created_at": _iso(datetime.now(timezone.utc))})
    await db.enquiries.insert_one(doc)

    email_sent = True
    try:
        rows = [
            ("Name", doc["name"]),
            ("Email", doc["email"]),
            ("Company", doc.get("company") or "—"),
            ("Service", doc["service_type"]),
            ("Budget", doc["budget"]),
            ("Timeline", doc["timeline"]),
            ("Attachment", doc.get("attachment") or "—"),
            ("Details", doc["details"]),
        ]
        await send_email(
            to=OWNER_EMAIL,
            subject=f"New project enquiry — {doc['name']}",
            html=_owner_notify_html("New project enquiry", rows),
        )
    except Exception as exc:
        email_sent = False
        logging.getLogger(__name__).warning("contact notify failed: %s", exc)
    return {"ok": True, "id": doc["id"], "email_sent": email_sent}


@api_router.post("/waitlist")
async def join_waitlist(data: WaitlistIn):
    email = data.email.lower()
    existing = await db.waitlist.find_one({"email": email}, {"_id": 0})
    if existing:
        return {"ok": True, "already": True}
    doc = data.model_dump()
    doc.update({"email": email, "id": str(uuid.uuid4()), "created_at": _iso(datetime.now(timezone.utc))})
    await db.waitlist.insert_one(doc)
    try:
        await send_email(
            to=OWNER_EMAIL,
            subject=f"Waitlist signup — {data.product}",
            html=_owner_notify_html("Waitlist signup", [("Product", data.product), ("Email", email)]),
        )
    except Exception as exc:
        logging.getLogger(__name__).warning("waitlist notify failed: %s", exc)
    return {"ok": True, "already": False}


@api_router.post("/newsletter")
async def subscribe_newsletter(data: NewsletterIn):
    email = data.email.lower()
    existing = await db.newsletter.find_one({"email": email}, {"_id": 0})
    if existing:
        return {"ok": True, "already": True}
    doc = {"email": email, "id": str(uuid.uuid4()), "created_at": _iso(datetime.now(timezone.utc))}
    await db.newsletter.insert_one(doc)
    return {"ok": True, "already": False}


@api_router.post("/upload")
async def upload_file(file: UploadFile = File(...)):
    if file.size and file.size > 5 * 1024 * 1024:
        raise HTTPException(status_code=413, detail="File too large — 5 MB max")
    contents = await file.read()
    if len(contents) > 5 * 1024 * 1024:
        raise HTTPException(status_code=413, detail="File too large — 5 MB max")
    safe_name = re.sub(r"[^A-Za-z0-9._-]", "_", file.filename or "attachment")[:80]
    stored = f"{uuid.uuid4().hex[:8]}_{safe_name}"
    updir = ROOT_DIR / "uploads"
    updir.mkdir(exist_ok=True)
    (updir / stored).write_bytes(contents)
    return {"ok": True, "filename": safe_name}


# ---------------- Playground AI ----------------
IDEA_SYSTEM = (
    "You are the Netran Builder Copilot for Netran, a studio in Mumbai that ships AI products, apps and games. "
    "A visitor gives you a product idea. Reply in plain-spoken, friendly English with short sentences and NO emojis. "
    "Structure, each on its own line using these exact prefixes: "
    "PITCH: one line pitch. FEATURES: three core features separated by ' | '. "
    "STACK: one suggested tiny stack. PLAN: a 2-week MVP plan in 4 steps separated by ' | '. "
    "HONEST: one sentence on the biggest risk of the idea. Keep the whole answer under 170 words."
)


@api_router.post("/ai/idea")
async def ai_idea(data: IdeaIn):
    idea = data.idea.strip()
    if len(idea) < 4:
        raise HTTPException(status_code=400, detail="Give the idea a few more words")
    session_id = data.session_id or str(uuid.uuid4())
    try:
        chat = LlmChat(
            api_key=os.environ["EMERGENT_LLM_KEY"],
            session_id=f"netran-playground-{session_id}",
            system_message=IDEA_SYSTEM,
        ).with_model("openai", "gpt-5.4")
    except KeyError:
        raise HTTPException(status_code=503, detail="AI is not configured right now")

    async def gen():
        chunks: list[str] = []
        try:
            async for ev in chat.stream_message(UserMessage(text=idea)):
                if isinstance(ev, TextDelta):
                    chunks.append(ev.content)
                    yield f"data: {json.dumps({'delta': ev.content})}\n\n"
                elif isinstance(ev, StreamDone):
                    break
        except Exception as exc:
            logging.getLogger(__name__).error("ai_idea stream failed: %s", exc)
            yield f"data: {json.dumps({'error': 'The copilot hit a rapid. Try again in a moment.'})}\n\n"
            return
        try:
            await db.playground_sessions.insert_one({
                "id": str(uuid.uuid4()),
                "session_id": session_id,
                "idea": idea,
                "response": "".join(chunks)[:4000],
                "created_at": _iso(datetime.now(timezone.utc)),
            })
        except Exception as exc:
            logging.getLogger(__name__).warning("playground log failed: %s", exc)
        yield f"data: {json.dumps({'done': True})}\n\n"

    return StreamingResponse(
        gen(),
        media_type="text/event-stream",
        headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"},
    )


app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get("CORS_ORIGINS", "*").split(","),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(level=logging.INFO, format="%(asctime)s - %(name)s - %(levelname)s - %(message)s")
logger = logging.getLogger(__name__)


@app.on_event("startup")
async def start_index_build():
    app.state.index_task = asyncio.create_task(ensure_indexes())


@app.on_event("shutdown")
async def shutdown_db_client():
    app.state.index_task.cancel()
    with suppress(asyncio.CancelledError):
        await app.state.index_task
    client.close()
