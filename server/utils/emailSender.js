require('dotenv').config();
const nodemailer = require('nodemailer');

// Sanitize credentials to avoid space or formatting issues from .env
const emailUser = (process.env.EMAIL_USER || '').trim();
const emailPass = (process.env.EMAIL_PASS || '').trim().replace(/\s+/g, '');

let transporter;
if (emailUser && emailPass) {
  transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: emailUser,
      pass: emailPass,
    },
  });

  // Verify connection (log simple warning instead of throwing scary stack trace)
  transporter.verify((error, success) => {
    if (error) {
      console.warn('⚠️ Email SMTP Transporter Warning: Invalid credentials or Gmail App Password required.');
      console.warn('   Development Fallback Enabled: Outgoing emails (like OTPs) will be logged to the console.');
    } else {
      console.log('✅ Email server is ready to send messages');
    }
  });
} else {
  console.warn('⚠️ Email SMTP Transporter Warning: Credentials missing in .env');
  console.warn('   Development Fallback Enabled: Outgoing emails (like OTPs) will be logged to the console.');
}

const sendEmail = async ({ to, subject, text, html }) => {
  const mailOptions = {
    from: `"Game Checker" <${emailUser || 'noreply@gamedetector.com'}>`,
    to,
    subject,
    text,
    html,
  };

  try {
    if (!transporter) {
      throw new Error('transporter_not_configured');
    }
    await transporter.sendMail(mailOptions);
    console.log(`✅ Email sent successfully to ${to}`);
  } catch (error) {
    console.warn(`⚠️ SMTP send failed: ${error.message}`);
    console.log('\n==========================================');
    console.log('📨 [DEVELOPMENT FALLBACK - EMAIL SENT]');
    console.log(`To:      ${to}`);
    console.log(`Subject: ${subject}`);
    console.log(`Body:    ${text || '(HTML Content)'}`);
    console.log('==========================================\n');

    // Only throw in production environment to enforce strict delivery
    if (process.env.NODE_ENV === 'production') {
      throw new Error('Could not send email');
    }
  }
};

module.exports = {
  sendEmail,
};