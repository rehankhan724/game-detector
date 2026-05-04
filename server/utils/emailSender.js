require('dotenv').config();
const nodemailer = require('nodemailer');

// Create transporter (ek hi baar create karo - better performance)
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// Optional: verify connection (debug ke liye)
transporter.verify((error, success) => {
  if (error) {
    console.error('SMTP Error:', error);
  } else {
    console.log('Email server is ready to send messages');
  }
});

const sendEmail = async ({ to, subject, text, html }) => {
  try {
    // Safety check
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
      throw new Error('Email credentials missing in .env');
    }

    const mailOptions = {
      from: `"Game Checker" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      text,
      html,
    };

    await transporter.sendMail(mailOptions);
    console.log(`✅ Email sent to ${to}`);
  } catch (error) {
    console.error('❌ Error sending email:', error.message);
    throw new Error('Could not send email');
  }
};

module.exports = {
  sendEmail,
};