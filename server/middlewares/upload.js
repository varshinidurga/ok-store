const multer = require("multer");
const path = require("path");
const fs = require("fs");

// ✅ Ensure uploads folder exists
const uploadPath = "uploads/";
if (!fs.existsSync(uploadPath)) {
    fs.mkdirSync(uploadPath);
}

// ✅ Storage setup
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadPath);
    },
    filename: (req, file, cb) => {
        const uniqueName =
            Date.now() + "-" + file.originalname.replace(/\s+/g, "-");
        cb(null, uniqueName);
    }
});

// ✅ File filter (extension + mimetype check)
const fileFilter = (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png/;

    const ext = path.extname(file.originalname).toLowerCase();
    const mime = file.mimetype;

    if (
        allowedTypes.test(ext) &&
        (mime === "image/jpeg" || mime === "image/png")
    ) {
        cb(null, true);
    } else {
        cb(new Error("Only JPG, JPEG, PNG images are allowed"), false);
    }
};

// ✅ Multer config
const upload = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: 2 * 1024 * 1024 // 2MB limit
    }
});

module.exports = upload;