const config = require('../config');

let emailService;

if (config.useAws) {
  // ── AWS SES MODE ─────────────────────────────────────────────
  try {
    const { SESClient, SendEmailCommand } = require('@aws-sdk/client-ses');

    const ses = new SESClient({
      region: config.aws.region,
      credentials: {
        accessKeyId: config.aws.accessKeyId,
        secretAccessKey: config.aws.secretAccessKey,
      },
    });

    emailService = {
      name: 'ses',

      async send({ to, subject, html, text }) {
        const command = new SendEmailCommand({
          Source: config.aws.sesFromEmail,
          Destination: { ToAddresses: Array.isArray(to) ? to : [to] },
          Message: {
            Subject: { Data: subject },
            Body: {
              Html: { Data: html },
              Text: { Data: text || html.replace(/<[^>]*>/g, '') },
            },
          },
        });
        const result = await ses.send(command);
        return { messageId: result.MessageId, provider: 'ses' };
      },
    };

    console.log('📧 Email: AWS SES');
  } catch (err) {
    console.error('❌ Failed to initialize SES email:', err.message);
    process.exit(1);
  }
} else {
  // ── LOCAL CONSOLE MODE ───────────────────────────────────────
  emailService = {
    name: 'console',

    async send({ to, subject, html, text }) {
      const border = '─'.repeat(60);
      console.log(`\n📬 EMAIL SIMULATED\n${border}`);
      console.log(`  To:      ${Array.isArray(to) ? to.join(', ') : to}`);
      console.log(`  Subject: ${subject}`);
      console.log(`  Body:    ${(text || html || '').substring(0, 200)}...`);
      console.log(`${border}\n`);
      return { messageId: `local_${Date.now()}`, provider: 'console' };
    },
  };

  console.log('📧 Email: Console (simulated)');
}

// Pre-built email templates
emailService.templates = {
  welcome: (name) => ({
    subject: `Welcome to InternMatch, ${name}! 🚀`,
    html: `
      <div style="font-family:sans-serif;max-width:600px;margin:auto">
        <h1 style="color:#7c3aed">Welcome to InternMatch!</h1>
        <p>Hi ${name}, your account is ready.</p>
        <p>Start exploring internships tailored to your skills.</p>
        <a href="${config.app.clientUrl}/dashboard" 
           style="background:#7c3aed;color:#fff;padding:12px 24px;border-radius:6px;text-decoration:none">
          Go to Dashboard
        </a>
      </div>
    `,
  }),

  applicationStatus: (name, company, role, status) => ({
    subject: `Application Update: ${role} at ${company}`,
    html: `
      <div style="font-family:sans-serif;max-width:600px;margin:auto">
        <h2 style="color:#7c3aed">Application Status Update</h2>
        <p>Hi ${name},</p>
        <p>Your application for <strong>${role}</strong> at <strong>${company}</strong> 
           has been updated to: <strong style="color:#7c3aed">${status}</strong></p>
      </div>
    `,
  }),

  newMatch: (name, matches) => ({
    subject: `🎯 ${matches} new internship matches found!`,
    html: `
      <div style="font-family:sans-serif;max-width:600px;margin:auto">
        <h2 style="color:#7c3aed">New Matches Found!</h2>
        <p>Hi ${name}, we found ${matches} new internship opportunities matching your profile.</p>
        <a href="${config.app.clientUrl}/matches" 
           style="background:#7c3aed;color:#fff;padding:12px 24px;border-radius:6px;text-decoration:none">
          View Matches
        </a>
      </div>
    `,
  }),
};

module.exports = emailService;
