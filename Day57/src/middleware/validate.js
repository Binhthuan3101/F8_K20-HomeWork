export const validate = (schema, source = "body") => {
  return (req, res, next) => {
    const result = schema.safeParse(req[source]);

    if (!result.success) {
      const { formErrors, fieldErrors } = result.error.flatten();
      return res.status(400).json({
        message: "Dữ liệu không hợp lệ",
        formErrors,
        fieldErrors,
      });

      return res.status(400).json({
        message: "Dữ liệu không hợp lệ",
        errors: { formErrors, fieldErrors },
      });
    }

    return next();
  };
};
