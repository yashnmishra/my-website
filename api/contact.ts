import type { IncomingMessage, ServerResponse } from 'http';
import { Resend } from 'resend';

function sendJson(
  res: ServerResponse & { status?: (code: number) => any; json?: (data: any) => any },
  statusCode: number,
  data: object
) {
  if (typeof res.status === 'function' && typeof res.json === 'function') {
    return res.status(statusCode).json(data);
  }
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(data));
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

export default async function handler(
  req: IncomingMessage & { body?: any },
  res: ServerResponse & { status?: (code: number) => any; json?: (data: any) => any }
) {
  if (req.method !== 'POST') {
    return sendJson(res, 405, { error: 'Method not allowed' });
  }

  let payload = req.body;
  if (typeof payload === 'string') {
    try {
      payload = JSON.parse(payload);
    } catch {
      payload = {};
    }
  }

  if (!payload || typeof payload !== 'object') {
    payload = {};
  }

  let { name, email, message } = payload;

  name = typeof name === 'string' ? name.trim() : '';
  email = typeof email === 'string' ? email.trim() : '';
  message = typeof message === 'string' ? message.trim() : '';

  if (!name) {
    return sendJson(res, 400, { error: 'Name is required' });
  }
  if (!email) {
    return sendJson(res, 400, { error: 'Email is required' });
  }
  if (!message) {
    return sendJson(res, 400, { error: 'Message is required' });
  }

  if (name.length > 100) {
    return sendJson(res, 400, { error: 'Name must be 100 characters or less' });
  }
  if (email.length > 254) {
    return sendJson(res, 400, { error: 'Email must be 254 characters or less' });
  }
  if (message.length > 5000) {
    return sendJson(res, 400, { error: 'Message must be 5000 characters or less' });
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return sendJson(res, 400, { error: 'Invalid email address format' });
  }

  const apiKey = process.env.RESEND_API_KEY;
  const fromEmail = process.env.RESEND_FROM_EMAIL;
  const toEmail = process.env.CONTACT_EMAIL;

  if (!apiKey || !fromEmail || !toEmail) {
    console.error('Missing Resend environment variables configuration.');
    return sendJson(res, 500, { error: 'Server email configuration error' });
  }

  const resend = new Resend(apiKey);

  const safeName = escapeHtml(name);
  const safeEmail = escapeHtml(email);
  const safeMessage = escapeHtml(message).replace(/\n/g, '<br />');

  try {
    const { error } = await resend.emails.send({
      from: fromEmail,
      to: toEmail,
      replyTo: email,
      subject: `Portfolio Contact: ${name}`,
      html: `
        <h2>New Portfolio Contact</h2>
        <p><strong>Name:</strong> ${safeName}</p>
        <p><strong>Email:</strong> ${safeEmail}</p>
        <h3>Message</h3>
        <p>${safeMessage}</p>
      `
    });

    if (error) {
      console.error('Resend API error:', error);
      return sendJson(res, 500, { error: 'Failed to send email' });
    }

    return sendJson(res, 200, { success: true, message: 'Message transmitted successfully' });
  } catch (err) {
    console.error('Unexpected error in contact endpoint:', err);
    return sendJson(res, 500, { error: 'An unexpected server error occurred' });
  }
}
