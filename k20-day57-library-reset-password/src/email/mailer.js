import nodeMailer from "nodemailer";
import env from "../config/env.js";
export const transporter = nodeMailer.createTransport({
  host: env.SMTP_HOST,
  port: env.SMTP_PORT,
  secure: env.SMTP_PORT == 465,
  auth: {
    user: env.SMTP_USER,
    pass: env.SMTP_PASS,
  },
});

export async function sendWelcomeEmail(to) {
  return await transporter.sendMail({
    from: env.MAIL_FROM,
    to,
    subject: `Xin chào ${to} đến với ứng dụng`,
    text: `Xin chào ${to}, tài khoản của bạn đã được tạo thành công.`,
    html: "<p>Tài khoản của bạn đã được tạo thành công</p>",
  });
}

export async function sendResetPasswordEmail(to, resetUrl) {
  return await transporter.sendMail({
    from: env.MAIL_FROM,
    to,
    subject: "Đặt lại mật khẩu",
    text: `Nhấn vào liên két sau để đặt lại mật khẩu (hiệu lực 15 phút): ${resetUrl}`,
    html: `<p>Nhấn vào link liên kết sau để đặt lại mật khẩu (hiệu lực 15 phút): <a href="${resetUrl}">${resetUrl}</a></p>`,
  });
}
