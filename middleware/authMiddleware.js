const jwt = require("jsonwebtoken")

const JWT_SECRET = process.env.JWT_SECRET

const authMiddleware = (req, res, next) => {

  const token = req.headers.authorization?.split(" ")[1]

  if (!token) {
    return res.status(401).json({
      message: "Access denied. No token provided."
    })
  }

  try {
    const verified = jwt.verify(token, JWT_SECRET)

    req.user = verified

    next()

  } catch (error) {
    res.status(401).json({
      message: "Invalid or expired token"
    })
  }
}

module.exports = authMiddleware