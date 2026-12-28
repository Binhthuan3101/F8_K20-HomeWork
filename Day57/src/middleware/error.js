export const notFound = (req, res, next) => {
  res.status(404).json({
    message: "Không tìm thấy tài nguyên.",
  });
};

export const errorHanlder = (error, req, res, next) => {
  if (res.headersSent) return next(error);

  const status = error?.status ?? 500;
  if (status >= 500) {
    req.log.error({ err: error }, "Lỗi server");
    return res.status(status).json({
      message: "Có lỗi xảy ra, vui lòng thử lại sau.",
    });
  }

  return res.status(status).json({
    message: error?.message || "Yêu cầu không hợp lệ.",
  });
};
