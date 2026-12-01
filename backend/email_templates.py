from html import escape


def _base_html(title: str, subtitle: str, body_html: str, footer_note: str) -> str:
    return (
        '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8">'
        '<meta name="viewport" content="width=device-width,initial-scale=1">'
        f"<title>{escape(title)}</title></head>"
        '<body style="margin:0;padding:0;background:#f4f5f7;color:#0f172a;'
        'font-family:-apple-system,BlinkMacSystemFont,\'Segoe UI\',Roboto,Arial,sans-serif">'
        '<table role="presentation" width="100%" cellspacing="0" cellpadding="0" '
        'style="background:#f4f5f7;padding:28px 16px">'
        '<tr><td align="center">'
        '<table role="presentation" width="100%" cellspacing="0" cellpadding="0" '
        'style="max-width:580px;background:#ffffff;border-radius:14px;border:1px solid #e2e8f0;overflow:hidden">'
        '<tr><td style="padding:22px 28px;background:#0b0f14;border-bottom:2px solid #4f46e5">'
        '<span style="font-size:18px;font-weight:800;letter-spacing:-0.02em;color:#ffffff">netran</span>'
        '<span style="float:right;font-size:11px;letter-spacing:0.14em;text-transform:uppercase;color:#94a3b8;padding-top:4px">'
        'Mumbai, India</span>'
        "</td></tr>"
        '<tr><td style="padding:28px">'
        f'<h1 style="margin:0 0 6px;font-size:20px;line-height:1.3;color:#0f172a">{escape(title)}</h1>'
        f'<p style="margin:0 0 20px;font-size:13px;color:#475569">{escape(subtitle)}</p>'
        f"{body_html}"
        "</td></tr>"
        '<tr><td style="padding:18px 28px;background:#f8fafc;border-top:1px solid #e2e8f0;'
        'font-size:12px;line-height:1.5;color:#64748b">'
        f"{footer_note}"
        "</td></tr>"
        "</table></td></tr></table></body></html>"
    )


def _rows_table(rows: list[tuple[str, str]]) -> str:
    cells = "".join(
        f'<tr><td style="padding:8px 12px;border-bottom:1px solid #f1f5f9;color:#64748b;font-size:13px;width:130px;vertical-align:top">{escape(k)}</td>'
        f'<td style="padding:8px 12px;border-bottom:1px solid #f1f5f9;color:#0f172a;font-size:13px;font-weight:600;word-break:break-word">{escape(v)}</td></tr>'
        for k, v in rows
    )
    return f'<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border:1px solid #e2e8f0;border-radius:10px;border-collapse:collapse">{cells}</table>'


def render_owner_enquiry_email(doc: dict) -> tuple[str, str, str]:
    subject = "New Project Enquiry — Netran"
    rows = [
        ("Enquiry ID", doc["id"]),
        ("Name", doc["name"]),
        ("Email", doc["email"]),
        ("Phone", doc.get("phone") or "—"),
        ("Company", doc.get("company") or "—"),
        ("Subject", doc.get("subject") or doc["service_type"]),
        ("Service", doc["service_type"]),
        ("Budget", doc["budget"]),
        ("Timeline", doc["timeline"]),
        ("Attachment", doc.get("attachment") or "—"),
        ("Submitted", doc["created_at"]),
        ("Message", doc["details"]),
    ]
    body = _rows_table(rows)
    footer = (
        "Reply directly to this email to reach the visitor (Reply-To is set to their address). "
        "Netran • contact@netran.in"
    )
    html = _base_html("New Project Enquiry", "Received via netran.in contact form", body, footer)
    text = "\n".join([subject, "=" * 40, *[f"{k}: {v}" for k, v in rows], "=" * 40])
    return subject, html, text


def render_visitor_ack_email(doc: dict) -> tuple[str, str, str]:
    subject = "We received your message — Netran"
    rows = [
        ("Reference ID", doc["id"]),
        ("Name", doc["name"]),
        ("Subject", doc.get("subject") or doc["service_type"]),
        ("Submitted", doc["created_at"]),
        ("Message", doc["details"]),
    ]
    body = (
        f'<p style="margin:0 0 16px;font-size:14px;line-height:1.6;color:#334155">'
        f"Hi {escape(doc['name'])}, thanks for reaching out to Netran. "
        f"We have logged your project enquiry and will reply from <strong>contact@netran.in</strong>.</p>"
        f"{_rows_table(rows)}"
    )
    footer = (
        "You are receiving this confirmation because you submitted an enquiry on netran.in. "
        "We never ask for passwords or payment card details by email."
    )
    html = _base_html("We received your message", "Netran — Mumbai, India", body, footer)
    text = "\n".join([
        f"Hi {doc['name']},",
        "",
        "Thanks for reaching out to Netran. We received your message and logged your enquiry.",
        "",
        *[f"{k}: {v}" for k, v in rows],
        "",
        "Netran — contact@netran.in",
    ])
    return subject, html, text


def render_newsletter_welcome_email(email: str, unsubscribe_url: str) -> tuple[str, str, str]:
    subject = "Subscribed to The Mumbai Dispatch — Netran"
    body = (
        '<p style="margin:0 0 14px;font-size:14px;line-height:1.6;color:#334155">'
        "You are subscribed to <strong>The Mumbai Dispatch</strong> — occasional updates from Netran on what we shipped, engineering notes, and studio updates."
        "</p>"
        f'<p style="margin:0;font-size:13px;color:#475569">Subscribed email: <strong>{escape(email)}</strong></p>'
    )
    footer = (
        f'Don\'t want future emails? <a href="{escape(unsubscribe_url)}" style="color:#4f46e5">Unsubscribe here</a>. '
        "Netran • contact@netran.in"
    )
    html = _base_html("Welcome to The Mumbai Dispatch", "Netran Studio Newsletter", body, footer)
    text = (
        f"You are subscribed to The Mumbai Dispatch ({email}).\n\n"
        f"Unsubscribe anytime: {unsubscribe_url}\n"
        "Netran — contact@netran.in"
    )
    return subject, html, text


def render_structured_campaign_body(
    heading: str,
    body: str,
    cta_text: str | None = None,
    cta_url: str | None = None,
) -> tuple[str, str]:
    safe_heading = escape(heading.strip())
    paragraphs = [p.strip() for p in body.strip().split("\n\n") if p.strip()]
    body_parts = [f'<h2 style="margin:0 0 14px;font-size:18px;color:#0f172a">{safe_heading}</h2>']
    for p in paragraphs:
        escaped_p = "<br/>".join(escape(line) for line in p.splitlines())
        body_parts.append(f'<p style="margin:0 0 14px;font-size:14px;line-height:1.65;color:#334155">{escaped_p}</p>')
    text_parts = [heading.strip(), "", body.strip()]
    if cta_text and cta_url:
        body_parts.append(
            f'<p style="margin:20px 0 6px">'
            f'<a href="{escape(cta_url.strip())}" style="display:inline-block;padding:11px 22px;'
            f'background:#4f46e5;color:#ffffff;text-decoration:none;border-radius:999px;font-size:13px;font-weight:600">'
            f"{escape(cta_text.strip())}</a></p>"
        )
        text_parts.extend(["", f"{cta_text.strip()}: {cta_url.strip()}"])
    return "".join(body_parts), "\n".join(text_parts)


def render_newsletter_campaign_email(
    subject: str,
    body_html: str,
    body_text: str | None,
    unsubscribe_url: str,
) -> tuple[str, str, str]:
    footer = (
        'You received this update because you subscribed to The Mumbai Dispatch on netran.in. '
        f'<a href="{escape(unsubscribe_url)}" style="color:#4f46e5">Unsubscribe</a>'
    )
    html = _base_html(subject, "The Mumbai Dispatch — Netran", body_html, footer)
    plain = (body_text or "").strip() or "Update from Netran."
    text = f"{subject}\n\n{plain}\n\n---\nUnsubscribe: {unsubscribe_url}\nNetran — contact@netran.in"
    return subject, html, text


def render_unsubscribe_confirm_email(email: str) -> tuple[str, str, str]:
    subject = "Unsubscribed from The Mumbai Dispatch — Netran"
    body = (
        '<p style="margin:0 0 12px;font-size:14px;line-height:1.6;color:#334155">'
        f"The address <strong>{escape(email)}</strong> has been unsubscribed from The Mumbai Dispatch."
        "</p>"
        '<p style="margin:0;font-size:13px;color:#475569">You will not receive future newsletter updates unless you subscribe again on netran.in.</p>'
    )
    footer = "Netran • Mumbai, India • contact@netran.in"
    html = _base_html("You have been unsubscribed", "The Mumbai Dispatch", body, footer)
    text = f"{email} has been unsubscribed from The Mumbai Dispatch.\nNetran — contact@netran.in"
    return subject, html, text
