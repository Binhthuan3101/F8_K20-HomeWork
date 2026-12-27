import fs from "fs";
import path from "path";
import crypto from "crypto";
import multer from "multer";

export const UPLOADS_DIR = path.resolve(process.cwd(), "uploads");
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

const MIME_TO_EXT = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
};

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOADS_DIR),
  filename: (_req, _file, cb) => {
    const ext = MIME_TO_EXT[_file.mimetype] ?? "";
    const randomName = `${crypto.randomBytes(16).toString("hex")}${ext}`;
    cb(null, randomName);
  },
});

const uploader = multer({
  storage,
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (_req, _file, cb) => {
    if (!MIME_TO_EXT[_file.mimetype]) {
      const err = new Error("Chỉ chấp nhận ảnh định dạng JPG, PNG hoặc Webp");
      err.statusCode = 400;
      return cb(err);
    }
    return cb(null, true);
  },
});

export function uploadCover(req, res, next) {
  uploader.single("cover")(req, res, (err) => {
    if (!err) {
      if (!req.file) {
        return res
          .status(400)
          .json({ message: "Thiếu file ảnh ở trường cover" });
      }
      return next();
    }
    if (err instanceof multer.MulterError) {
      if (err.code === "LIMIT_FILE_SIZE") {
        return res
          .status(400)
          .json({ message: "Dung lượng ảnh tối đa là 2MB" });
      }
      return res.status(400).json({ message: "Dữ liệu tải lên không hợp lệ" });
    }
    if (err.statusCode === 400) {
      return res.status(400).json({ message: err.message });
    }
    return next(err);
  });
}

export async function removeUploadedFile(filePath) {
  if (!filePath) return;
  try {
    await fs.promises.unlink(filePath);
  } catch (error) {
    console.error(error);
  }
}
