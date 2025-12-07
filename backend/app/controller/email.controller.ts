import type { Request, Response } from 'express';
import { sendEmailService, type SendRfpParams } from '../config/mail.config.js';
import multiparty from 'multiparty';
import fs from 'fs';
import path from 'path';
import { simpleParser, type Attachment as MailAttachment } from 'mailparser';
import { v4 as uuidv4 } from 'uuid';
import { generateResponse } from './llm.controller.js';
import { proposalPrompt } from '../prompts/proposal.prompt.js';

import { Vendor, SentRFP, Proposal } from '../models/index.js';

export async function sendEmailController(req: Request, res: Response) {
  try {

    const payload = req.body as SendRfpParams;

    if (!payload?.to || !payload?.subject || (!payload.text && !payload.html)) {
      return res.status(400).json({ success: false, message: 'Missing required fields: to, subject, text/html' });
    }

    const result = await sendEmailService(payload);
    return res.status(200).json({ success: true, message: 'Email sent', data: result });
  } catch (error: any) {
    console.error('Email controller error:', error);
    return res.status(500).json({ success: false, message: error?.message || 'Failed to send email' });
  }
}

export async function sendEmailToMultipleVendorsController(req: Request, res: Response) {
  try {
    const { vendorIds, rfpId, subject, text, html, senderName, senderEmail } = req.body;

    if (!vendorIds || !Array.isArray(vendorIds) || vendorIds.length === 0) {
      return res.status(400).json({ 
        success: false, 
        message: 'vendorIds is required and must be a non-empty array' 
      });
    }

    if (!subject || (!text && !html)) {
      return res.status(400).json({ 
        success: false, 
        message: 'Missing required fields: subject, text/html' 
      });
    }

    const vendors = await Vendor.find(
      { _id: { $in: vendorIds } },
      { contactEmail: 1, name: 1 }
    ).exec();

    if (!vendors || vendors.length === 0) {
      return res.status(404).json({ 
        success: false, 
        message: 'No vendors found with the provided IDs' 
      });
    }

    const results: any[] = [];
    const errors: any[] = [];

    for (const vendor of vendors) {
      try {
        const vendorIdStr = vendor.id; // mongoose virtual string id

        const emailParams: SendRfpParams = {
          rfpId: rfpId || null,
          vendorId: vendorIdStr,
          to: vendor.contactEmail,
          subject,
          text,
          html,
          senderName,
          senderEmail
        };

        const result = await sendEmailService(emailParams);
        results.push({
          vendorId: vendorIdStr,
          vendorName: vendor.name,
          email: vendor.contactEmail,
          status: 'sent',
          result
        });
      } catch (error: any) {
        console.error(`Failed to send email to vendor ${vendor.id}:`, error);
        errors.push({
          vendorId: vendor.id,
          vendorName: vendor.name,
          email: vendor.contactEmail,
          status: 'failed',
          error: error?.message || 'Unknown error'
        });
      }
    }

    return res.status(200).json({
      success: true,
      message: `Emails sent to ${results.length} out of ${vendors.length} vendors`,
      data: {
        sent: results,
        failed: errors,
        summary: {
          total: vendors.length,
          successful: results.length,
          failed: errors.length
        }
      }
    });

  } catch (error: any) {
    console.error('Send to multiple vendors error:', error);
    return res.status(500).json({ 
      success: false, 
      message: error?.message || 'Failed to send emails to vendors' 
    });
  }
}


const APP_BASE_URL = process.env.APP_BASE_URL || 'http://localhost:4000';
const UPLOAD_ROOT = process.env.LOCAL_UPLOAD_DIR || path.join(process.cwd(), 'uploads');

async function uploadBufferToSpaces(buffer: Buffer, filename: string, contentType?: string) {
  const safeName = filename.replace(/\s+/g, '_');
  const key = `inbound/${uuidv4()}__${safeName}`;
  const fullPath = path.join(UPLOAD_ROOT, key);

  const dir = path.dirname(fullPath);
  fs.mkdirSync(dir, { recursive: true });

  fs.writeFileSync(fullPath, buffer);

  const url = `${APP_BASE_URL.replace(/\/$/, '')}/uploads/${key}`;
  return { key, url, size: buffer.length, contentType: contentType || null };
}

function extractTokenFromRecipient(recipient: string | undefined | null) {
  if (!recipient) return null;
  const m = recipient.match(/rfp\+([^@>]+)@/i);
  return m ? m[1] : null;
}

function extractRefFromSubject(subject?: string | null) {
  if (!subject) return null;
  const m = subject.match(/\[REF:([^\]]+)\]/i);
  return m ? m[1] : null;
}

function extractLatestMessageContent(emailBody: string): string {
  if (!emailBody) return '';
  
  const replyPatterns = [
    /\n\s*On .+? wrote:\s*\n/i,         
    /\n\s*From:.+?\n/i,                   
    /\n\s*-{3,}\s*Original Message\s*-{3,}/i, 
    /\n\s*>{1,}\s+/,                      
  ];
  
  let latestContent = emailBody;
  
  let earliestIndex = emailBody.length;
  for (const pattern of replyPatterns) {
    const match = emailBody.match(pattern);
    if (match && match.index !== undefined && match.index < earliestIndex) {
      earliestIndex = match.index;
    }
  }
  
  if (earliestIndex < emailBody.length) {
    latestContent = emailBody.substring(0, earliestIndex);
  }
  
  latestContent = latestContent
    .trim()
    .replace(/^\s*>{1,}\s*/gm, '')
    .replace(/\n{3,}/g, '\n\n')   
    .trim();
  
  return latestContent;
}


export async function inboundHandler(req: Request, res: Response) {
  try {
    const token = (req.query.token as string) || '';
    if (!token || token !== process.env.SENDGRID_INBOUND_TOKEN) {
      return res.status(401).json({ ok: false, error: 'invalid token' });
    }
    if (req.method !== 'POST') return res.status(405).json({ ok: false, error: 'method not allowed' });

    const form = new multiparty.Form();
    const { fields, files } = await new Promise<{ fields: any; files: any }>((resolve, reject) => {
      form.parse(req, (err, fields, files) => {
        if (err) return reject(err);
        resolve({ fields, files });
      });
    });

    const rawEmail = fields?.email ? (Array.isArray(fields.email) ? fields.email[0] : fields.email) : null;
    let parsed: any = {
      from: null,
      to: null,
      subject: null,
      text: null,
      html: null,
      headers: new Map(),
      attachments: [],
      messageId: null,
    };


    if (rawEmail) {
      parsed = await simpleParser(rawEmail);
      console.log(parsed,"manish")
    } else {
      parsed = {
        from: Array.isArray(fields.from) ? fields.from[0] : fields.from?.[0] || fields.sender?.[0] || null,
        to: Array.isArray(fields.to) ? fields.to : fields.to || fields.recipient || [],
        subject: Array.isArray(fields.subject) ? fields.subject[0] : fields.subject?.[0] || '',
        text: Array.isArray(fields.text) ? fields.text[0] : fields.text?.[0] || fields['body-plain']?.[0] || '',
        html: Array.isArray(fields.html) ? fields.html[0] : fields.html?.[0] || '',
        headers: new Map(),
        attachments: [],
        messageId: null,
      };
       console.log(parsed,"harsh")
    }

    const attachmentsMeta: Array<{ filename: string; key: string; url: string; size: number; contentType?: string | null }> = [];

    if (files && Object.keys(files).length > 0) {
      for (const key of Object.keys(files)) {
        for (const f of files[key]) {
          const tmpPath = f.path;
          const originalName = f.originalFilename || f.filename || path.basename(tmpPath);
          const buffer = fs.readFileSync(tmpPath);
          const contentType = f.headers?.['content-type'] || null;

          const uploaded = await uploadBufferToSpaces(buffer, originalName, contentType || undefined);
          attachmentsMeta.push({ filename: originalName, key: uploaded.key, url: uploaded.url, size: uploaded.size, contentType: uploaded.contentType });

          try { fs.unlinkSync(tmpPath); } catch (e) { /* ignore */ }
        }
      }
    }

    if (parsed.attachments && parsed.attachments.length) {
      for (const a of parsed.attachments as MailAttachment[]) {
        const buffer = a.content as Buffer;
        const filename = a.filename || `attachment-${uuidv4()}`;
        const uploaded = await uploadBufferToSpaces(buffer, filename, a.contentType || undefined);
        attachmentsMeta.push({ filename, key: uploaded.key, url: uploaded.url, size: uploaded.size, contentType: uploaded.contentType });
      }
    }

    let fromAddress: string | null = null;
    
    if (parsed.from?.value?.[0]?.address) {
      fromAddress = parsed.from.value[0].address;
    } else if (typeof parsed.from === 'string') {
      const emailMatch = parsed.from.match(/<([^>]+)>/);
      fromAddress = emailMatch ? emailMatch[1] : parsed.from;
    } else if (Array.isArray(fields.from) && fields.from[0]) {
      const emailMatch = fields.from[0].match(/<([^>]+)>/);
      fromAddress = emailMatch ? emailMatch[1] : fields.from[0];
    } else if (fields.from?.[0]) {
      const emailMatch = fields.from[0].match(/<([^>]+)>/);
      fromAddress = emailMatch ? emailMatch[1] : fields.from[0];
    }

    console.log(fromAddress, "extracted email address")

    if (!fromAddress) {
      console.error('No sender email found in inbound email');
      return res.status(400).json({ ok: false, error: 'No sender email address found' });
    }

    fromAddress = fromAddress.toLowerCase().trim();

    const vendor = await Vendor.findOne({ contactEmail: fromAddress }).exec();

    console.log(vendor, "vendor found")

    if (!vendor) {
      console.warn(`Rejected email from unknown vendor: ${fromAddress}`);
      return res.status(403).json({ 
        ok: false, 
        error: 'Unknown vendor', 
        message: `Email from ${fromAddress} rejected. Vendor not found in system.` 
      });
    }

    const toList: string[] = [];
    if (parsed.to) {
      if (typeof parsed.to === 'string') toList.push(parsed.to);
      else if (Array.isArray(parsed.to)) toList.push(...parsed.to.map((t: any) => (t && t.address) || String(t)));
      else if (parsed.to?.value) toList.push(...parsed.to.value.map((v: any) => v.address));
    } else if (fields.to) {
      toList.push(...(Array.isArray(fields.to) ? fields.to : [fields.to]));
    }

    const subject = parsed.subject || (Array.isArray(fields.subject) ? fields.subject[0] : fields.subject?.[0] || '');

    console.log(parsed.headers,"nice")

    let inReplyTo: string | null = null;
    try {
      if (parsed.headers && typeof parsed.headers.get === 'function') {
        inReplyTo = parsed.headers.get('in-reply-to') || parsed.headers.get('references') || null;
      }
    } catch (e) {
      console.log(e)
    }

    console.log(inReplyTo,"after in reply first")

    if (!inReplyTo) {
      inReplyTo = (Array.isArray(fields['In-Reply-To']) ? fields['In-Reply-To'][0] : fields['In-Reply-To']) || null;
    }

    console.log(inReplyTo,"after in reply second")

   
    const parsedMessageId = (parsed.messageId || parsed.messageId?.toString()) || null;

    let matchedSent: any = null;

    if (inReplyTo) {
      const cleaned = (inReplyTo || '').toString().trim();
      console.log(cleaned,"cleaned message")
      matchedSent = await SentRFP.findOne({ 
        messageId: cleaned,
        vendor: vendor._id 
      }).exec();
    }

    console.log(matchedSent,"after in reply header")

    if (!matchedSent && parsedMessageId) {
      matchedSent = await SentRFP.findOne({ 
        messageId: parsedMessageId,
        vendor: vendor._id  
      }).exec();
    }

    if (!matchedSent) {
      const joinedTo = toList.join(', ');
      const token = extractTokenFromRecipient(joinedTo) || extractRefFromSubject(subject);
      if (token) {
        matchedSent = await SentRFP.findOne({ 
          referenceId: token,
          vendor: vendor._id  
        }).exec();
      }
    }

    if (!matchedSent) {
      matchedSent = await SentRFP.findOne({
        vendor: vendor._id
      }).sort({ createdAt: -1 }).exec();
    }

    console.log(matchedSent,"after most recent rfp searched")

    if (!matchedSent) {
      console.warn(`No matching RFP found for vendor: ${vendor.name} (${fromAddress})`);
      return res.status(404).json({ 
        ok: false, 
        error: 'No matching RFP found',
        message: `No RFP was sent to this vendor (${vendor.name}). Cannot process proposal.` 
      });
    }

    const rfpId = matchedSent.rfpId || matchedSent.rfp;
    const vendorId = vendor._id;

    const createdProposal = await Proposal.create({
      rfp: rfpId,
      rfpId,
      vendor: vendorId,
      vendorId,
      sentRfpReference: matchedSent.referenceId,
      rawEmailBody: parsed.text || parsed.html || "",
      attachmentsMeta,
      parsedAt: new Date(),
      priceUsd: null,
      lineItems: {},
      deliveryDays: null,
      warrantyMonths: null,
      paymentTerms: null,
      completenessScore: null,
    });

    try {
      const emailBody = parsed.text || parsed.html || "";
      if (emailBody && emailBody.trim().length > 10) {
        const latestContent = extractLatestMessageContent(emailBody);
        
        if (latestContent && latestContent.length > 5) {
          console.log('Parsing proposal with AI...');
          
          const aiResponse = await generateResponse(latestContent, proposalPrompt);
          
          let cleanedResponse = aiResponse.trim();
          if (cleanedResponse.startsWith('```')) {
            cleanedResponse = cleanedResponse.replace(/^```(?:json)?\n?/, '').replace(/\n?```$/, '');
          }
          
          const parsedData = JSON.parse(cleanedResponse);
          
          await Proposal.findByIdAndUpdate(
            createdProposal._id,
            {
              priceUsd: parsedData.priceUsd ?? createdProposal.priceUsd ?? undefined,
              lineItems: parsedData.lineItems ?? createdProposal.lineItems ?? undefined,
              deliveryDays: parsedData.deliveryDays ?? createdProposal.deliveryDays ?? undefined,
              warrantyMonths: parsedData.warrantyMonths ?? createdProposal.warrantyMonths ?? undefined,
              paymentTerms: parsedData.paymentTerms ?? createdProposal.paymentTerms ?? undefined,
              completenessScore: parsedData.completenessScore ?? createdProposal.completenessScore ?? undefined,
            },
            { new: true }
          ).exec();
          
          console.log('Proposal parsed and updated successfully');
        }
      }
    } catch (aiError) {
      console.error('Failed to parse proposal with AI:', aiError);
    }

    if (matchedSent) {
      try {
        await SentRFP.findByIdAndUpdate(
          matchedSent._id,
          { status: 'DELIVERED' }
        ).exec();
      } catch (e) {
        console.warn('Failed to update SentRFP status', e);
      }
    }

    console.log(`Proposal created successfully from vendor: ${vendor.name} (${fromAddress})`);
    return res.status(200).json({ 
      ok: true, 
      createdProposalId: createdProposal._id.toString(),
      vendor: vendor.name,
      rfpId: rfpId?.toString()
    });
  } catch (err) {
    console.error('Inbound handler error', err);
    return res.status(500).json({ ok: false, error: (err as any)?.message || 'internal' });
  }
}
