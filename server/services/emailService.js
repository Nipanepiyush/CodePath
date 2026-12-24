import nodemailer from 'nodemailer';

export function isEmailConfigured() {
  const { EMAIL_USER, EMAIL_PASS } = process.env;
  return Boolean(
    EMAIL_USER &&
      EMAIL_USER !== 'your_gmail_address' &&
      EMAIL_PASS &&
      EMAIL_PASS !== 'your_gmail_app_password'
  );
}

function createTransporter() {
  if (!isEmailConfigured()) {
    const err = new Error(
      'Email service is not configured. Set EMAIL_USER and EMAIL_PASS (Gmail App Password) in server/.env.'
    );
    err.statusCode = 503;
    throw err;
  }

  return nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });
}

export async function sendPasswordResetEmail({ to, name, resetUrl }) {
  const transporter = createTransporter();
  const safeName = name ? String(name).replace(/[<>]/g, '') : 'Student';

  const html = `
  <!doctype html>
  <html>
    <body style="margin:0;padding:0;background:#f8fafc;font-family:Inter,Arial,sans-serif;color:#0f172a;">
      <table width="100%" cellpadding="0" cellspacing="0" style="padding:32px 16px;">
        <tr>
          <td align="center">
            <table width="100%" style="max-width:560px;background:#ffffff;border-radius:14px;padding:32px;border:1px solid #e2e8f0;">
              <tr>
                <td>
                  <div style="font-size:22px;font-weight:800;letter-spacing:-0.02em;margin-bottom:8px;">
                    <span style="color:#0f172a;">Code</span><span style="color:#2eb88a;">Path</span>
                  </div>
                  <p style="margin:0 0 20px;font-size:13px;color:#64748b;">
                    Learn smarter. Code better. Progress further.
                  </p>

                  <h1 style="margin:0 0 12px;font-size:20px;color:#0f172a;">Reset Your Password</h1>
                  <p style="margin:0 0 16px;font-size:15px;line-height:1.6;color:#334155;">
                    Hi ${safeName}, we received a request to reset the password for your CodePath account.
                    Click the button below to choose a new password.
                  </p>

                  <div style="margin:24px 0;">
                    <a href="${resetUrl}" style="display:inline-block;background:#2563eb;color:#ffffff;text-decoration:none;font-weight:600;font-size:15px;padding:12px 24px;border-radius:8px;">
                      Reset Password
                    </a>
                  </div>

                  <p style="margin:0 0 14px;font-size:13px;color:#b45309;background:#fffbeb;padding:10px 12px;border-radius:8px;">
                    This password reset link will expire in <strong>15 minutes</strong> and can only be used once.
                  </p>

                  <p style="margin:0 0 8px;font-size:13px;color:#64748b;">
                    If the button above does not work, copy and paste this link into your browser:
                  </p>
                  <p style="margin:0 0 20px;font-size:12px;word-break:break-all;">
                    <a href="${resetUrl}" style="color:#2563eb;">${resetUrl}</a>
                  </p>

                  <hr style="border:none;border-top:1px solid #e2e8f0;margin:20px 0;" />
                  <p style="margin:0;font-size:12px;color:#94a3b8;">
                    If you did not request a password reset, you can safely ignore this email.
                  </p>
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>
    </body>
  </html>
  `;

  await transporter.sendMail({
    from: `"CodePath Support" <${process.env.EMAIL_USER}>`,
    to,
    subject: 'CodePath — Reset Your Password (Expires in 15 Minutes)',
    html,
  });
}

export async function sendStreakReminderEmail({ to, name, currentStreak = 0, dashboardUrl }) {
  const transporter = createTransporter();
  const safeName = name ? String(name).replace(/[<>]/g, '') : 'Student';
  const targetUrl = dashboardUrl || `${process.env.CLIENT_URL || 'http://localhost:5173'}/dashboard`;

  const html = `
  <!doctype html>
  <html>
    <body style="margin:0;padding:0;background:#f8fafc;font-family:Inter,Arial,sans-serif;color:#0f172a;">
      <table width="100%" cellpadding="0" cellspacing="0" style="padding:32px 16px;">
        <tr>
          <td align="center">
            <table width="100%" style="max-width:560px;background:#ffffff;border-radius:14px;padding:32px;border:1px solid #e2e8f0;">
              <tr>
                <td>
                  <div style="font-size:22px;font-weight:800;letter-spacing:-0.02em;margin-bottom:8px;">
                    <span style="color:#0f172a;">Code</span><span style="color:#2eb88a;">Path</span>
                  </div>
                  <p style="margin:0 0 20px;font-size:13px;color:#64748b;">
                    Learn smarter. Code better. Progress further.
                  </p>

                  <h1 style="margin:0 0 12px;font-size:20px;color:#0f172a;">Your Learning Streak Is Waiting!</h1>
                  <p style="margin:0 0 16px;font-size:15px;line-height:1.6;color:#334155;">
                    Hi ${safeName}, it has been over <strong>15 hours</strong> since your last qualifying learning activity on CodePath.
                    Complete one quiz or solve a coding challenge to keep your momentum going!
                  </p>

                  <div style="margin:18px 0;padding:12px 16px;border-radius:10px;background:#fffbeb;border:1px solid #fde68a;font-size:14px;color:#92400e;">
                    Current Streak: <strong>${currentStreak} Day(s)</strong>
                  </div>

                  <div style="margin:24px 0;">
                    <a href="${targetUrl}" style="display:inline-block;background:#2563eb;color:#ffffff;text-decoration:none;font-weight:600;font-size:15px;padding:12px 24px;border-radius:8px;">
                      Continue Learning
                    </a>
                  </div>

                  <hr style="border:none;border-top:1px solid #e2e8f0;margin:20px 0;" />
                  <p style="margin:0;font-size:12px;color:#94a3b8;">
                    You can manage streak email reminders anytime in your CodePath Settings.
                  </p>
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>
    </body>
  </html>
  `;

  await transporter.sendMail({
    from: `"CodePath Learning" <${process.env.EMAIL_USER}>`,
    to,
    subject: `Hey ${safeName}, keep your CodePath learning streak alive!`,
    html,
  });
}
