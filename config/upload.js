const multer = require("multer");

const storage = multer.memoryStorage();

const vendorDocumentUpload = multer({
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024,
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype !== "application/pdf") {
      return cb(new Error("Documents must be PDF files"));
    }

    cb(null, true);
  },
});

const validatePdfSignature = (req, res, next) => {
  if (!req.file || !req.file.buffer) {
    return res.status(400).json({
      success: false,
      message: "Please select a PDF document.",
    });
  }

  const pdfSignature = req.file.buffer.subarray(0, 5).toString("ascii");

  if (pdfSignature !== "%PDF-") {
    return res.status(400).json({
      success: false,
      message: "Invalid PDF file. Please upload a valid PDF document.",
    });
  }

  next();
};

module.exports = {
  vendorDocumentUpload,
  validatePdfSignature,
};