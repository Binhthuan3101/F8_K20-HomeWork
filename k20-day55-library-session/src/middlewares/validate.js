export function validate(schema, source = "body") {
  return (req, res, next) => {
    const target = req[source];
    const parsed = schema.safeParse(target);
    if (!parsed.success) {
      const flattened = parsed.error.flatten();
      const fieldErrors = { ...flattened.fieldErrors };
      if (flattened.formErrors.length > 0) {
        fieldErrors._form = flattened.formErrors;
      }
      return res.status(400).json({
        message: "Dữ liệu không hợp lệ",
        fieldErrors,
      });
    }

    req.validated = req.validated ?? {};
    req.validated[source] = parsed.data;

    if (source !== "query") {
      req[source] = parsed.data;
    }

    return next();
  };
}
