"""Outgoing mail over SMTP. Configured through ENGINE_LAB_SMTP_* and ENGINE_LAB_MAIL_FROM."""

import logging
import smtplib
import ssl
from email.message import EmailMessage

from config import settings

logger = logging.getLogger("enginelab")


class MailError(RuntimeError):
    pass


def mail_configured() -> bool:
    return bool(settings.smtp_host and settings.mail_from)


def send_mail(to: str, subject: str, body: str) -> None:
    if not mail_configured():
        raise MailError("Mail is not configured")
    message = EmailMessage()
    message["From"] = settings.mail_from
    message["To"] = to
    message["Subject"] = subject
    message.set_content(body)
    context = ssl.create_default_context()
    try:
        if settings.smtp_use_ssl:
            server = smtplib.SMTP_SSL(settings.smtp_host, settings.smtp_port, context=context, timeout=20)
        else:
            server = smtplib.SMTP(settings.smtp_host, settings.smtp_port, timeout=20)
            server.starttls(context=context)
        with server:
            if settings.smtp_username:
                server.login(settings.smtp_username, settings.smtp_password or "")
            server.send_message(message)
    except (OSError, smtplib.SMTPException) as exc:
        logger.warning("Mail to %s failed: %s", to.split("@")[-1], exc.__class__.__name__)
        raise MailError("Mail could not be sent") from exc
