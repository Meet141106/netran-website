import asyncio
import csv
import hmac
import io
import json
import logging
import os
import re
import secrets
import time
import uuid
import ipaddress
import smtplib
import ssl
import zipfile
from collections import defaultdict, deque
from contextlib import suppress
from datetime import datetime, timedelta, timezone
from email.message import EmailMessage
from email.utils import formataddr, formatdate, make_msgid
from html import escape
from html.parser import HTMLParser
from pathlib import Path
from typing import List, Literal, Optional
from urllib.parse import urlparse

from dotenv import load_dotenv
import httpx
from fastapi import FastAPI, APIRouter, Depends, Header, HTTPException, Request, UploadFile, File, Query
from fastapi.responses import HTMLResponse, JSONResponse, StreamingResponse
from pydantic import BaseModel, EmailStr, Field, ConfigDict
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from pymongo import ASCENDING, DESCENDING, IndexModel

from emergentintegrations.llm.chat import LlmChat, UserMessage, TextDelta, StreamDone
from email_templates import (
    render_newsletter_campaign_email,
    render_newsletter_welcome_email,
    render_owner_enquiry_email,
    render_structured_campaign_body,
    render_unsubscribe_confirm_email,
    render_visitor_ack_email,
)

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
    "uploads": [
        IndexModel([("id", ASCENDING)], name="id", unique=True),
        IndexModel([("expires_at", ASCENDING)], name="expires_at_ttl", expireAfterSeconds=0),
    ],
}


async def ensure_indexes() -> None:
    for collection, models in INDEXES.items():
        for model in models:
            try:
                await db[collection].create_indexes([model])
            except Exception as exc:
                logging.getLogger(__name__).error("ensure_indexes(%s.%s): %s", collection, model.document["name"], exc)


ENABLE_API_DOCS = os.environ.get("ENABLE_API_DOCS", "false").lower() == "true"

app = FastAPI(
    docs_url="/docs" if ENABLE_API_DOCS else None,
    redoc_url="/redoc" if ENABLE_API_DOCS else None,
    openapi_url="/openapi.json" if ENABLE_API_DOCS else None,
)
api_router = APIRouter(prefix="/api")

# ---------------- Security: Rate Limiting, Upload Validation, CORS, Admin Auth ----------------
DEFAULT_CORS_ORIGINS = ["https://netran.in", "https://www.netran.in"]


def _parse_cors_origins(raw: str | None) -> list[str]:
    if not raw:
        return list(DEFAULT_CORS_ORIGINS)
    origins = [o.strip().rstrip("/") for o in raw.split(",") if o.strip() and o.strip() != "*"]
    return origins or list(DEFAULT_CORS_ORIGINS)


class _SlidingWindowRateLimiter:
    def __init__(self) -> None:
        self._hits: dict[tuple[str, str], deque[float]] = defaultdict(deque)
        self._lock = asyncio.Lock()

    async def check(self, bucket: str, key: str, limit: int, window_seconds: int) -> tuple[bool, int]:
        now = time.monotonic()
        cutoff = now - window_seconds
        async with self._lock:
            q = self._hits[(bucket, key)]
            while q and q[0] <= cutoff:
                q.popleft()
            if len(q) >= limit:
                retry_after = max(1, int(window_seconds - (now - q[0])) + 1)
                return False, retry_after
            q.append(now)
            return True, 0

    def reset(self) -> None:
        self._hits.clear()


rate_limiter = _SlidingWindowRateLimiter()


def _client_ip(request: Request) -> str:
    fwd = request.headers.get("x-forwarded-for")
    if fwd:
        first = fwd.split(",")[0].strip()
        if first:
            return first
    return request.client.host if request.client else "unknown"


def rate_limit(bucket: str, limit: int, window_seconds: int = 60):
    async def _dep(request: Request) -> None:
        allowed, retry_after = await rate_limiter.check(bucket, _client_ip(request), limit, window_seconds)
        if not allowed:
            raise HTTPException(
                status_code=429,
                detail="Too many requests. Please try again shortly.",
                headers={"Retry-After": str(retry_after)},
            )
    return _dep


def _require_admin_token(authorization: Optional[str] = Header(default=None)) -> None:
    expected = os.environ.get("ADMIN_API_TOKEN", "").strip()
    if not expected:
        raise HTTPException(status_code=403, detail="Endpoint disabled")
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Missing bearer token")
    provided = authorization.removeprefix("Bearer ").strip()
    if not hmac.compare_digest(provided, expected):
        raise HTTPException(status_code=403, detail="Invalid bearer token")


MAX_UPLOAD_BYTES = 5 * 1024 * 1024
ALLOWED_UPLOAD_MIMES: dict[str, set[str]] = {
    ".pdf": {"application/pdf"},
    ".png": {"image/png"},
    ".jpg": {"image/jpeg"},
    ".jpeg": {"image/jpeg"},
    ".webp": {"image/webp"},
    ".txt": {"text/plain"},
    ".docx": {"application/vnd.openxmlformats-officedocument.wordprocessingml.document"},
}


def _validate_upload_content(ext: str, content_type: str | None, data: bytes) -> None:
    if len(data) == 0:
        raise HTTPException(status_code=400, detail="Empty file is not allowed")
    if ext not in ALLOWED_UPLOAD_MIMES:
        raise HTTPException(status_code=415, detail="Unsupported file extension")
    if content_type:
        ct = content_type.split(";")[0].strip().lower()
        if ct and ct != "application/octet-stream" and ct not in ALLOWED_UPLOAD_MIMES[ext]:
            raise HTTPException(status_code=415, detail="MIME type does not match file extension")

    if ext == ".pdf":
        if not data.startswith(b"%PDF-"):
            raise HTTPException(status_code=415, detail="Invalid PDF file content")
    elif ext == ".png":
        if not data.startswith(b"\x89PNG\r\n\x1a\n"):
            raise HTTPException(status_code=415, detail="Invalid PNG file content")
    elif ext in (".jpg", ".jpeg"):
        if not data.startswith(b"\xff\xd8\xff"):
            raise HTTPException(status_code=415, detail="Invalid JPEG file content")
    elif ext == ".webp":
        if not (len(data) >= 12 and data[:4] == b"RIFF" and data[8:12] == b"WEBP"):
            raise HTTPException(status_code=415, detail="Invalid WEBP file content")
    elif ext == ".txt":
        if b"\x00" in data:
            raise HTTPException(status_code=415, detail="Invalid text file content")
        try:
            data.decode("utf-8")
        except UnicodeDecodeError:
            raise HTTPException(status_code=415, detail="Text file must be valid UTF-8")
    elif ext == ".docx":
        if not data.startswith(b"PK\x03\x04"):
            raise HTTPException(status_code=415, detail="Invalid DOCX file content")
        try:
            with zipfile.ZipFile(io.BytesIO(data)) as zf:
                names = zf.namelist()
                if "[Content_Types].xml" not in names or not any(n.startswith("word/") for n in names):
                    raise HTTPException(status_code=415, detail="Invalid DOCX archive structure")
        except zipfile.BadZipFile:
            raise HTTPException(status_code=415, detail="Corrupted DOCX archive")

OWNER_EMAIL = os.environ.get("OWNER_EMAIL", "contact@netran.in")

# ---------------- Zoho SMTP Service ----------------
SMTP_HOST = os.environ.get("SMTP_HOST", "smtp.zoho.in")
SMTP_PORT = int(os.environ.get("SMTP_PORT", 587))
SMTP_USERNAME = os.environ.get("SMTP_USERNAME")
SMTP_PASSWORD = os.environ.get("SMTP_PASSWORD")
SMTP_FROM_EMAIL = os.environ.get("SMTP_FROM_EMAIL", "contact@netran.in")
SMTP_FROM_NAME = os.environ.get("SMTP_FROM_NAME", "Netran")
OWNER_EMAIL = os.environ.get("OWNER_EMAIL", "contact@netran.in")
EMAIL_REPLY_TO = os.environ.get("EMAIL_REPLY_TO", "contact@netran.in")
SMTP_TIMEOUT = int(os.environ.get("SMTP_TIMEOUT", 15))
PUBLIC_SITE_URL = os.environ.get("PUBLIC_SITE_URL", "https://netran.in").rstrip("/")
API_PUBLIC_URL = os.environ.get("API_PUBLIC_URL", "").strip().rstrip("/")
MAX_NEWSLETTER_BATCH = min(max(1, int(os.environ.get("MAX_NEWSLETTER_BATCH", 25))), 50)
UPLOAD_RETENTION_DAYS = max(1, int(os.environ.get("UPLOAD_RETENTION_DAYS", 90)))

# ---------------- Zoho Mail HTTPS API (for environments blocking SMTP ports like Render Free) ----------------
EMAIL_PROVIDER = os.environ.get("EMAIL_PROVIDER", "auto").strip().lower()
ZOHO_ACCOUNTS_URL = os.environ.get("ZOHO_ACCOUNTS_URL", "https://accounts.zoho.in").rstrip("/")
ZOHO_MAIL_API_URL = os.environ.get("ZOHO_MAIL_API_URL", "https://mail.zoho.in").rstrip("/")
ZOHO_CLIENT_ID = os.environ.get("ZOHO_CLIENT_ID", "").strip()
ZOHO_CLIENT_SECRET = os.environ.get("ZOHO_CLIENT_SECRET", "").strip()
ZOHO_REFRESH_TOKEN = os.environ.get("ZOHO_REFRESH_TOKEN", "").strip()
ZOHO_ACCOUNT_ID = os.environ.get("ZOHO_ACCOUNT_ID", "").strip()
ZOHO_API_PACING_SECONDS = max(0.0, float(os.environ.get("ZOHO_API_PACING_SECONDS", "2.1")))
ZOHO_API_MAX_RETRIES = min(max(1, int(os.environ.get("ZOHO_API_MAX_RETRIES", "3"))), 5)
_zoho_token_cache: dict[str, object] = {"access_token": "", "expires_at": 0.0}
_zoho_token_lock = asyncio.Lock()
_zoho_send_lock = asyncio.Lock()
_zoho_last_send_ts = 0.0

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


def _send_smtp_sync(
    *,
    to_email: str,
    subject: str,
    html_content: str,
    text_content: str,
    reply_to: str | None = None,
) -> str:
    """Synchronous SMTP worker with STARTTLS; executes off the event loop via asyncio.to_thread."""
    if not SMTP_USERNAME or not SMTP_PASSWORD:
        raise ValueError("SMTP credentials not configured (SMTP_USERNAME or SMTP_PASSWORD is not set)")

    msg = EmailMessage()
    msg["Subject"] = subject
    msg["From"] = formataddr((SMTP_FROM_NAME, SMTP_FROM_EMAIL))
    msg["To"] = to_email
    reply_addr = reply_to or EMAIL_REPLY_TO
    if reply_addr:
        msg["Reply-To"] = reply_addr
    msg["Date"] = formatdate(localtime=True)
    domain = SMTP_FROM_EMAIL.split("@")[-1] if "@" in SMTP_FROM_EMAIL else "netran.in"
    msg["Message-ID"] = make_msgid(domain=domain)

    # Multi-part: clean plain-text fallback + HTML alternative
    msg.set_content(text_content or "Notification from Netran.")
    msg.add_alternative(html_content, subtype="html")

    context = ssl.create_default_context()
    with smtplib.SMTP(SMTP_HOST, SMTP_PORT, timeout=SMTP_TIMEOUT) as server:
        server.ehlo()
        server.starttls(context=context)
        server.ehlo()
        server.login(SMTP_USERNAME, SMTP_PASSWORD)
        server.send_message(msg)

    return msg["Message-ID"]


def _zoho_api_configured() -> bool:
    return bool(
        os.environ.get("ZOHO_CLIENT_ID", ZOHO_CLIENT_ID).strip()
        and os.environ.get("ZOHO_CLIENT_SECRET", ZOHO_CLIENT_SECRET).strip()
        and os.environ.get("ZOHO_REFRESH_TOKEN", ZOHO_REFRESH_TOKEN).strip()
        and os.environ.get("ZOHO_ACCOUNT_ID", ZOHO_ACCOUNT_ID).strip()
    )


def _validate_runtime_config() -> list[str]:
    """Return missing required environment variable names without ever logging or exposing values."""
    missing: list[str] = []
    for key in ("MONGO_URL", "DB_NAME", "ADMIN_API_TOKEN"):
        if not os.environ.get(key, "").strip():
            missing.append(key)
    provider = os.environ.get("EMAIL_PROVIDER", EMAIL_PROVIDER).strip().lower()
    if provider == "zoho_api":
        for key in ("ZOHO_CLIENT_ID", "ZOHO_CLIENT_SECRET", "ZOHO_REFRESH_TOKEN", "ZOHO_ACCOUNT_ID"):
            if not os.environ.get(key, "").strip():
                missing.append(key)
    elif provider == "smtp":
        for key in ("SMTP_USERNAME", "SMTP_PASSWORD"):
            if not os.environ.get(key, "").strip():
                missing.append(key)
    return missing


def _retry_delay_seconds(resp: httpx.Response | None, attempt: int) -> float:
    if resp is not None:
        ra = resp.headers.get("Retry-After", "").strip()
        if ra.isdigit():
            return min(10.0, max(1.0, float(ra)))
    return min(10.0, float(2 ** attempt))


async def _get_zoho_access_token(client_http: httpx.AsyncClient, *, force_refresh: bool = False) -> str:
    async with _zoho_token_lock:
        now = time.monotonic()
        cached = str(_zoho_token_cache.get("access_token") or "")
        expires_at = float(_zoho_token_cache.get("expires_at") or 0.0)
        if not force_refresh and cached and now < expires_at:
            return cached

        client_id = os.environ.get("ZOHO_CLIENT_ID", ZOHO_CLIENT_ID).strip()
        client_secret = os.environ.get("ZOHO_CLIENT_SECRET", ZOHO_CLIENT_SECRET).strip()
        refresh_token = os.environ.get("ZOHO_REFRESH_TOKEN", ZOHO_REFRESH_TOKEN).strip()
        accounts_url = os.environ.get("ZOHO_ACCOUNTS_URL", ZOHO_ACCOUNTS_URL).rstrip("/")

        if not (client_id and client_secret and refresh_token):
            raise ValueError("Zoho Mail API OAuth credentials are not configured")

        last_exc: Exception | None = None
        for attempt in range(ZOHO_API_MAX_RETRIES):
            try:
                resp = await client_http.post(
                    f"{accounts_url}/oauth/v2/token",
                    data={
                        "refresh_token": refresh_token,
                        "client_id": client_id,
                        "client_secret": client_secret,
                        "grant_type": "refresh_token",
                    },
                    timeout=SMTP_TIMEOUT,
                )
                if resp.status_code in (429, 502, 503, 504) and attempt < ZOHO_API_MAX_RETRIES - 1:
                    await asyncio.sleep(_retry_delay_seconds(resp, attempt))
                    continue
                resp.raise_for_status()
                payload = resp.json()
                access_token = payload.get("access_token")
                if not access_token:
                    raise ValueError("Zoho OAuth token response did not include access_token")
                expires_in = int(payload.get("expires_in", 3600))
                _zoho_token_cache["access_token"] = access_token
                _zoho_token_cache["expires_at"] = time.monotonic() + max(60, expires_in - 60)
                return access_token
            except httpx.TransportError as exc:
                last_exc = exc
                if attempt < ZOHO_API_MAX_RETRIES - 1:
                    await asyncio.sleep(_retry_delay_seconds(None, attempt))
                    continue
                raise
        if last_exc:
            raise last_exc
        raise ValueError("Failed to refresh Zoho OAuth token")


async def _send_zoho_api_async(
    *,
    to_email: str,
    subject: str,
    html_content: str,
) -> str | None:
    global _zoho_last_send_ts
    account_id = os.environ.get("ZOHO_ACCOUNT_ID", ZOHO_ACCOUNT_ID).strip()
    mail_api_url = os.environ.get("ZOHO_MAIL_API_URL", ZOHO_MAIL_API_URL).rstrip("/")
    if not account_id:
        raise ValueError("ZOHO_ACCOUNT_ID is not configured")

    pacing = max(0.0, float(os.environ.get("ZOHO_API_PACING_SECONDS", str(ZOHO_API_PACING_SECONDS))))
    async with httpx.AsyncClient(timeout=SMTP_TIMEOUT) as client_http:
        for attempt in range(ZOHO_API_MAX_RETRIES):
            force_refresh = attempt > 0 and _zoho_token_cache.get("access_token") == ""
            access_token = await _get_zoho_access_token(client_http, force_refresh=force_refresh)

            async with _zoho_send_lock:
                if pacing > 0:
                    elapsed = time.monotonic() - _zoho_last_send_ts
                    if _zoho_last_send_ts > 0 and elapsed < pacing:
                        await asyncio.sleep(pacing - elapsed)
                _zoho_last_send_ts = time.monotonic()

            try:
                resp = await client_http.post(
                    f"{mail_api_url}/api/accounts/{account_id}/messages",
                    headers={
                        "Authorization": f"Zoho-oauthtoken {access_token}",
                        "Content-Type": "application/json",
                    },
                    json={
                        "fromAddress": SMTP_FROM_EMAIL,
                        "toAddress": to_email,
                        "subject": subject,
                        "content": html_content,
                        "mailFormat": "html",
                        "askReceipt": "no",
                    },
                )
            except httpx.TransportError:
                if attempt < ZOHO_API_MAX_RETRIES - 1:
                    await asyncio.sleep(_retry_delay_seconds(None, attempt))
                    continue
                raise

            if resp.status_code == 401 and attempt < ZOHO_API_MAX_RETRIES - 1:
                _zoho_token_cache["access_token"] = ""
                _zoho_token_cache["expires_at"] = 0.0
                continue
            if resp.status_code in (429, 502, 503, 504) and attempt < ZOHO_API_MAX_RETRIES - 1:
                await asyncio.sleep(_retry_delay_seconds(resp, attempt))
                continue

            resp.raise_for_status()
            data = resp.json()
            return str((data.get("data") or {}).get("messageId") or "") or None
    return None


async def send_email(
    *,
    to: str,
    subject: str,
    html: str,
    text: str | None = None,
    reply_to: str | None = None,
) -> str | None:
    _assert_safe_email(subject, html)
    provider = os.environ.get("EMAIL_PROVIDER", EMAIL_PROVIDER).strip().lower()
    use_zoho_api = provider == "zoho_api" or (provider == "auto" and _zoho_api_configured())
    if use_zoho_api:
        return await _send_zoho_api_async(to_email=to, subject=subject, html_content=html)

    plain_text = text or re.sub(r"<[^>]+>", " ", html).strip()
    return await asyncio.to_thread(
        _send_smtp_sync,
        to_email=to,
        subject=subject,
        html_content=html,
        text_content=plain_text,
        reply_to=reply_to,
    )


def _owner_notify_text(title: str, rows: list[tuple[str, str]]) -> str:
    lines = [f"{SMTP_FROM_NAME} — {title}", "New submission from netran.in", "=" * 36]
    for k, v in rows:
        lines.append(f"{k}: {v}")
    lines.append("=" * 36)
    lines.append(f"Reply within 24 hours. Sent by {SMTP_FROM_NAME}.")
    return "\n".join(lines)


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
        f'<h2 style="margin:0 0 4px;font-size:18px">{escape(SMTP_FROM_NAME)} — {escape(title)}</h2>'
        f'<p style="margin:0 0 16px;color:#666;font-size:13px">New submission from netran.in</p>'
        f'<table role="presentation" width="100%">{cells}</table>'
        f'<p style="margin:16px 0 0;font-size:12px;color:#888">Reply within 24 hours — it\'s the promise. '
        f'Sent by {escape(SMTP_FROM_NAME)}. We never ask for your password or card details by email.</p>'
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
    phone: Optional[str] = Field(default=None, max_length=30)
    company: Optional[str] = Field(default=None, max_length=80)
    subject: Optional[str] = Field(default=None, max_length=120)
    service_type: str = Field(max_length=60)
    budget: str = Field(max_length=40)
    timeline: str = Field(max_length=40)
    details: str = Field(min_length=10, max_length=4000)
    attachment: Optional[str] = Field(default=None, max_length=160)
    attachment_id: Optional[str] = Field(default=None, max_length=64)


class EnquiryUpdateIn(BaseModel):
    status: Optional[Literal["New", "Contacted", "In Progress", "Closed"]] = None
    notes: Optional[str] = Field(default=None, max_length=2000)


class WaitlistIn(BaseModel):
    email: EmailStr
    product: str = Field(max_length=60)


class NewsletterIn(BaseModel):
    email: EmailStr


class NewsletterSendIn(BaseModel):
    subject: str = Field(min_length=3, max_length=160)
    heading: Optional[str] = Field(default=None, max_length=200)
    body: Optional[str] = Field(default=None, max_length=20000)
    cta_text: Optional[str] = Field(default=None, max_length=80)
    cta_url: Optional[str] = Field(default=None, max_length=500)
    html_content: Optional[str] = Field(default=None, max_length=40000)
    text_content: Optional[str] = Field(default=None, max_length=20000)


class IdeaIn(BaseModel):
    idea: str = Field(min_length=4, max_length=400)
    session_id: Optional[str] = None


def _iso(dt: datetime) -> str:
    return dt.isoformat()


def _unsubscribe_url(token: str) -> str:
    candidate = os.environ.get("API_PUBLIC_URL", API_PUBLIC_URL).strip().rstrip("/") or PUBLIC_SITE_URL
    base = candidate if candidate.startswith("https://") else "https://api.netran.in"
    return f"{base}/api/newsletter/unsubscribe?token={token}"


def _csv_safe(val: object) -> str:
    s = "" if val is None else str(val)
    if s and s[0] in ("=", "+", "-", "@", "\t", "\r"):
        return "'" + s
    return s


# ---------------- Core routes ----------------
@api_router.get("/")
async def root():
    return {"message": "Netran API — from idea to shipped, fast."}


async def _readiness_response():
    missing = _validate_runtime_config()
    provider = os.environ.get("EMAIL_PROVIDER", EMAIL_PROVIDER).strip().lower()
    try:
        await asyncio.wait_for(db.command("ping"), timeout=3.0)
    except Exception:
        return JSONResponse(
            status_code=503,
            content={"ok": False, "studio": "netran", "db": "unavailable", "config_ok": len(missing) == 0},
        )
    return {
        "ok": True,
        "studio": "netran",
        "location": "Mumbai, India",
        "db": "ok",
        "email_provider": provider,
        "config_ok": len(missing) == 0,
    }


@app.get("/health/live")
@api_router.get("/health/live")
async def health_live():
    return {"ok": True, "status": "live", "studio": "netran"}


@app.get("/health/ready")
@api_router.get("/health/ready")
async def health_ready():
    return await _readiness_response()


@api_router.get("/health")
async def health():
    return await _readiness_response()


@api_router.post("/status", response_model=StatusCheck, dependencies=[Depends(_require_admin_token)])
async def create_status_check(input: StatusCheckCreate):
    status_obj = StatusCheck(**input.model_dump())
    doc = status_obj.model_dump()
    doc["timestamp"] = _iso(doc["timestamp"])
    _ = await db.status_checks.insert_one(doc)
    return status_obj


@api_router.get("/status", response_model=List[StatusCheck], dependencies=[Depends(_require_admin_token)])
async def get_status_checks(limit: int = Query(20, ge=1, le=100)):
    items = await db.status_checks.find({}, {"_id": 0}).sort("timestamp", -1).limit(limit).to_list(limit)
    for check in items:
        if isinstance(check["timestamp"], str):
            check["timestamp"] = datetime.fromisoformat(check["timestamp"])
    return items


# ---------------- Forms ----------------
@api_router.post("/contact", dependencies=[Depends(rate_limit("contact", 5, 60))])
async def submit_contact(data: EnquiryIn):
    email = data.email.lower()
    now = datetime.now(timezone.utc)
    dup_cutoff = _iso(now - timedelta(minutes=5))
    existing = await db.enquiries.find_one(
        {
            "email": email,
            "service_type": data.service_type,
            "details": data.details,
            "created_at": {"$gte": dup_cutoff},
        },
        {"_id": 0},
    )
    if existing:
        return {
            "ok": True,
            "id": existing["id"],
            "email_sent": bool(existing.get("email_sent", False)),
            "ack_sent": bool(existing.get("ack_sent", False)),
            "duplicate": True,
        }

    doc = data.model_dump()
    doc.update(
        {
            "email": email,
            "id": str(uuid.uuid4()),
            "created_at": _iso(now),
            "status": "New",
            "notes": "",
            "email_sent": False,
            "ack_sent": False,
        }
    )
    await db.enquiries.insert_one(doc)
    if doc.get("attachment_id"):
        with suppress(Exception):
            await db.uploads.update_one(
                {"id": doc["attachment_id"]},
                {"$set": {"enquiry_id": doc["id"]}},
            )

    owner_sent = True
    try:
        subj, html, text = render_owner_enquiry_email(doc)
        await send_email(
            to=OWNER_EMAIL,
            subject=subj,
            html=html,
            text=text,
            reply_to=doc["email"],
        )
    except Exception as exc:
        owner_sent = False
        logging.getLogger(__name__).warning("contact notify failed: %s", type(exc).__name__)

    ack_sent = True
    try:
        ack_subj, ack_html, ack_text = render_visitor_ack_email(doc)
        await send_email(
            to=doc["email"],
            subject=ack_subj,
            html=ack_html,
            text=ack_text,
            reply_to=OWNER_EMAIL,
        )
    except Exception as exc:
        ack_sent = False
        logging.getLogger(__name__).warning("contact ack failed: %s", type(exc).__name__)

    await db.enquiries.update_one(
        {"id": doc["id"]},
        {"$set": {"email_sent": owner_sent, "ack_sent": ack_sent}},
    )
    return {"ok": True, "id": doc["id"], "email_sent": owner_sent, "ack_sent": ack_sent}


@api_router.post("/waitlist", dependencies=[Depends(rate_limit("waitlist", 5, 60))])
async def join_waitlist(data: WaitlistIn):
    email = data.email.lower()
    existing = await db.waitlist.find_one({"email": email}, {"_id": 0})
    if existing:
        return {"ok": True, "already": True}
    doc = data.model_dump()
    doc.update({"email": email, "id": str(uuid.uuid4()), "created_at": _iso(datetime.now(timezone.utc))})
    await db.waitlist.insert_one(doc)
    try:
        rows = [("Product", data.product), ("Email", email)]
        await send_email(
            to=OWNER_EMAIL,
            subject=f"Waitlist signup — {data.product}",
            html=_owner_notify_html("Waitlist signup", rows),
            text=_owner_notify_text("Waitlist signup", rows),
            reply_to=email,
        )
    except Exception as exc:
        logging.getLogger(__name__).warning("waitlist notify failed: %s", type(exc).__name__)
    return {"ok": True, "already": False}


@api_router.post("/newsletter", dependencies=[Depends(rate_limit("newsletter", 5, 60))])
async def subscribe_newsletter(data: NewsletterIn):
    email = data.email.lower()
    existing = await db.newsletter.find_one({"email": email}, {"_id": 0})
    now_iso = _iso(datetime.now(timezone.utc))

    if existing and existing.get("status", "active") == "active":
        return {"ok": True, "already": True}

    token = (existing or {}).get("unsubscribe_token") or secrets.token_urlsafe(32)
    if existing:
        await db.newsletter.update_one(
            {"email": email},
            {"$set": {"status": "active", "unsubscribe_token": token, "resubscribed_at": now_iso}},
        )
    else:
        doc = {
            "email": email,
            "id": str(uuid.uuid4()),
            "created_at": now_iso,
            "status": "active",
            "unsubscribe_token": token,
            "confirmation_sent": False,
        }
        await db.newsletter.insert_one(doc)

    confirm_sent = True
    try:
        subj, html, text = render_newsletter_welcome_email(email, _unsubscribe_url(token))
        await send_email(to=email, subject=subj, html=html, text=text, reply_to=OWNER_EMAIL)
    except Exception as exc:
        confirm_sent = False
        logging.getLogger(__name__).warning("newsletter welcome failed: %s", type(exc).__name__)

    await db.newsletter.update_one({"email": email}, {"$set": {"confirmation_sent": confirm_sent}})

    try:
        rows = [("Subscription", "The Mumbai Dispatch"), ("Subscriber Email", email)]
        await send_email(
            to=OWNER_EMAIL,
            subject="New newsletter subscriber — Netran",
            html=_owner_notify_html("New newsletter subscriber", rows),
            text=_owner_notify_text("New newsletter subscriber", rows),
            reply_to=email,
        )
    except Exception as exc:
        logging.getLogger(__name__).warning("newsletter notify failed: %s", type(exc).__name__)

    return {"ok": True, "already": False, "confirmation_sent": confirm_sent}


async def _process_unsubscribe(token: str) -> dict | None:
    sub = await db.newsletter.find_one({"unsubscribe_token": token}, {"_id": 0})
    if not sub:
        return None
    if sub.get("status") != "unsubscribed":
        await db.newsletter.update_one(
            {"unsubscribe_token": token},
            {"$set": {"status": "unsubscribed", "unsubscribed_at": _iso(datetime.now(timezone.utc))}},
        )
        try:
            subj, html, text = render_unsubscribe_confirm_email(sub["email"])
            await send_email(to=sub["email"], subject=subj, html=html, text=text, reply_to=OWNER_EMAIL)
        except Exception as exc:
            logging.getLogger(__name__).warning("unsubscribe confirm failed: %s", type(exc).__name__)
    return sub


@api_router.get("/newsletter/unsubscribe")
async def unsubscribe_newsletter_get(token: str = Query(..., min_length=12, max_length=128)):
    sub = await _process_unsubscribe(token)
    if not sub:
        raise HTTPException(status_code=404, detail="Invalid or expired unsubscribe token")
    return HTMLResponse(
        "<!DOCTYPE html><html><body style='font-family:sans-serif;padding:40px;max-width:520px;margin:auto'>"
        "<h2>Unsubscribed — Netran</h2>"
        f"<p><strong>{escape(sub['email'])}</strong> has been removed from The Mumbai Dispatch.</p>"
        "</body></html>"
    )


@api_router.post("/newsletter/unsubscribe")
async def unsubscribe_newsletter_post(token: str = Query(..., min_length=12, max_length=128)):
    sub = await _process_unsubscribe(token)
    if not sub:
        raise HTTPException(status_code=404, detail="Invalid or expired unsubscribe token")
    return {"ok": True, "email": sub["email"], "status": "unsubscribed"}


# ---------------- Admin Management (Protected) ----------------
@api_router.get("/admin/overview", dependencies=[Depends(_require_admin_token)])
async def admin_overview():
    total_enq = await db.enquiries.count_documents({})
    new_enq = await db.enquiries.count_documents({"status": "New"})
    contacted_enq = await db.enquiries.count_documents({"status": "Contacted"})
    in_progress_enq = await db.enquiries.count_documents({"status": "In Progress"})
    closed_enq = await db.enquiries.count_documents({"status": "Closed"})

    total_subs = await db.newsletter.count_documents({})
    active_subs = await db.newsletter.count_documents(
        {"$or": [{"status": "active"}, {"status": {"$exists": False}}]}
    )
    unsub_subs = await db.newsletter.count_documents({"status": "unsubscribed"})
    return {
        "ok": True,
        "enquiries": {
            "total": total_enq,
            "new": new_enq,
            "contacted": contacted_enq,
            "in_progress": in_progress_enq,
            "closed": closed_enq,
        },
        "newsletter": {
            "total": total_subs,
            "active": active_subs,
            "unsubscribed": unsub_subs,
        },
        "batch_limit": MAX_NEWSLETTER_BATCH,
    }


@api_router.get("/admin/enquiries", dependencies=[Depends(_require_admin_token)])
async def admin_list_enquiries(
    status: Optional[Literal["New", "Contacted", "In Progress", "Closed"]] = None,
    q: Optional[str] = Query(default=None, max_length=100),
    limit: int = Query(50, ge=1, le=200),
    skip: int = Query(0, ge=0),
):
    query: dict = {}
    if status:
        query["status"] = status
    if q and q.strip():
        rx = {"$regex": re.escape(q.strip()), "$options": "i"}
        query["$or"] = [{"name": rx}, {"email": rx}, {"subject": rx}, {"service_type": rx}]
    items = (
        await db.enquiries.find(query, {"_id": 0})
        .sort("created_at", -1)
        .skip(skip)
        .limit(limit)
        .to_list(limit)
    )
    return {"ok": True, "items": items, "count": len(items)}


@api_router.patch("/admin/enquiries/{enquiry_id}", dependencies=[Depends(_require_admin_token)])
async def admin_update_enquiry(enquiry_id: str, data: EnquiryUpdateIn):
    updates = {}
    if data.status is not None:
        updates["status"] = data.status
    if data.notes is not None:
        updates["notes"] = data.notes.strip()
    if not updates:
        raise HTTPException(status_code=400, detail="No updates provided")
    updates["updated_at"] = _iso(datetime.now(timezone.utc))
    res = await db.enquiries.update_one({"id": enquiry_id}, {"$set": updates})
    if res.matched_count == 0:
        raise HTTPException(status_code=404, detail="Enquiry not found")
    updated = await db.enquiries.find_one({"id": enquiry_id}, {"_id": 0})
    return {"ok": True, "enquiry": updated}


@api_router.get("/admin/enquiries/export", dependencies=[Depends(_require_admin_token)])
async def admin_export_enquiries():
    items = await db.enquiries.find({}, {"_id": 0}).sort("created_at", -1).to_list(5000)
    buf = io.StringIO()
    writer = csv.writer(buf)
    headers = [
        "id", "created_at", "status", "name", "email", "phone", "company",
        "subject", "service_type", "budget", "timeline", "details", "notes",
        "email_sent", "ack_sent",
    ]
    writer.writerow(headers)
    for row in items:
        writer.writerow([_csv_safe(row.get(h, "")) for h in headers])
    return StreamingResponse(
        iter([buf.getvalue()]),
        media_type="text/csv; charset=utf-8",
        headers={"Content-Disposition": 'attachment; filename="netran-enquiries.csv"'},
    )


@api_router.get("/admin/newsletter/subscribers", dependencies=[Depends(_require_admin_token)])
async def admin_list_subscribers(
    status: Optional[Literal["active", "unsubscribed"]] = None,
    q: Optional[str] = Query(default=None, max_length=100),
    limit: int = Query(100, ge=1, le=500),
):
    query: dict = {}
    if status:
        query["status"] = status
    if q and q.strip():
        query["email"] = {"$regex": re.escape(q.strip()), "$options": "i"}
    items = (
        await db.newsletter.find(query, {"_id": 0, "unsubscribe_token": 0})
        .sort("created_at", -1)
        .limit(limit)
        .to_list(limit)
    )
    return {"ok": True, "items": items, "count": len(items)}


@api_router.get("/admin/newsletter/export", dependencies=[Depends(_require_admin_token)])
async def admin_export_subscribers():
    items = await db.newsletter.find({}, {"_id": 0, "unsubscribe_token": 0}).sort("created_at", -1).to_list(5000)
    buf = io.StringIO()
    writer = csv.writer(buf)
    headers = ["id", "email", "status", "created_at", "unsubscribed_at", "confirmation_sent"]
    writer.writerow(headers)
    for row in items:
        writer.writerow([_csv_safe(row.get(h, "")) for h in headers])
    return StreamingResponse(
        iter([buf.getvalue()]),
        media_type="text/csv; charset=utf-8",
        headers={"Content-Disposition": 'attachment; filename="netran-subscribers.csv"'},
    )


@api_router.post("/admin/newsletter/send", dependencies=[Depends(_require_admin_token)])
async def admin_send_newsletter(data: NewsletterSendIn):
    if data.cta_url and not data.cta_url.strip().lower().startswith("https://"):
        raise HTTPException(status_code=400, detail="CTA URL must start with https://")

    if data.heading and data.body:
        body_html, body_text = render_structured_campaign_body(
            data.heading,
            data.body,
            data.cta_text,
            data.cta_url,
        )
    elif data.html_content:
        body_html = data.html_content
        body_text = data.text_content
    else:
        raise HTTPException(status_code=400, detail="Provide heading and body (or html_content)")

    subscribers = (
        await db.newsletter.find(
            {"$or": [{"status": "active"}, {"status": {"$exists": False}}]},
            {"_id": 0},
        )
        .limit(MAX_NEWSLETTER_BATCH)
        .to_list(MAX_NEWSLETTER_BATCH)
    )
    sent_count = 0
    failed_count = 0
    for sub in subscribers:
        token = sub.get("unsubscribe_token") or secrets.token_urlsafe(32)
        if not sub.get("unsubscribe_token"):
            await db.newsletter.update_one({"email": sub["email"]}, {"$set": {"unsubscribe_token": token}})
        subj, html, text = render_newsletter_campaign_email(
            data.subject,
            body_html,
            body_text,
            _unsubscribe_url(token),
        )
        try:
            await send_email(to=sub["email"], subject=subj, html=html, text=text, reply_to=OWNER_EMAIL)
            sent_count += 1
        except Exception as exc:
            failed_count += 1
            logging.getLogger(__name__).warning("campaign send failed: %s", type(exc).__name__)
    return {
        "ok": True,
        "targeted": len(subscribers),
        "sent_count": sent_count,
        "failed_count": failed_count,
    }


@api_router.post("/upload", dependencies=[Depends(rate_limit("upload", 5, 60))])
async def upload_file(file: UploadFile = File(...)):
    if file.size and file.size > MAX_UPLOAD_BYTES:
        raise HTTPException(status_code=413, detail="File too large — 5 MB max")
    contents = await file.read(MAX_UPLOAD_BYTES + 1)
    if len(contents) > MAX_UPLOAD_BYTES:
        raise HTTPException(status_code=413, detail="File too large — 5 MB max")
    safe_name = re.sub(r"[^A-Za-z0-9._-]", "_", file.filename or "attachment")[:80]
    ext = Path(safe_name).suffix.lower()
    _validate_upload_content(ext, file.content_type, contents)
    now = datetime.now(timezone.utc)
    upload_id = str(uuid.uuid4())
    await db.uploads.insert_one(
        {
            "id": upload_id,
            "filename": safe_name,
            "content_type": file.content_type or "application/octet-stream",
            "size": len(contents),
            "data": contents,
            "created_at": _iso(now),
            "expires_at": now + timedelta(days=UPLOAD_RETENTION_DAYS),
        }
    )
    return {"ok": True, "filename": safe_name, "id": upload_id, "storage": "mongodb"}


@api_router.get("/admin/uploads", dependencies=[Depends(_require_admin_token)])
async def admin_list_uploads(limit: int = Query(50, ge=1, le=200)):
    items = (
        await db.uploads.find({}, {"_id": 0, "data": 0})
        .sort("created_at", -1)
        .limit(limit)
        .to_list(limit)
    )
    for item in items:
        if isinstance(item.get("expires_at"), datetime):
            item["expires_at"] = _iso(item["expires_at"])
    return {"items": items}


@api_router.get("/admin/uploads/{upload_id}", dependencies=[Depends(_require_admin_token)])
async def admin_download_upload(upload_id: str):
    if not re.fullmatch(r"[A-Za-z0-9_-]{4,64}", upload_id):
        raise HTTPException(status_code=400, detail="Invalid upload ID")
    doc = await db.uploads.find_one({"id": upload_id}, {"_id": 0})
    if not doc or not isinstance(doc.get("data"), (bytes, bytearray)):
        raise HTTPException(status_code=404, detail="Upload not found")
    safe_name = re.sub(r"[^A-Za-z0-9._-]", "_", doc.get("filename") or "attachment")[:80]
    return StreamingResponse(
        io.BytesIO(bytes(doc["data"])),
        media_type=doc.get("content_type") or "application/octet-stream",
        headers={
            "Content-Disposition": f'attachment; filename="{safe_name}"',
            "X-Content-Type-Options": "nosniff",
        },
    )


# ---------------- Playground AI ----------------
IDEA_SYSTEM = (
    "You are the Netran Builder Copilot for Netran, a studio in Mumbai that ships AI products, apps and games. "
    "A visitor gives you a product idea. Reply in plain-spoken, friendly English with short sentences and NO emojis. "
    "Structure, each on its own line using these exact prefixes: "
    "PITCH: one line pitch. FEATURES: three core features separated by ' | '. "
    "STACK: one suggested tiny stack. PLAN: a 2-week MVP plan in 4 steps separated by ' | '. "
    "HONEST: one sentence on the biggest risk of the idea. Keep the whole answer under 170 words."
)


@api_router.post("/ai/idea", dependencies=[Depends(rate_limit("ai_idea", 10, 60))])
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
    allow_origins=_parse_cors_origins(os.environ.get("CORS_ORIGINS")),
    allow_methods=["GET", "POST", "PATCH", "OPTIONS"],
    allow_headers=["Content-Type", "Authorization"],
)

logging.basicConfig(level=logging.INFO, format="%(asctime)s - %(name)s - %(levelname)s - %(message)s")
logger = logging.getLogger(__name__)


@app.on_event("startup")
async def start_index_build():
    missing = _validate_runtime_config()
    if missing:
        logger.warning("Missing environment variable names: %s", ", ".join(missing))
    app.state.index_task = asyncio.create_task(ensure_indexes())


@app.on_event("shutdown")
async def shutdown_db_client():
    app.state.index_task.cancel()
    with suppress(asyncio.CancelledError):
        await app.state.index_task
    client.close()
