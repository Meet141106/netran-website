import os
import smtplib
import unittest
from unittest.mock import MagicMock, patch
import httpx

os.environ.setdefault("MONGO_URL", "mongodb://localhost:27017")
os.environ.setdefault("DB_NAME", "netran_test_db")

import server


class TestEmailAndAdminSystem(unittest.IsolatedAsyncioTestCase):
    async def asyncSetUp(self):
        server.rate_limiter.reset()
        self.transport = httpx.ASGITransport(app=server.app)
        self.client = httpx.AsyncClient(transport=self.transport, base_url="http://test")
        server.client = server.AsyncIOMotorClient(os.environ["MONGO_URL"])
        server.db = server.client[os.environ["DB_NAME"]]
        await server.db.enquiries.delete_many({})
        await server.db.newsletter.delete_many({})

    async def asyncTearDown(self):
        await self.client.aclose()
        server.client.close()

    @patch("smtplib.SMTP")
    async def test_contact_sends_owner_notify_and_visitor_ack(self, mock_smtp_cls):
        mock_server = MagicMock()
        mock_smtp_cls.return_value.__enter__.return_value = mock_server

        with patch.object(server, "SMTP_USERNAME", "contact@netran.in"), \
             patch.object(server, "SMTP_PASSWORD", "test_secret_pass"):
            payload = {
                "name": "Priya Nair",
                "email": "priya@example.com",
                "phone": "+91-9876543210",
                "company": "Studio Test",
                "subject": "Custom CRM Inquiry",
                "service_type": "SaaS & custom software",
                "budget": "$10k-$25k",
                "timeline": "6 weeks",
                "details": "We need an operations portal with automated PDF quotes.",
            }
            resp = await self.client.post("/api/contact", json=payload)
            self.assertEqual(resp.status_code, 200)
            data = resp.json()
            self.assertTrue(data["ok"])
            self.assertTrue(data["email_sent"])
            self.assertTrue(data["ack_sent"])

            # Verify 2 emails sent: 1 owner notify, 1 visitor ack
            self.assertEqual(mock_server.send_message.call_count, 2)
            owner_msg = mock_server.send_message.call_args_list[0][0][0]
            ack_msg = mock_server.send_message.call_args_list[1][0][0]

            self.assertEqual(owner_msg["Subject"], "New Project Enquiry — Netran")
            self.assertEqual(owner_msg["To"], "contact@netran.in")
            self.assertEqual(owner_msg["Reply-To"], "priya@example.com")

            self.assertEqual(ack_msg["Subject"], "We received your message — Netran")
            self.assertEqual(ack_msg["To"], "priya@example.com")
            self.assertEqual(ack_msg["Reply-To"], "contact@netran.in")

            # Verify MongoDB record fields
            doc = await server.db.enquiries.find_one({"id": data["id"]})
            self.assertIsNotNone(doc)
            self.assertEqual(doc["status"], "New")
            self.assertEqual(doc["notes"], "")
            self.assertTrue(doc["email_sent"])
            self.assertTrue(doc["ack_sent"])

            # Duplicate submission within 5 minutes returns existing ID without resending
            dup_resp = await self.client.post("/api/contact", json=payload)
            self.assertEqual(dup_resp.status_code, 200)
            self.assertTrue(dup_resp.json().get("duplicate"))
            self.assertEqual(dup_resp.json()["id"], data["id"])
            self.assertEqual(mock_server.send_message.call_count, 2)

    @patch("smtplib.SMTP")
    async def test_contact_persists_on_smtp_auth_failure_and_unavailable(self, mock_smtp_cls):
        mock_server = MagicMock()
        mock_server.login.side_effect = smtplib.SMTPAuthenticationError(535, b"Invalid creds")
        mock_smtp_cls.return_value.__enter__.return_value = mock_server

        with patch.object(server, "SMTP_USERNAME", "contact@netran.in"), \
             patch.object(server, "SMTP_PASSWORD", "SECRET_BAD_PASS"):
            resp = await self.client.post("/api/contact", json={
                "name": "Rohan Mehta",
                "email": "rohan@example.com",
                "service_type": "Web development",
                "budget": "$5k",
                "timeline": "4 weeks",
                "details": "Testing enquiry persistence during SMTP auth failure.",
            })
            self.assertEqual(resp.status_code, 200)
            data = resp.json()
            self.assertTrue(data["ok"])
            self.assertFalse(data["email_sent"])
            self.assertFalse(data["ack_sent"])
            self.assertNotIn("SECRET_BAD_PASS", resp.text)

            doc = await server.db.enquiries.find_one({"id": data["id"]})
            self.assertIsNotNone(doc)
            self.assertFalse(doc["email_sent"])
            self.assertFalse(doc["ack_sent"])

        # Server unavailable
        mock_smtp_cls.side_effect = smtplib.SMTPConnectError(421, b"Service unavailable")
        with patch.object(server, "SMTP_USERNAME", "contact@netran.in"), \
             patch.object(server, "SMTP_PASSWORD", "test_pass"):
            resp2 = await self.client.post("/api/contact", json={
                "name": "Neha Verma",
                "email": "neha@example.com",
                "service_type": "AI, ML & automation",
                "budget": "$8k",
                "timeline": "3 weeks",
                "details": "Testing enquiry persistence when SMTP server is unavailable.",
            })
            self.assertEqual(resp2.status_code, 200)
            self.assertFalse(resp2.json()["email_sent"])
            self.assertIsNotNone(await server.db.enquiries.find_one({"id": resp2.json()["id"]}))

    @patch("smtplib.SMTP")
    async def test_newsletter_subscribe_duplicate_unsubscribe_and_campaign_send(self, mock_smtp_cls):
        mock_server = MagicMock()
        mock_smtp_cls.return_value.__enter__.return_value = mock_server

        with patch.object(server, "SMTP_USERNAME", "contact@netran.in"), \
             patch.object(server, "SMTP_PASSWORD", "test_pass"), \
             patch.dict(os.environ, {"ADMIN_API_TOKEN": "admin-secret-token"}):

            # Subscribe two users
            r1 = await self.client.post("/api/newsletter", json={"email": "active@example.com"})
            self.assertEqual(r1.status_code, 200)
            self.assertFalse(r1.json()["already"])
            self.assertTrue(r1.json()["confirmation_sent"])

            # Duplicate active subscription blocked
            r_dup = await self.client.post("/api/newsletter", json={"email": "active@example.com"})
            self.assertEqual(r_dup.status_code, 200)
            self.assertTrue(r_dup.json()["already"])

            r2 = await self.client.post("/api/newsletter", json={"email": "optout@example.com"})
            self.assertEqual(r2.status_code, 200)

            # Unsubscribe second user using their stored token
            sub2 = await server.db.newsletter.find_one({"email": "optout@example.com"})
            self.assertIsNotNone(sub2)
            unsub_resp = await self.client.get(f"/api/newsletter/unsubscribe?token={sub2['unsubscribe_token']}")
            self.assertEqual(unsub_resp.status_code, 200)
            self.assertIn("Unsubscribed", unsub_resp.text)

            sub2_after = await server.db.newsletter.find_one({"email": "optout@example.com"})
            self.assertEqual(sub2_after["status"], "unsubscribed")

            # Reset mock call count before campaign send
            mock_server.send_message.reset_mock()

            # Send newsletter campaign -> ONLY active@example.com receives it
            send_resp = await self.client.post(
                "/api/admin/newsletter/send",
                json={
                    "subject": "Dispatch #01 — March Update",
                    "html_content": "<p>Here is what we shipped this month.</p>",
                    "text_content": "Here is what we shipped this month.",
                },
                headers={"Authorization": "Bearer admin-secret-token"},
            )
            self.assertEqual(send_resp.status_code, 200)
            send_data = send_resp.json()
            self.assertEqual(send_data["targeted"], 1)
            self.assertEqual(send_data["sent_count"], 1)
            self.assertEqual(mock_server.send_message.call_count, 1)

            sent_campaign = mock_server.send_message.call_args[0][0]
            self.assertEqual(sent_campaign["To"], "active@example.com")
            self.assertIn("/api/newsletter/unsubscribe?token=", sent_campaign.get_payload()[1].get_payload())

    async def test_admin_auth_and_csv_export(self):
        # Seed an enquiry with formula-like notes to verify CSV neutralization
        await server.db.enquiries.insert_one({
            "id": "enq-123",
            "name": "Test User",
            "email": "user@example.com",
            "service_type": "Web development",
            "budget": "$5k",
            "timeline": "4 weeks",
            "details": "Test enquiry details for admin API.",
            "created_at": "2026-12-01T00:00:00+00:00",
            "status": "New",
            "notes": "=CMD|' /C calc'!A0",
            "email_sent": False,
            "ack_sent": False,
        })

        # Unauthorized when ADMIN_API_TOKEN unset
        with patch.dict(os.environ, {"ADMIN_API_TOKEN": ""}):
            self.assertEqual((await self.client.get("/api/admin/enquiries")).status_code, 403)
            self.assertEqual((await self.client.get("/api/admin/enquiries/export")).status_code, 403)
            self.assertEqual((await self.client.get("/api/admin/newsletter/subscribers")).status_code, 403)
            self.assertEqual((await self.client.get("/api/admin/newsletter/export")).status_code, 403)
            self.assertEqual(
                (await self.client.post("/api/admin/newsletter/send", json={"subject": "Test", "html_content": "<p>Hello world</p>"})).status_code,
                403,
            )

        with patch.dict(os.environ, {"ADMIN_API_TOKEN": "admin-secret-token"}):
            # Missing or wrong token
            self.assertEqual((await self.client.get("/api/admin/enquiries")).status_code, 401)
            self.assertEqual(
                (await self.client.get("/api/admin/enquiries", headers={"Authorization": "Bearer wrong"})).status_code,
                403,
            )

            headers = {"Authorization": "Bearer admin-secret-token"}
            # List enquiries
            r_list = await self.client.get("/api/admin/enquiries", headers=headers)
            self.assertEqual(r_list.status_code, 200)
            self.assertEqual(r_list.json()["count"], 1)

            # Update status & notes
            r_patch = await self.client.patch(
                "/api/admin/enquiries/enq-123",
                json={"status": "In Progress", "notes": "Scheduled call"},
                headers=headers,
            )
            self.assertEqual(r_patch.status_code, 200)
            self.assertEqual(r_patch.json()["enquiry"]["status"], "In Progress")

            # CSV export
            r_csv = await self.client.get("/api/admin/enquiries/export", headers=headers)
            self.assertEqual(r_csv.status_code, 200)
            self.assertIn("text/csv", r_csv.headers.get("content-type", ""))
            self.assertIn("enq-123", r_csv.text)
            self.assertNotIn("SMTP_PASSWORD", r_csv.text)

            # Overview endpoint counts
            r_ov = await self.client.get("/api/admin/overview", headers=headers)
            self.assertEqual(r_ov.status_code, 200)
            ov = r_ov.json()
            self.assertEqual(ov["enquiries"]["total"], 1)
            self.assertEqual(ov["enquiries"]["in_progress"], 1)

            # Search query filtering
            r_q = await self.client.get("/api/admin/enquiries?q=Test+User", headers=headers)
            self.assertEqual(r_q.status_code, 200)
            self.assertEqual(r_q.json()["count"], 1)
            r_q_none = await self.client.get("/api/admin/enquiries?q=NobodyHere", headers=headers)
            self.assertEqual(r_q_none.json()["count"], 0)

            # Subscriber CSV export never exposes unsubscribe_token
            await server.db.newsletter.insert_one({
                "id": "sub-1",
                "email": "sub@example.com",
                "status": "active",
                "created_at": "2026-12-01T00:00:00+00:00",
                "unsubscribe_token": "SECRET_UNSUB_TOKEN_999",
                "confirmation_sent": True,
            })
            r_sub_csv = await self.client.get("/api/admin/newsletter/export", headers=headers)
            self.assertEqual(r_sub_csv.status_code, 200)
            self.assertIn("sub@example.com", r_sub_csv.text)
            self.assertNotIn("SECRET_UNSUB_TOKEN_999", r_sub_csv.text)

    @patch("smtplib.SMTP")
    async def test_structured_campaign_escaping_and_cta_validation(self, mock_smtp_cls):
        mock_server = MagicMock()
        mock_smtp_cls.return_value.__enter__.return_value = mock_server

        await server.db.newsletter.insert_one({
            "id": "sub-safe",
            "email": "safe@example.com",
            "status": "active",
            "created_at": "2026-12-01T00:00:00+00:00",
            "unsubscribe_token": "safe-token-123456",
        })

        with patch.object(server, "SMTP_USERNAME", "contact@netran.in"), \
             patch.object(server, "SMTP_PASSWORD", "test_pass"), \
             patch.dict(os.environ, {"ADMIN_API_TOKEN": "admin-secret-token"}):
            headers = {"Authorization": "Bearer admin-secret-token"}

            # Reject javascript: or http:// CTA URL
            bad_cta = await self.client.post(
                "/api/admin/newsletter/send",
                json={
                    "subject": "Bad CTA",
                    "heading": "Hello",
                    "body": "Body text",
                    "cta_text": "Click",
                    "cta_url": "javascript:alert(1)",
                },
                headers=headers,
            )
            self.assertEqual(bad_cta.status_code, 400)

            # HTML-escape heading & body
            ok_resp = await self.client.post(
                "/api/admin/newsletter/send",
                json={
                    "subject": "Escaped Dispatch",
                    "heading": "<script>alert(1)</script>Update",
                    "body": "Line 1 <b>bold</b>",
                    "cta_text": "Visit",
                    "cta_url": "https://netran.in/blog",
                },
                headers=headers,
            )
            self.assertEqual(ok_resp.status_code, 200)
            sent_html = mock_server.send_message.call_args[0][0].get_payload()[1].get_content()
            self.assertNotIn("<script>", sent_html)
            self.assertIn("&lt;script&gt;alert(1)&lt;/script&gt;", sent_html)


if __name__ == "__main__":
    unittest.main()
