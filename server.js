const express = require("express");
const multer = require("multer");
const path = require("path");
const cors = require("cors");
const fs = require("fs");

const app = express();
const PORT = 5000;

// Enable CORS so the frontend can communicate with the backend
app.use(cors());

// Automatically create the uploads directory if it doesn't exist
const uploadDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
  console.log("Created missing 'uploads' directory automatically.");
}

// Serve uploaded images statically
app.use("/uploads", express.static(uploadDir));

// Serve the frontend index.html on the root URL
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

// Configure Multer Storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    // Generate a unique filename using timestamp + original file extension
    const uniqueName = Date.now() + path.extname(file.originalname);
    cb(null, uniqueName);
  },
});

// Configure Multer File Filter to allow only specific image formats
const fileFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png|gif/;
  // Check the file's mimetype
  const isValidMime = allowedTypes.test(file.mimetype);
  // Check the file's extension
  const isValidExt = allowedTypes.test(path.extname(file.originalname).toLowerCase());

  if (isValidMime && isValidExt) {
    cb(null, true);
  } else {
    cb(new Error("Only image files (JPG, JPEG, PNG, GIF) are allowed!"));
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 } 
});
app.post("/upload", (req, res) => {
  upload.single("image")(req, res, (err) => {
    if (err instanceof multer.MulterError) {
     
      if (err.code === "LIMIT_FILE_SIZE") {
        return res.status(400).json({
          success: false,
          message: "File is too large! Maximum limit is 5MB."
        });
      }
      return res.status(400).json({
        success: false,
        message: `Upload error: ${err.message}`
      });
    } else if (err) {
      return res.status(400).json({
        success: false,
        message: err.message
      });
    }
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please select an image file to upload."
      });
    }
    res.status(200).json({
      success: true,
      message: "Image uploaded successfully!",
      imageUrl: `http://localhost:${PORT}/uploads/${req.file.filename}`,
    });
  });
});

app.listen(PORT, () => {
  console.log(`==================================================`);
  console.log(` Server is running on: http://localhost:${PORT}`);
  console.log(` Serving frontend at: http://localhost:${PORT}`);
  console.log(`==================================================`);
});
