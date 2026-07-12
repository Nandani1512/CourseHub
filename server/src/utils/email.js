const nodemailer = require('nodemailer');

const createTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: process.env.SMTP_PORT,
    secure: false,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
};

const sendVerificationEmail = async (user, token) => {
  const transporter = createTransporter();
  const verificationUrl = `${process.env.CLIENT_URL}/verify-email/${token}`;

  const mailOptions = {
    from: `"${process.env.FROM_NAME}" <${process.env.FROM_EMAIL}>`,
    to: user.email,
    subject: 'Verify Your Email — CourseHub',
    html: `
      <div style="font-family: 'Inter', Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #ffffff; color: #0f172a; padding: 40px; border-radius: 16px; border: 1px solid #e2e8f0; box-shadow: 0 4px 12px rgba(15, 23, 42, 0.08);">
        <div style="text-align: center; margin-bottom: 30px;">
          <h1 style="color: #f5c518; font-size: 28px; font-weight: 800; margin: 0;">CourseHub</h1>
        </div>
        <h2 style="color: #0f172a; font-size: 22px;">Welcome, ${user.name}! 🎉</h2>
        <p style="color: #475569; font-size: 16px; line-height: 1.6;">Thank you for registering. Please verify your email address to get started with your learning journey.</p>
        <div style="text-align: center; margin: 30px 0;">
          <a href="${verificationUrl}" style="background: #f5c518; color: #0f172a; padding: 14px 32px; border-radius: 8px; text-decoration: none; font-weight: 700; font-size: 16px; display: inline-block;">Verify Email</a>
        </div>
        <p style="color: #94a3b8; font-size: 13px;">This link expires in 24 hours. If you didn't create an account, please ignore this email.</p>
      </div>
    `,
  };

  await transporter.sendMail(mailOptions);
};

const sendPasswordResetEmail = async (user, token) => {
  const transporter = createTransporter();
  const resetUrl = `${process.env.CLIENT_URL}/reset-password/${token}`;

  const mailOptions = {
    from: `"${process.env.FROM_NAME}" <${process.env.FROM_EMAIL}>`,
    to: user.email,
    subject: 'Password Reset — CourseHub',
    html: `
      <div style="font-family: 'Inter', Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #ffffff; color: #0f172a; padding: 40px; border-radius: 16px; border: 1px solid #e2e8f0; box-shadow: 0 4px 12px rgba(15, 23, 42, 0.08);">
        <div style="text-align: center; margin-bottom: 30px;">
          <h1 style="color: #f5c518; font-size: 28px; font-weight: 800; margin: 0;">CourseHub</h1>
        </div>
        <h2 style="color: #0f172a; font-size: 22px;">Password Reset Request</h2>
        <p style="color: #475569; font-size: 16px; line-height: 1.6;">You requested a password reset. Click the button below to set a new password.</p>
        <div style="text-align: center; margin: 30px 0;">
          <a href="${resetUrl}" style="background: #f5c518; color: #0f172a; padding: 14px 32px; border-radius: 8px; text-decoration: none; font-weight: 700; font-size: 16px; display: inline-block;">Reset Password</a>
        </div>
        <p style="color: #94a3b8; font-size: 13px;">This link expires in 30 minutes. If you didn't request this, please ignore this email.</p>
      </div>
    `,
  };

  await transporter.sendMail(mailOptions);
};

const sendEnrollmentConfirmation = async (user, course, amount) => {
  const transporter = createTransporter();

  const mailOptions = {
    from: `"${process.env.FROM_NAME}" <${process.env.FROM_EMAIL}>`,
    to: user.email,
    subject: `Enrollment Confirmed — ${course.title}`,
    html: `
      <div style="font-family: 'Inter', Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #ffffff; color: #0f172a; padding: 40px; border-radius: 16px; border: 1px solid #e2e8f0; box-shadow: 0 4px 12px rgba(15, 23, 42, 0.08);">
        <div style="text-align: center; margin-bottom: 30px;">
          <h1 style="color: #f5c518; font-size: 28px; font-weight: 800; margin: 0;">CourseHub</h1>
        </div>
        <h2 style="color: #0f172a; font-size: 22px;">Enrollment Successful! 🎓</h2>
        <p style="color: #475569; font-size: 16px; line-height: 1.6;">Congratulations, ${user.name}! You've successfully enrolled in:</p>
        <div style="background: #f8f9fa; border: 1px solid #e2e8f0; border-radius: 12px; padding: 20px; margin: 20px 0;">
          <h3 style="color: #f5c518; margin: 0 0 8px 0;">${course.title}</h3>
          <p style="color: #475569; margin: 0;">Amount Paid: ₹${(amount / 100).toFixed(2)}</p>
        </div>
        <div style="text-align: center; margin: 30px 0;">
          <a href="${process.env.CLIENT_URL}/dashboard" style="background: #f5c518; color: #0f172a; padding: 14px 32px; border-radius: 8px; text-decoration: none; font-weight: 700; font-size: 16px; display: inline-block;">Start Learning</a>
        </div>
      </div>
    `,
  };

  await transporter.sendMail(mailOptions);
};

module.exports = {
  sendVerificationEmail,
  sendPasswordResetEmail,
  sendEnrollmentConfirmation,
};
