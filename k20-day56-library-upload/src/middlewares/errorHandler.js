import multer from "multer";

export const errorHandler = (err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }

  if (err instanceof multer.MulterError) {
    if (err.code === "LIMIT_FILE_SIZE") {
      return res
        .status(413)
        .json({ message: "Dung lượng file vượt quá giới hạn cho phép" });
    }
    return res
      .status(400)
      .json({ message: err.message || "File tải lên không hợp lệ" });
  }

  const rawStatus = err?.statusCode ?? err?.status;
  const status =
    Number.isInteger(rawStatus) && rawStatus >= 400 && rawStatus <= 599
      ? rawStatus
      : 500;

  if (status >= 500) {
    req.log?.error({ err }, "Unhandled server error");
    return res.status(500).json({ message: "Lỗi hệ thống nội bộ" });
  }

  return res
    .status(status)
    .json({ message: err.message || "Yêu cầu không hợp lệ" });
};
