import asyncio
import os
import unittest
from unittest.mock import AsyncMock, MagicMock, patch

import httpx

import server


class TestProductionMigration(unittest.IsolatedAsyncioTestCase):
    async def asyncSetUp(self):
        server.rate_limiter.reset()
        server._zoho_token_cache["access_token"] = ""
        server._zoho_token_cache["expires_at"] = 0.0
        server._zoho_last_send_ts = 0.0
        self.transport = httpx.ASGITransport(app=server.app)
        self.client = httpx.AsyncClient(transport=self.transport, base_url="http://testserver")

    async def asyncTearDown(self):
        await self.client.aclose()

    async def test_cors_allows_patch_for_admin_enquiries(self):
        resp = await self.client.options(
            "/api/admin/enquiries/test-id",
            headers={
                "Origin": "https://netran.in",
                "Access-Control-Request-Method": "PATCH",
                "Access-Control-Request-Headers": "Authorization,Content-Type",
            },
        )
        self.assertEqual(resp.status_code, 200)
        self.assertEqual(resp.headers.get("access-control-allow-origin"), "https://netran.in")
        allowed_methods = resp.headers.get("access-control-allow-methods", "")
        self.assertIn("PATCH", allowed_methods)

    async def test_unsubscribe_url_uses_api_public_url(self):
        with patch.dict(os.environ, {"API_PUBLIC_URL": "https://api.netran.in"}):
            url = server._unsubscribe_url("tok-123456789012")
            self.assertEqual(url, "https://api.netran.in/api/newsletter/unsubscribe?token=tok-123456789012")

    async def test_zoho_mail_https_api_sender_refreshes_token_and_sends(self):
        token_resp = MagicMock()
        token_resp.status_code = 200
        token_resp.raise_for_status = MagicMock()
        token_resp.json.return_value = {"access_token": "zoho-access-123", "expires_in": 3600}

        mail_resp = MagicMock()
        mail_resp.status_code = 200
        mail_resp.raise_for_status = MagicMock()
        mail_resp.json.return_value = {"status": {"code": 200}, "data": {"messageId": "msg-zoho-1"}}

        mock_post = AsyncMock(side_effect=[token_resp, mail_resp])

        with patch.dict(
            os.environ,
            {
                "EMAIL_PROVIDER": "zoho_api",
                "ZOHO_ACCOUNTS_URL": "https://accounts.zoho.in",
                "ZOHO_MAIL_API_URL": "https://mail.zoho.in",
                "ZOHO_CLIENT_ID": "cid-test",
                "ZOHO_CLIENT_SECRET": "csecret-test",
                "ZOHO_REFRESH_TOKEN": "rtoken-test",
                "ZOHO_ACCOUNT_ID": "acct-999",
                "ZOHO_API_PACING_SECONDS": "0",
            },
        ), patch("httpx.AsyncClient.post", mock_post):
            msg_id = await server.send_email(
                to="visitor@example.com",
                subject="Hello from Netran",
                html="<p>Hi there</p>",
            )

        self.assertEqual(msg_id, "msg-zoho-1")
        self.assertEqual(mock_post.await_count, 2)
        self.assertEqual(mock_post.await_args_list[0].args[0], "https://accounts.zoho.in/oauth/v2/token")
        self.assertEqual(mock_post.await_args_list[1].args[0], "https://mail.zoho.in/api/accounts/acct-999/messages")

    async def test_zoho_oauth_concurrent_refresh_uses_single_request(self):
        token_resp = MagicMock()
        token_resp.status_code = 200
        token_resp.raise_for_status = MagicMock()
        token_resp.json.return_value = {"access_token": "shared-tok", "expires_in": 3600}
        mock_post = AsyncMock(return_value=token_resp)

        with patch.dict(
            os.environ,
            {
                "ZOHO_CLIENT_ID": "cid-test",
                "ZOHO_CLIENT_SECRET": "csecret-test",
                "ZOHO_REFRESH_TOKEN": "rtoken-test",
            },
        ):
            async with httpx.AsyncClient() as c:
                with patch.object(c, "post", mock_post):
                    t1, t2, t3 = await asyncio.gather(
                        server._get_zoho_access_token(c),
                        server._get_zoho_access_token(c),
                        server._get_zoho_access_token(c),
                    )
        self.assertEqual((t1, t2, t3), ("shared-tok", "shared-tok", "shared-tok"))
        self.assertEqual(mock_post.await_count, 1)

    async def test_zoho_rate_limit_429_retries_with_backoff(self):
        server._zoho_token_cache["access_token"] = "cached-tok"
        server._zoho_token_cache["expires_at"] = 1e12

        rate_resp = MagicMock()
        rate_resp.status_code = 429
        rate_resp.headers = {"Retry-After": "1"}

        ok_resp = MagicMock()
        ok_resp.status_code = 200
        ok_resp.raise_for_status = MagicMock()
        ok_resp.json.return_value = {"data": {"messageId": "msg-retry-ok"}}

        mock_post = AsyncMock(side_effect=[rate_resp, ok_resp])
        sleep_mock = AsyncMock()

        with patch.dict(
            os.environ,
            {
                "EMAIL_PROVIDER": "zoho_api",
                "ZOHO_ACCOUNT_ID": "acct-999",
                "ZOHO_API_PACING_SECONDS": "0",
            },
        ), patch("httpx.AsyncClient.post", mock_post), patch("asyncio.sleep", sleep_mock):
            msg_id = await server.send_email(
                to="visitor@example.com",
                subject="Retry test",
                html="<p>Body</p>",
            )

        self.assertEqual(msg_id, "msg-retry-ok")
        self.assertEqual(mock_post.await_count, 2)
        sleep_mock.assert_awaited()

    async def test_upload_persists_to_mongodb_and_admin_can_retrieve(self):
        fake_uploads = MagicMock()
        fake_uploads.insert_one = AsyncMock()
        fake_uploads.find_one = AsyncMock(
            return_value={
                "id": "up-1",
                "filename": "brief.pdf",
                "content_type": "application/pdf",
                "size": 14,
                "data": b"%PDF-1.4\nhello",
            }
        )
        fake_db = MagicMock()
        fake_db.uploads = fake_uploads

        with patch.object(server, "db", fake_db):
            resp = await self.client.post(
                "/api/upload",
                files={"file": ("brief.pdf", b"%PDF-1.4\nhello", "application/pdf")},
            )
            self.assertEqual(resp.status_code, 200)
            body = resp.json()
            self.assertTrue(body["ok"])
            self.assertEqual(body["filename"], "brief.pdf")
            self.assertEqual(body["storage"], "mongodb")

            # Unauthenticated download blocked, authorized download succeeds with nosniff + attachment header
            with patch.dict(os.environ, {"ADMIN_API_TOKEN": "tok-admin"}):
                unauth = await self.client.get("/api/admin/uploads/up-1")
                self.assertEqual(unauth.status_code, 401)
                dl = await self.client.get(
                    "/api/admin/uploads/up-1",
                    headers={"Authorization": "Bearer tok-admin"},
                )
            self.assertEqual(dl.status_code, 200)
            self.assertEqual(dl.headers.get("x-content-type-options"), "nosniff")
            self.assertIn("attachment;", dl.headers.get("content-disposition", ""))
            self.assertEqual(dl.content, b"%PDF-1.4\nhello")

    async def test_health_live_and_ready_without_exposing_secrets(self):
        fake_db_live = MagicMock()
        fake_db_live.command = AsyncMock()
        with patch.object(server, "db", fake_db_live):
            live_resp = await self.client.get("/health/live")
        self.assertEqual(live_resp.status_code, 200)
        self.assertEqual(live_resp.json()["status"], "live")
        fake_db_live.command.assert_not_awaited()

        fake_db_ok = MagicMock()
        fake_db_ok.command = AsyncMock(return_value={"ok": 1})
        with patch.object(server, "db", fake_db_ok):
            ok_resp = await self.client.get("/health/ready")
        self.assertEqual(ok_resp.status_code, 200)
        self.assertEqual(ok_resp.json()["db"], "ok")
        self.assertNotIn("mongodb", ok_resp.text.lower())

        fake_db_err = MagicMock()
        fake_db_err.command = AsyncMock(side_effect=RuntimeError("secret://user:pass@host"))
        with patch.object(server, "db", fake_db_err):
            err_resp = await self.client.get("/health/ready")
        self.assertEqual(err_resp.status_code, 503)
        self.assertEqual(err_resp.json()["db"], "unavailable")
        self.assertNotIn("secret://", err_resp.text)

    async def test_contact_links_attachment_id_to_upload_record(self):
        fake_enquiries = MagicMock()
        fake_enquiries.find_one = AsyncMock(return_value=None)
        fake_enquiries.insert_one = AsyncMock()
        fake_enquiries.update_one = AsyncMock()
        fake_uploads = MagicMock()
        fake_uploads.update_one = AsyncMock()
        fake_db = MagicMock()
        fake_db.enquiries = fake_enquiries
        fake_db.uploads = fake_uploads

        with patch.object(server, "db", fake_db), patch.object(server, "send_email", AsyncMock(return_value="ok")):
            resp = await self.client.post(
                "/api/contact",
                json={
                    "name": "Aarav",
                    "email": "aarav@example.com",
                    "service_type": "AI Product",
                    "budget": "1L-3L",
                    "timeline": "4 weeks",
                    "details": "Need an AI customer support assistant with brief attached.",
                    "attachment": "brief.pdf",
                    "attachment_id": "up-1234",
                },
            )
        self.assertEqual(resp.status_code, 200)
        inserted_doc = fake_enquiries.insert_one.await_args.args[0]
        self.assertEqual(inserted_doc["attachment_id"], "up-1234")
        fake_uploads.update_one.assert_awaited_once()
        self.assertEqual(fake_uploads.update_one.await_args.args[0], {"id": "up-1234"})
