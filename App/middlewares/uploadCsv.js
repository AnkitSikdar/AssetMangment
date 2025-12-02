const multer = require("multer");

const storage = multer.memoryStorage();

const csvFilter = (req, file, cb) => {
  const allowed = [
    "text/csv",
    "application/vnd.ms-excel",
    "application/octet-stream"  // Chrome on Windows CSV fallback
  ];

  if (!allowed.includes(file.mimetype)) {
    return cb(new Error("Only CSV files are allowed"), false);
  }

  cb(null, true);
};

module.exports = multer({ storage, fileFilter: csvFilter });
