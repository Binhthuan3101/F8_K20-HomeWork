
export const validate = (schema, source = "body") => {
  return (req, res, next) => {
    const result = schema.safeSchema(req[source]);
    if (!result.success) {
      res.status(400).json({
        message: "Dữ liệu không hợp lệ",
        error: result.error,
      });
    }
    next();
  };
};
