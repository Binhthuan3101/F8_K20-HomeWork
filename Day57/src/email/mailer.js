import nodemailer from "nodemailer";
import env from "../env.js";

const transporter = nodemailer.createTransport({
  host: env.SMTP_HOST,
  port: env.SMTP_PORT,
  secure: env.SMTP_PORT == 465,
  auth: {
    user: env.SMTP_USER,
    pass: env.SMTP_PASS,
  },
});

export async function sendWelcomeEmail(to) {
  const info = await transporter.sendMail({
    from: env.MAIL_FROM,
    to,
    subject: "Chào mừng bạn đến với ứng dụng",
    text: `Xin chào ${to}, tài khoản của bạn đã được tạo thành công. Truy cập tại: ${env.APP_URL}`,
    html: `
      <h2>Xin chào ${to},</h2>
      <p>Tài khoản của bạn đã được tạo thành công.</p>
      <p><a href="${env.APP_URL}">Mở ứng dụng</a></p>
    `,
  });
  return info;
}

export async function sendResetEmail(to, token) {
  const link = `${env.APP_URL}/${token}`;
  return await transporter.sendMail({
    from: env.MAIL_FROM,
    to,
    subject: "Reset lại ",
    text: `Xin chào ${to}, tài khoản của bạn đã được tạo thành công. Truy cập tại:${link}`,
    html: `<a href=${link}>Đặt lại mật khẩu</a>`,
  });
}
