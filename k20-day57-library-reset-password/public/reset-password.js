const form = document.querySelector("#form");
const passwordInput = document.querySelector("#password");
const messageEl = document.querySelector("#message");

const param = new URLSearchParams(window.location.search);
const token = param.get("token");

if (!token) {
  messageEl.textContent = "Thiếu token đặt lại mật khẩu trong liên kết.";
  form.querySelector("button").disabled = true;
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  messageEl.textContent = "Đang xử lý...";
  try {
    const res = await fetch("/auth/reset-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        token,
        password: passwordInput.value,
      }),
    });
    const data = await res.json().catch(() => ({}));
    messageEl.textContent =
      data.message || (res.ok ? "Thành công" : "Có lỗi xảy ra");

    if (res.ok) {
      form.reset();
    }
  } catch (error) {
    messageEl.textContent = error;
  }
});
