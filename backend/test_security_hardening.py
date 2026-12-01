import io
import os
import unittest
from pathlib import Path
from unittest.mock import patch
import httpx

os.environ.setdefault("MONGO_URL", "mongodb://localhost:27017")
os.environ.setdefault("DB_NAME", "netran_test_db")
os.environ.pop("ADMIN_API_TOKEN", None)

import server


class TestSecurityHardening(unittest.IsolatedAsyncioTestCase):
    async def asyncSetUp(self):
        server.rate_limiter.reset()
        self.transport = httpx.ASGITransport(app=server.app)
        self.client = httpx.AsyncClient(transport=self.transport, base_url="http://test")
        server.client = server.AsyncIOMotorClient(os.environ["MONGO_URL"])
        server.db = server.client[os.environ["DB_NAME"]]
        self._created_uploads: list[Path] = []
        self._uploads_before = set((server.ROOT_DIR / "uploads").glob("*")) if (server.ROOT_DIR / "uploads").exists() else set()

    async def asyncTearDown(self):
        await self.client.aclose()
        server.client.close()
        updir = server.ROOT_DIR / "uploads"
        if updir.exists():
            for p in updir.glob("*"):
                if p not in self._uploads_before:
                    p.unlink(missing_ok=True)

    # 1. Upload validation: rejected extensions & spoofed content
    async def test_upload_rejects_dangerous_extensions(self):
        cases = [
            ("payload.exe", b"MZ\x90\x00", "application/octet-stream"),
            ("xss.svg", b"<svg onload=alert(1)></svg>", "image/svg+xml"),
            ("page.html", b"<html><script>alert(1)</script></html>", "text/html"),
            ("run.sh", b"#!/bin/sh\nrm -rf /", "text/x-shellscript"),
        ]
        for fname, content, ctype in cases:
            server.rate_limiter.reset()
            resp = await self.client.post("/api/upload", files={"file": (fname, content, ctype)})
            self.assertEqual(resp.status_code, 415, f"Expected 415 for {fname}, got {resp.status_code}")

    async def test_upload_rejects_spoofed_magic_bytes(self):
        # HTML disguised as .png
        resp1 = await self.client.post(
            "/api/upload",
            files={"file": ("fake.png", b"<html><script>alert(1)</script></html>", "image/png")},
        )
        self.assertEqual(resp1.status_code, 415)

        # Plain text disguised as .pdf
        server.rate_limiter.reset()
        resp2 = await self.client.post(
            "/api/upload",
            files={"file": ("fake.pdf", b"not actually a pdf file", "application/pdf")},
        )
        self.assertEqual(resp2.status_code, 415)

        # Invalid MIME type for .png
        server.rate_limiter.reset()
        valid_png = b"\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR"
        resp3 = await self.client.post(
            "/api/upload",
            files={"file": ("mismatch.png", valid_png, "text/html")},
        )
        self.assertEqual(resp3.status_code, 415)

    async def test_upload_accepts_valid_files_and_preserves_contract(self):
        valid_cases = [
            ("diagram.png", b"\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR", "image/png"),
            ("spec.pdf", b"%PDF-1.7\n1 0 obj\n<<>>\nendobj\n", "application/pdf"),
            ("notes.txt", b"Project brief notes\n", "text/plain"),
            ("photo.jpg", b"\xff\xd8\xff\xe0\x00\x10JFIF", "image/jpeg"),
        ]
        for fname, content, ctype in valid_cases:
            server.rate_limiter.reset()
            resp = await self.client.post("/api/upload", files={"file": (fname, content, ctype)})
            self.assertEqual(resp.status_code, 200, f"Expected 200 for {fname}, got {resp.text}")
            data = resp.json()
            self.assertTrue(data["ok"])
            self.assertEqual(data["filename"], fname)

    # 2. Oversized & empty file checks
    async def test_upload_rejects_oversized_and_empty_files(self):
        oversized = b"%PDF-" + (b"A" * (5 * 1024 * 1024))
        resp_big = await self.client.post(
            "/api/upload",
            files={"file": ("huge.pdf", oversized, "application/pdf")},
        )
        self.assertEqual(resp_big.status_code, 413)

        server.rate_limiter.reset()
        resp_empty = await self.client.post(
            "/api/upload",
            files={"file": ("empty.txt", b"", "text/plain")},
        )
        self.assertEqual(resp_empty.status_code, 400)

    # 3. Rate limiting across all 5 public endpoints
    @patch("server.send_email", return_value="mock-id")
    async def test_rate_limit_contact(self, _mock_email):
        payload = {
            "name": "Rate Tester",
            "email": "rate@example.com",
            "service_type": "Web development",
            "budget": "$10k",
            "timeline": "1 month",
            "details": "Testing sliding window rate limit on contact endpoint.",
        }
        for _ in range(5):
            r = await self.client.post("/api/contact", json=payload)
            self.assertEqual(r.status_code, 200)
        blocked = await self.client.post("/api/contact", json=payload)
        self.assertEqual(blocked.status_code, 429)
        self.assertIn("Retry-After", blocked.headers)

    @patch("server.send_email", return_value="mock-id")
    async def test_rate_limit_waitlist_and_newsletter(self, _mock_email):
        for i in range(5):
            r = await self.client.post("/api/waitlist", json={"product": "CareerVerse", "email": f"wl{i}@example.com"})
            self.assertEqual(r.status_code, 200)
        blocked_wl = await self.client.post("/api/waitlist", json={"product": "CareerVerse", "email": "wl6@example.com"})
        self.assertEqual(blocked_wl.status_code, 429)

        for i in range(5):
            r = await self.client.post("/api/newsletter", json={"email": f"nl{i}@example.com"})
            self.assertEqual(r.status_code, 200)
        blocked_nl = await self.client.post("/api/newsletter", json={"email": "nl6@example.com"})
        self.assertEqual(blocked_nl.status_code, 429)

    async def test_rate_limit_upload(self):
        for i in range(5):
            r = await self.client.post("/api/upload", files={"file": (f"n{i}.txt", b"hello", "text/plain")})
            self.assertEqual(r.status_code, 200)
        blocked = await self.client.post("/api/upload", files={"file": ("n6.txt", b"hello", "text/plain")})
        self.assertEqual(blocked.status_code, 429)

    async def test_rate_limit_ai_idea(self):
        # Even when EMERGENT_LLM_KEY is unset (503) or set, rate limiter runs first as dependency
        with patch.dict(os.environ, {}, clear=False):
            os.environ.pop("EMERGENT_LLM_KEY", None)
            for _ in range(10):
                r = await self.client.post("/api/ai/idea", json={"idea": "AI scheduling tool"})
                self.assertIn(r.status_code, (200, 503))
            blocked = await self.client.post("/api/ai/idea", json={"idea": "AI scheduling tool"})
            self.assertEqual(blocked.status_code, 429)

    # 4. CORS allowlist enforcement (no wildcard)
    async def test_cors_allowlist_blocks_wildcard_and_unknown_origins(self):
        self.assertEqual(server._parse_cors_origins("*"), ["https://netran.in", "https://www.netran.in"])
        self.assertEqual(server._parse_cors_origins("*, https://netran.in/"), ["https://netran.in"])

        allowed = await self.client.options(
            "/api/health",
            headers={"Origin": "https://netran.in", "Access-Control-Request-Method": "GET"},
        )
        self.assertEqual(allowed.headers.get("access-control-allow-origin"), "https://netran.in")

        disallowed = await self.client.options(
            "/api/health",
            headers={"Origin": "https://evil.example", "Access-Control-Request-Method": "GET"},
        )
        self.assertIsNone(disallowed.headers.get("access-control-allow-origin"))

    # 5. Unauthorized /api/status access
    async def test_status_endpoints_require_admin_token(self):
        # Disabled when ADMIN_API_TOKEN is unset
        with patch.dict(os.environ, {"ADMIN_API_TOKEN": ""}):
            r_get = await self.client.get("/api/status")
            r_post = await self.client.post("/api/status", json={"client_name": "attacker"})
            self.assertEqual(r_get.status_code, 403)
            self.assertEqual(r_post.status_code, 403)

        # Protected when ADMIN_API_TOKEN is set
        with patch.dict(os.environ, {"ADMIN_API_TOKEN": "super-secret-admin-token"}):
            r_missing = await self.client.get("/api/status")
            self.assertEqual(r_missing.status_code, 401)

            r_bad = await self.client.post(
                "/api/status",
                json={"client_name": "attacker"},
                headers={"Authorization": "Bearer wrong-token"},
            )
            self.assertEqual(r_bad.status_code, 403)

            r_ok_post = await self.client.post(
                "/api/status",
                json={"client_name": "health-probe"},
                headers={"Authorization": "Bearer super-secret-admin-token"},
            )
            self.assertEqual(r_ok_post.status_code, 200)

            r_ok_get = await self.client.get(
                "/api/status",
                headers={"Authorization": "Bearer super-secret-admin-token"},
            )
            self.assertEqual(r_ok_get.status_code, 200)

    # 6. FastAPI docs disabled in production by default
    async def test_api_docs_disabled_by_default(self):
        for path in ("/docs", "/redoc", "/openapi.json"):
            r = await self.client.get(path)
            self.assertEqual(r.status_code, 404, f"Expected 404 for {path}")


if __name__ == "__main__":
    unittest.main()
