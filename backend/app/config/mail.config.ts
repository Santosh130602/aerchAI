

import sgMail from '@sendgrid/mail';
import { v4 as uuidv4 } from 'uuid';
import dotenv from 'dotenv';
import { SentRFP } from '../models/index.js'; 
dotenv.config();

if (!process.env.SENDGRID_API_KEY) throw new Error('SENDGRID_API_KEY is required');
if (!process.env.REPLY_DOMAIN) throw new Error('REPLY_DOMAIN is required');
if (!process.env.SENDGRID_FROM_EMAIL) throw new Error('SENDGRID_FROM_EMAIL is required');

sgMail.setApiKey(process.env.SENDGRID_API_KEY);

export const emailConfig = {
  from: process.env.SENDGRID_FROM_EMAIL,
  fromName: process.env.SENDGRID_FROM_NAME || 'AerChain',
};

export type SendRfpParams = {
  rfpId?: string | null;
  vendorId?: string | null;
  to: string;
  subject: string;
  text?: string;
  html?: string;
  senderName?: string;
  senderEmail?: string;
};

export async function sendEmailService(params: SendRfpParams) {
  const { rfpId = null, vendorId = null, to, subject, text = '', html: htmlOverride, senderName, senderEmail } = params;

  if (!to || !subject || (!text && !htmlOverride)) {
    throw new Error('Missing required fields: to, subject, text/html');
  }

  const referenceId = `rfp:${rfpId ?? 'unknown'}:sent:${uuidv4()}`;

  const messageId = `<rfp-${uuidv4()}@${process.env.REPLY_DOMAIN}>`;

  const sentRow = await SentRFP.create({
    rfpId: rfpId ?? null,
    vendorId: vendorId ?? null,
    referenceId,
    messageId,
    status: 'DRAFT',
    createdAt: new Date(),
  });

  const replyToAddress = `${process.env.SENDGRID_FROM_EMAIL}`;

  const htmlBody = htmlOverride ?? `
  <!DOCTYPE html>
  <html lang="en">
    <head>
      <meta charset="utf-8" />
      <meta name="viewport" content="width=device-width,initial-scale=1" />
      <title>${subject}</title>
    </head>
    <body style="margin:0;padding:0;background-color:#f3f4f6;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif;">
      <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="background-color:#f3f4f6;padding:24px 12px;">
        <tr>
          <td align="center">
            <table width="600" cellpadding="0" cellspacing="0" role="presentation" style="max-width:600px;background-color:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 10px 25px rgba(15,23,42,.08);">
              
              <!-- Header -->
              <tr>
                <td style="background:linear-gradient(135deg,#4f46e5,#6366f1);padding:28px 32px;text-align:left;color:#ffffff;">
                  <div style="font-size:13px;opacity:.85;margin-bottom:8px;letter-spacing:.08em;text-transform:uppercase;">
                    ${emailConfig.fromName}
                  </div>
                  <h1 style="margin:0;font-size:22px;line-height:1.3;font-weight:600;">
                    ${subject}
                  </h1>
                </td>
              </tr>

              <!-- Body -->
              <tr>
                <td style="padding:28px 32px 10px 32px;color:#111827;font-size:15px;line-height:1.6;">
                  <p style="margin:0 0 16px 0;">Hello,</p>

                  <div style="margin:0 0 18px 0;color:#374151;font-size:14px;line-height:1.7;">
                    ${text}
                  </div>

                  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:18px 0 0 0;">
                    <tr>
                      <td style="font-size:13px;color:#6b7280;padding:12px 14px;border-radius:8px;background-color:#f9fafb;border:1px solid #e5e7eb;">
                        <strong style="display:block;margin-bottom:4px;font-size:12px;text-transform:uppercase;letter-spacing:.06em;color:#9ca3af;">
                          Reference
                        </strong>
                        <code style="font-family:SFMono-Regular,Menlo,Monaco,Consolas,'Liberation Mono','Courier New',monospace;font-size:12px;color:#374151;">
                          ${referenceId}
                        </code>
                      </td>
                    </tr>
                  </table>

                  <p style="margin:20px 0 0 0;font-size:13px;color:#6b7280;">
                    If you have any questions, simply reply to this email and we'll get back to you as soon as possible.
                  </p>
                </td>
              </tr>

              <!-- Meta / Sender -->
              <tr>
                <td style="padding:0 32px 20px 32px;">
                  <hr style="border:none;border-top:1px solid #e5e7eb;margin:0 0 14px 0;" />
                  <p style="margin:0;font-size:12px;color:#6b7280;line-height:1.5;">
                    Sent from 
                    <strong>${senderName || emailConfig.fromName}</strong>
                    ${senderEmail ? ` &lt;${senderEmail}&gt;` : ''}
                  </p>
                </td>
              </tr>

              <!-- Footer -->
              <tr>
                <td style="background-color:#f9fafb;padding:16px 24px;text-align:center;font-size:11px;color:#9ca3af;border-top:1px solid #e5e7eb;">
                  <div style="margin-bottom:4px;">
                    This message was sent via <strong>${emailConfig.fromName}</strong>.
                  </div>
                  <div style="margin-bottom:4px;">
                    Please do not share this email with unknown parties if it contains sensitive information.
                  </div>
                  <div style="margin-top:6px;">
                    © ${new Date().getFullYear()} ${emailConfig.fromName}. All rights reserved.
                  </div>
                </td>
              </tr>

            </table>
          </td>
        </tr>
      </table>
    </body>
  </html>
`;

  const msg: any = {
    to,
    from: {
      email: emailConfig.from,
      name: senderName || emailConfig.fromName,
    },
    replyTo: replyToAddress,
    subject: `${subject}`,
    text: text || undefined,
    html: htmlBody,
    headers: {
      'Message-ID': messageId,
      'X-Reference-ID': referenceId,
      'X-Mailer': emailConfig.fromName,
    },
    trackingSettings: { clickTracking: { enable: true }, openTracking: { enable: true } },
    mailSettings: { bypassListManagement: { enable: false }, footer: { enable: false }, sandboxMode: { enable: false } },
    customArgs: { referenceId, rfpId: rfpId ?? '', vendorId: vendorId ?? '' },
  };

  try {
    const response = await sgMail.send(msg);

    // ⬇️ Update SentRFP document status in MongoDB
    const updated = await SentRFP.findByIdAndUpdate(
      sentRow._id,
      {
        status: 'SENT',
        sentAt: new Date(),
        replyTo: replyToAddress,
      },
      { new: true }
    ).exec();

    if (!updated) {
      throw new Error('Failed to update sent RFP status to SENT');
    }

    return {
      success: true,
      sentRfp: {
        id: updated.id,
        referenceId: updated.referenceId,
        messageId: updated.messageId,
        status: updated.status,
        replyTo: updated.replyTo,
      },
    };
  } catch (err: any) {
    try {
      await SentRFP.findByIdAndUpdate(
        sentRow._id,
        { status: 'FAILED' }
      ).exec();
    } catch (e) {
      // ignore update failure here
    }

    console.error('SendGrid error:', err?.message || err);
    throw new Error(`Failed to send email: ${err?.message || String(err)}`);
  }
}

export default sendEmailService;
