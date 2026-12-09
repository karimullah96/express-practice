const multer = require("multer")
const path = require("path")

const storage = multer.diskStorage({

  destination: (req, file, cb) => {
    cb(null, "uploads/")
  },

  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname))
  }

})

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 2 * 1024 * 1024
  },
  fileFilter: (req, file, cb) => {

    if (
      file.mimetype === "image/jpeg" ||
      file.mimetype === "image/png"
      || file.mimetype === "image/gif"
    ) {
      cb(null, true)
    } else {
      cb(new Error("Only JPG and PNG images are allowed!"))
    }

  }
})

module.exports = upload