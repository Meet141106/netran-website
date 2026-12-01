# NETRAN — Backend Security Hardening Report

**Date:** December 1, 2026  
**Workspace:** `/Users/meet/Meet_Projects/netran-shards-export`  
**Scope:** Backend API Security Hardening (`backend/server.py`, `backend/.env.example`, `backend/test_security_hardening.py`)  
**Git Status:** Local working changes only (zero commits, zero pushes, zero deployments)

---

## 1. Security Controls Implemented

### A. Sliding-Window Rate Limiting
- Implemented `_SlidingWindowRateLimiter` in [server.py](file:///Users/meet/Meet_Projects/netran-shards-export/backend/server.py) keyed by `(endpoint_bucket, client_ip)` (`X-Forwarded-For` aware, falling back to `request.client.host`).
- Applied via FastAPI `Depends(rate_limit(...))` returning `HTTP 429 Too Many Requests` with a `Retry-After` header:
  - `POST /api/contact`: **5 requests / 60s**
  - `POST /api/waitlist`: **5 requests / 60s**
  - `POST /api/newsletter`: **5 requests / 60s**
  - `POST /api/upload`: **5 requests / 60s**
  - `POST /api/ai/idea`: **10 requests / 60s**

### B. Strict File Upload Validation (`/api/upload`)
- Preserved the **5 MB** (`5 * 1024 * 1024` bytes) maximum size check and `{"ok": true, "filename": safe_name}` response contract.
- Restricted allowed extensions & MIME types (`ALLOWED_UPLOAD_MIMES`) to `.pdf`, `.png`, `.jpg`, `.jpeg`, `.webp`, `.txt`, and `.docx`. Dangerous types (`.exe`, `.svg`, `.html`, `.sh`, etc.) are rejected with `HTTP 415`.
- Added `_validate_upload_content()` to verify actual file content:
  - `.pdf`: `%PDF-` magic header
  - `.png`: `\x89PNG\r\n\x1a\n` magic header
  - `.jpg` / `.jpeg`: `\xff\xd8\xff` magic header
  - `.webp`: `RIFF....WEBP` header
  - `.txt`: valid UTF-8 with zero null bytes
  - `.docx`: valid `PK\x03\x04` ZIP archive containing `[Content_Types].xml` and `word/`
  - Empty files (`0` bytes) rejected with `HTTP 400`.

### C. Explicit Production-Origin CORS Allowlist
- Added `_parse_cors_origins()` in [server.py](file:///Users/meet/Meet_Projects/netran-shards-export/backend/server.py) which strips `"*"` wildcards when `allow_credentials=True` and defaults to `["https://netran.in", "https://www.netran.in"]`.
- Restricted `allow_methods` to `["GET", "POST", "OPTIONS"]` and `allow_headers` to `["Content-Type", "Authorization"]`.
- Updated [backend/.env.example](file:///Users/meet/Meet_Projects/netran-shards-export/backend/.env.example) with `CORS_ORIGINS=https://netran.in,https://www.netran.in`.

### D. Protected `/api/status` Endpoints
- Added `_require_admin_token()` dependency on `GET /api/status` and `POST /api/status`:
  - When `ADMIN_API_TOKEN` is unset/empty, both endpoints return `HTTP 403 Forbidden` (`"Endpoint disabled"`).
  - When `ADMIN_API_TOKEN` is configured, callers must provide `Authorization: Bearer <token>`, verified with constant-time `hmac.compare_digest()`.

### E. Production OpenAPI / Docs Exposure
- Gated `/docs`, `/redoc`, and `/openapi.json` behind `ENABLE_API_DOCS` (default `false`), returning `HTTP 404` in production by default.

---

## 2. Files Changed

| File | Purpose |
| :--- | :--- |
| [backend/server.py](file:///Users/meet/Meet_Projects/netran-shards-export/backend/server.py) | Rate limiter, upload magic-byte/MIME validation, strict CORS allowlist, `/api/status` bearer auth, disabled OpenAPI docs by default |
| [backend/.env.example](file:///Users/meet/Meet_Projects/netran-shards-export/backend/.env.example) | Added `CORS_ORIGINS=https://netran.in,https://www.netran.in`, `ENABLE_API_DOCS=false`, and `ADMIN_API_TOKEN=` placeholders |
| [backend/test_smtp_integration.py](file:///Users/meet/Meet_Projects/netran-shards-export/backend/test_smtp_integration.py) | Added `server.rate_limiter.reset()` in `asyncSetUp` so multi-contact SMTP tests remain isolated |
| [backend/test_security_hardening.py](file:///Users/meet/Meet_Projects/netran-shards-export/backend/test_security_hardening.py) | Added 11-test security suite covering uploads, rate limits, CORS, `/api/status` auth, and disabled OpenAPI docs |

---

## 3. Exact Test & Build Results

| Suite / Command | Exit Code | Result |
| :--- | :---: | :--- |
| `cd backend && ./venv/bin/python test_security_hardening.py -v` | `0` | **11 / 11 passed** in `0.342s` (rejected extensions, spoofed magic bytes, valid uploads, >5MB & 0B limits, 429 rate limits on all 5 endpoints, CORS allowlist, `/api/status` 403/401/200, `/docs` & `/openapi.json` 404) |
| `cd backend && ./venv/bin/python test_smtp_integration.py -v` | `0` | **9 / 9 passed** in `0.284s` (mocked SMTP + MongoDB persistence preserved) |
| `cd frontend && yarn build` | `0` | **Compiled successfully** (see build task output) |

---

## 4. Residual Risks & Operational Notes

1. **In-Memory Rate Limiter Scope:** `_SlidingWindowRateLimiter` is process-local. If deployed across multiple worker processes or horizontally scaled containers, replace or back it with Redis so limits are shared globally.
2. **Local `backend/.env`:** Local `backend/.env` was not modified during this step; for local development, ensure `CORS_ORIGINS=http://localhost:3000` is set in `backend/.env` when testing from a browser, and `https://netran.in,https://www.netran.in` in production.
3. **Live Zoho SMTP Delivery:** Still requires `SMTP_USERNAME` and `SMTP_PASSWORD` in `backend/.env` / production secrets and an actual end-to-end email test.
4. **Uploaded Files Storage:** Validated uploads are written to `backend/uploads/`. Ensure periodic cleanup or external object storage if high upload volume is expected.
