const multer = require("multer");

const storage = multer.memoryStorage();

const profilePhotoUpload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5 MB
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.mimetype)) {
      return cb(new Error("Profile photo must be JPG, PNG, or WEBP"));
    }

    cb(null, true);
  },
});

const vendorDocumentUpload = multer({
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10 MB
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ["application/pdf"];

    if (!allowedTypes.includes(file.mimetype)) {
      const error = new Error("Documents must be PDF files");
      error.status = 400;
      return cb(error);
    }

    cb(null, true);
  },
});

const vendorPortfolioUpload = multer({
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10 MB
  },
  fileFilter: (req, file, cb) => {
    const isImage = ["image/jpeg", "image/png", "image/webp"].includes(
      file.mimetype,
    );

    const isVideo = ["video/mp4", "video/webm", "video/quicktime"].includes(
      file.mimetype,
    );

    if (!isImage && !isVideo) {
      return cb(
        new Error("Portfolio files must be JPG, PNG, WEBP, MP4, WEBM, or MOV"),
      );
    }

    cb(null, true);
  },
});

module.exports = {
  profilePhotoUpload,
  vendorDocumentUpload,
  vendorPortfolioUpload,
};
