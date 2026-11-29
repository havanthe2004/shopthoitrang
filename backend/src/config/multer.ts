import multer from "multer";
import path from "path";
import fs from "fs";

const ALLOWED_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
];
const ALLOWED_EXTENSIONS = [".jpg", ".jpeg", ".png", ".webp", ".gif"];

export function createUploader(subFolder: string) {
  const uploadDir = path.join(
    process.cwd(),
    "uploads",
    subFolder
  );

  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
  }

  const storage = multer.diskStorage({
    destination: (req, file, cb) => {
      cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
      const filename =
        Date.now() +
        "-" +
        Math.round(Math.random() * 1e9) +
        path.extname(file.originalname).toLowerCase();
      cb(null, filename);
    },
  });

  return multer({
    storage,
    limits: { fileSize: 10 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
      const ext = path.extname(file.originalname).toLowerCase();
      const isMimeValid = ALLOWED_MIME_TYPES.includes(file.mimetype.toLowerCase());
      const isExtValid = ALLOWED_EXTENSIONS.includes(ext);

      if (!isMimeValid || !isExtValid) {
        cb(new Error("Định dạng file không hợp lệ! Chỉ cho phép JPG, JPEG, PNG, WEBP, GIF."));
      } else {
        cb(null, true);
      }
    },
  });
}
