import type { Handler, HandlerEvent } from '@netlify/functions';
import { isAuthenticated } from './utils/auth';

interface SendEmailRequest {
  emails: string[];
}

interface EmailTemplateParameters {
  currentYear: string;
  password: string;
}

function parseEmailList(input: string): string[] {
  return input
    .split(/[,;]+/)
    .map((email) => email.trim().toLowerCase())
    .filter((email) => email.length > 0 && email.includes('@'));
}

function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

function getSiteUrl(event: HandlerEvent) {
  const configured = (process.env.URL ?? '').trim();
  if (configured) return configured.replace(/\/$/, '');

  const forwardedHost = event.headers['x-forwarded-host'] ?? event.headers['host'];
  if (!forwardedHost) return '';
  return `https://${forwardedHost}`.replace(/\/$/, '');
}

function getFromAddress(siteUrl: string) {
  const configuredFrom = (process.env.NETLIFY_EMAILS_FROM ?? '').trim();
  if (configuredFrom) return configuredFrom;

  const configuredDomain = (process.env.NETLIFY_EMAILS_MAILGUN_DOMAIN ?? '').trim();
  if (configuredDomain) return `noreply@${configuredDomain}`;

  try {
    const hostname = new URL(siteUrl).hostname;
    return `noreply@${hostname}`;
  } catch {
    return 'noreply@lowernotleyhallfarm.com';
  }
}

const handler: Handler = async (event, context) => {
  // Validate authentication
  const authenticated = await isAuthenticated(event, context);
  if (!authenticated) {
    return {
      statusCode: 401,
      body: JSON.stringify({ error: 'Unauthorized' }),
    };
  }

  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      body: JSON.stringify({ error: 'Method not allowed' }),
    };
  }

  try {
    const payload: SendEmailRequest = JSON.parse(event.body || '{}');
    const { emails } = payload;

    if (!emails || !Array.isArray(emails) || emails.length === 0) {
      return {
        statusCode: 400,
        body: JSON.stringify({ error: 'No valid email addresses provided' }),
      };
    }

    // Validate email addresses
    const validEmails = emails.filter(isValidEmail);
    if (validEmails.length === 0) {
      return {
        statusCode: 400,
        body: JSON.stringify({ error: 'No valid email addresses provided' }),
      };
    }
    
    // Get the questionnaire password from environment
    const questionnairePassword = (process.env.WEDDING_QUESTIONNAIRE_PASSWORD || '').trim();
    if (!questionnairePassword) {
      return {
        statusCode: 500,
        body: JSON.stringify({ error: 'Questionnaire password not configured' }),
      };
    }

    // Prepare template parameters
    const emailSubject = 'Wedding Planning Questionnaire - Lower Notley Hall Farm';
    const templateName = 'wedding-questionnaire';
    const siteUrl = getSiteUrl(event);
    if (!siteUrl) {
      return {
        statusCode: 500,
        body: JSON.stringify({ error: 'Unable to determine site URL' }),
      };
    }
    const fromAddress = getFromAddress(siteUrl);
    
    const parameters: EmailTemplateParameters = {
      currentYear: new Date().getFullYear().toString(),
      password: questionnairePassword,
    };

    if (!process.env.NETLIFY_EMAILS_SECRET) {
      return {
        statusCode: 500,
        body: JSON.stringify({ error: 'Email service not configured' }),
      };
    }

    const sentEmails: string[] = [];
    const failedEmails: { email: string; error: string }[] = [];

    for (const email of validEmails) {
      try {
        const response = await fetch(
          `${siteUrl}/.netlify/functions/emails/${templateName}`,
          {
            headers: {
              'netlify-emails-secret': process.env.NETLIFY_EMAILS_SECRET,
              'Content-Type': 'application/json',
            },
            method: 'POST',
            body: JSON.stringify({
              from: fromAddress,
              to: email,
              subject: emailSubject,
              parameters,
            }),
          }
        );

        if (response.ok) {
          sentEmails.push(email);
        } else {
          const errorText = await response.text();
          failedEmails.push({ email, error: errorText });
        }
      } catch (err) {
        failedEmails.push({ email, error: err instanceof Error ? err.message : 'Unknown error' });
      }
    }

    return {
      statusCode: 200,
      body: JSON.stringify({
        success: true,
        sent: sentEmails.length,
        failed: failedEmails.length,
        sentEmails,
        failedEmails,
      }),
    };
  } catch (err) {
    console.error('Error sending questionnaire emails:', err);
    return {
      statusCode: 500,
      body: JSON.stringify({
        error: 'Internal server error',
        details: err instanceof Error ? err.message : 'Unknown error',
      }),
    };
  }
};

export { handler };
