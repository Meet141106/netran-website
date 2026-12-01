import io
import logging
import os
import socket
import smtplib
import unittest
from unittest.mock import MagicMock, patch
import httpx

# Ensure environment has test defaults before importing server
os.environ.setdefault("MONGO_URL", "mongodb://localhost:27017")
os.environ.setdefault("DB_NAME", "netran_test_db")
os.environ.setdefault("SMTP_HOST", "smtp.zoho.in")
os.environ.setdefault("SMTP_PORT", "587")
os.environ.setdefault("SMTP_FROM_EMAIL", "contact@netran.in")
os.environ.setdefault("SMTP_FROM_NAME", "Netran")
os.environ.setdefault("OWNER_EMAIL", "contact@netran.in")
os.environ.setdefault("EMAIL_REPLY_TO", "contact@netran.in")

import server


class TestZohoSMTPIntegration(unittest.IsolatedAsyncioTestCase):
    async def asyncSetUp(self):
        server.rate_limiter.reset()
        self.transport = httpx.ASGITransport(app=server.app)
        self.client = httpx.AsyncClient(transport=self.transport, base_url="http://test")
        # Ensure fresh database connection on active loop
        server.client = server.AsyncIOMotorClient(os.environ["MONGO_URL"])
        server.db = server.client[os.environ["DB_NAME"]]

    async def asyncTearDown(self):
        await self.client.aclose()
        server.client.close()

    # 1. SMTP Unit test: Auth success and correct MIME structure
    @patch("smtplib.SMTP")
    def test_smtp_sync_send_success(self, mock_smtp_cls):
        mock_server = MagicMock()
        mock_smtp_cls.return_value.__enter__.return_value = mock_server

        with patch.object(server, "SMTP_USERNAME", "contact@netran.in"), \
             patch.object(server, "SMTP_PASSWORD", "test_app_pass_xyz"):
            
            msg_id = server._send_smtp_sync(
                to_email="contact@netran.in",
                subject="Test Notification",
                html_content="<p>Test HTML body</p>",
                text_content="Test plain body",
                reply_to="inquirer@example.com",
            )

        # Verify connection and STARTTLS protocol
        mock_smtp_cls.assert_called_once_with("smtp.zoho.in", 587, timeout=15)
        self.assertEqual(mock_server.ehlo.call_count, 2)
        mock_server.starttls.assert_called_once()
        mock_server.login.assert_called_once_with("contact@netran.in", "test_app_pass_xyz")
        mock_server.send_message.assert_called_once()

        # Inspect sent message object
        sent_msg = mock_server.send_message.call_args[0][0]
        self.assertEqual(sent_msg["Subject"], "Test Notification")
        self.assertEqual(sent_msg["From"], "Netran <contact@netran.in>")
        self.assertEqual(sent_msg["To"], "contact@netran.in")
        self.assertEqual(sent_msg["Reply-To"], "inquirer@example.com")
        self.assertTrue(sent_msg["Message-ID"])
        self.assertEqual(msg_id, sent_msg["Message-ID"])

        # Check multi-part payload: text + html
        payload = sent_msg.get_payload()
        self.assertIsInstance(payload, list)
        self.assertEqual(payload[0].get_content_type(), "text/plain")
        self.assertIn("Test plain body", payload[0].get_payload())
        self.assertEqual(payload[1].get_content_type(), "text/html")
        self.assertIn("<p>Test HTML body</p>", payload[1].get_payload())

    # 2. SMTP Unit test: Unconfigured credentials raises ValueError safely
    def test_smtp_sync_unconfigured_credentials(self):
        with patch.object(server, "SMTP_USERNAME", None), \
             patch.object(server, "SMTP_PASSWORD", None):
            with self.assertRaises(ValueError) as ctx:
                server._send_smtp_sync(
                    to_email="contact@netran.in",
                    subject="Test",
                    html_content="<p>Body</p>",
                    text_content="Body",
                )
            self.assertIn("SMTP credentials not configured", str(ctx.exception))

    # 3. End-to-End: Contact submission with successful SMTP notification
    @patch("smtplib.SMTP")
    async def test_contact_submission_success(self, mock_smtp_cls):
        mock_server = MagicMock()
        mock_smtp_cls.return_value.__enter__.return_value = mock_server

        with patch.object(server, "SMTP_USERNAME", "contact@netran.in"), \
             patch.object(server, "SMTP_PASSWORD", "test_secret"):
            
            payload = {
                "name": "Jane Doe",
                "email": "jane@example.com",
                "company": "Acme Inc",
                "service_type": "AI Agents & Automation",
                "budget": "$10k-$25k",
                "timeline": "3 months",
                "details": "We need help engineering a production workflow platform."
            }
            resp = await self.client.post("/api/contact", json=payload)
            self.assertEqual(resp.status_code, 200)
            data = resp.json()
            self.assertTrue(data.get("ok"))
            self.assertTrue(data.get("email_sent"))
            self.assertTrue(data.get("id"))

            # Verify saved in MongoDB
            doc = await server.db.enquiries.find_one({"id": data["id"]})
            self.assertIsNotNone(doc)
            self.assertEqual(doc["name"], "Jane Doe")
            self.assertEqual(doc["email"], "jane@example.com")

    # 4. Auth failure: MongoDB persists enquiry, email_sent=False, no crash
    @patch("smtplib.SMTP")
    async def test_contact_auth_failure_persists_inquiry(self, mock_smtp_cls):
        mock_server = MagicMock()
        mock_server.login.side_effect = smtplib.SMTPAuthenticationError(535, b"5.7.8 Authentication credentials invalid")
        mock_smtp_cls.return_value.__enter__.return_value = mock_server

        with patch.object(server, "SMTP_USERNAME", "contact@netran.in"), \
             patch.object(server, "SMTP_PASSWORD", "WRONG_PASSWORD_XYZ"):
            
            payload = {
                "name": "Alice Smith",
                "email": "alice@example.com",
                "company": "Smith Co",
                "service_type": "Full-Stack Development",
                "budget": "$5k-$10k",
                "timeline": "1 month",
                "details": "Need architecture review and implementation support."
            }
            resp = await self.client.post("/api/contact", json=payload)
            self.assertEqual(resp.status_code, 200)
            data = resp.json()
            self.assertTrue(data.get("ok"))
            self.assertFalse(data.get("email_sent"))
            self.assertTrue(data.get("id"))

            # Verify saved in MongoDB despite email failure
            doc = await server.db.enquiries.find_one({"id": data["id"]})
            self.assertIsNotNone(doc)
            self.assertEqual(doc["name"], "Alice Smith")

    # 5. Server unavailable: MongoDB persists enquiry, email_sent=False
    @patch("smtplib.SMTP")
    async def test_contact_server_unavailable_persists_inquiry(self, mock_smtp_cls):
        mock_smtp_cls.side_effect = smtplib.SMTPConnectError(421, b"4.3.2 Service not available, closing transmission channel")

        with patch.object(server, "SMTP_USERNAME", "contact@netran.in"), \
             patch.object(server, "SMTP_PASSWORD", "test_secret"):
            
            payload = {
                "name": "Bob Builder",
                "email": "bob@example.com",
                "company": "Builders LLP",
                "service_type": "Workflow Automation",
                "budget": "$15k-$30k",
                "timeline": "2 months",
                "details": "Inquiry submitted while SMTP server was temporarily down."
            }
            resp = await self.client.post("/api/contact", json=payload)
            self.assertEqual(resp.status_code, 200)
            data = resp.json()
            self.assertTrue(data.get("ok"))
            self.assertFalse(data.get("email_sent"))
            self.assertTrue(data.get("id"))

            doc = await server.db.enquiries.find_one({"id": data["id"]})
            self.assertIsNotNone(doc)
            self.assertEqual(doc["name"], "Bob Builder")

    # 6. Timeout: MongoDB persists enquiry, email_sent=False
    @patch("smtplib.SMTP")
    async def test_contact_timeout_persists_inquiry(self, mock_smtp_cls):
        mock_smtp_cls.side_effect = socket.timeout("timed out")

        with patch.object(server, "SMTP_USERNAME", "contact@netran.in"), \
             patch.object(server, "SMTP_PASSWORD", "test_secret"):
            
            payload = {
                "name": "Charlie Chaplin",
                "email": "charlie@example.com",
                "company": "Cinema Tech",
                "service_type": "Studio App",
                "budget": "$20k+",
                "timeline": "6 months",
                "details": "Inquiry submitted during a transient socket timeout."
            }
            resp = await self.client.post("/api/contact", json=payload)
            self.assertEqual(resp.status_code, 200)
            data = resp.json()
            self.assertTrue(data.get("ok"))
            self.assertFalse(data.get("email_sent"))
            self.assertTrue(data.get("id"))

            doc = await server.db.enquiries.find_one({"id": data["id"]})
            self.assertIsNotNone(doc)
            self.assertEqual(doc["name"], "Charlie Chaplin")

    # 7. Waitlist submission saved when email fails
    @patch("smtplib.SMTP")
    async def test_waitlist_saved_on_email_failure(self, mock_smtp_cls):
        mock_smtp_cls.side_effect = smtplib.SMTPConnectError(421, b"Unavailable")

        with patch.object(server, "SMTP_USERNAME", "contact@netran.in"), \
             patch.object(server, "SMTP_PASSWORD", "test_secret"):
            
            test_email = f"waitlist_{os.urandom(4).hex()}@example.com"
            payload = {
                "product": "CareerVerse",
                "email": test_email
            }
            resp = await self.client.post("/api/waitlist", json=payload)
            self.assertEqual(resp.status_code, 200)
            data = resp.json()
            self.assertTrue(data.get("ok"))
            self.assertFalse(data.get("already"))

            # Verify saved in MongoDB
            doc = await server.db.waitlist.find_one({"email": test_email})
            self.assertIsNotNone(doc)
            self.assertEqual(doc["product"], "CareerVerse")

    # 8. Newsletter submission saved when email fails
    @patch("smtplib.SMTP")
    async def test_newsletter_saved_on_email_failure(self, mock_smtp_cls):
        mock_smtp_cls.side_effect = socket.timeout("timed out")

        with patch.object(server, "SMTP_USERNAME", "contact@netran.in"), \
             patch.object(server, "SMTP_PASSWORD", "test_secret"):
            
            test_email = f"news_{os.urandom(4).hex()}@example.com"
            payload = {
                "email": test_email
            }
            resp = await self.client.post("/api/newsletter", json=payload)
            self.assertEqual(resp.status_code, 200)
            data = resp.json()
            self.assertTrue(data.get("ok"))
            self.assertFalse(data.get("already"))

            # Verify saved in MongoDB
            doc = await server.db.newsletter.find_one({"email": test_email})
            self.assertIsNotNone(doc)

    # 9. Security: Zero credentials leaked in logs and HTTP responses
    @patch("smtplib.SMTP")
    async def test_zero_credentials_leaked_in_logs_and_responses(self, mock_smtp_cls):
        SUPER_SECRET_STRING = "ZOHO_SUPER_SECRET_PASSWORD_998877"
        
        mock_server = MagicMock()
        mock_server.login.side_effect = smtplib.SMTPAuthenticationError(
            535, f"Auth failed for user with pass {SUPER_SECRET_STRING}".encode()
        )
        mock_smtp_cls.return_value.__enter__.return_value = mock_server

        # Capture logs
        log_stream = io.StringIO()
        handler = logging.StreamHandler(log_stream)
        logger = logging.getLogger("server")
        logger.addHandler(handler)
        logger.setLevel(logging.INFO)

        try:
            with patch.object(server, "SMTP_USERNAME", "contact@netran.in"), \
                 patch.object(server, "SMTP_PASSWORD", SUPER_SECRET_STRING):
                
                resp = await self.client.post("/api/contact", json={
                    "name": "Secret Tester",
                    "email": "tester@example.com",
                    "service_type": "Security Audit",
                    "budget": "$10k",
                    "timeline": "Immediate",
                    "details": "Testing credential leakage prevention across all logs and responses."
                })
                
                self.assertEqual(resp.status_code, 200)
                resp_text = resp.text
                
                # Check response body
                self.assertNotIn(SUPER_SECRET_STRING, resp_text)
                self.assertNotIn("AuthenticationError", resp_text)
                
                # Check logged output
                handler.flush()
                logged_content = log_stream.getvalue()
                self.assertNotIn(SUPER_SECRET_STRING, logged_content)
                # Confirm warning log only references exception class name
                self.assertIn("contact notify failed: SMTPAuthenticationError", logged_content)
        finally:
            logger.removeHandler(handler)


if __name__ == "__main__":
    unittest.main()
