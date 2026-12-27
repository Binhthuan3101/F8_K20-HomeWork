import multer from "multer";
import { randomUUID } from "node:crypto";

const TYPES = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
};

export const upload = multer({
  storage: multer.diskStorage({
    destination: "uploads",
    filename: (req, file, cb) => {
      cb(null, randomUUID() + TYPES[file.mimetype]);
    },
  }),
  limits: { fileSize: 2 * 1024 * 1024, files: 1 },
  fileFilter: (req, file, cb) => {
    if (Object.hasOwn(TYPES, file.mimetype)) {
      return cb(null, true);
    }

    const error = new Error("Chỉ chấp nhận ảnh JPEG, PNG hoặc WebP.");
    error.status = 400;
    return cb(error);
  },
});
