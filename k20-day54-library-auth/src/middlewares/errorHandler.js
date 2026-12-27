export const errorHandler = (err, req, res, next) => {
  if (err?.code === "23505") {
    return res.status(409).json({ message: "Email already exists" });
  }
  console.error(err);
  return res.status(500).json({ message: "Internal server error" });
};
