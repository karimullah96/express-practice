
const jwt = require("jsonwebtoken")
const User = require("../user")

const JWT_SECRET = process.env.JWT_SECRET

const authMiddleware = async (req, res, next) => {
  const token = req.headers.authorization?.split(" ")[1]

  if (!token) {
    return res.status(401).json({
      message: "Access denied. No token provided."
    })
  }

  try {
    const verified = jwt.verify(token, JWT_SECRET)

    const user = await User.findById(verified.id).select("-password")

    if (!user) {
      return res.status(404).json({
        message: "User not found"
      })
    }

    req.user = user

    next()

  } catch (error) {
    res.status(401).json({
      message: "Invalid or expired token"
    })
  }
}

module.exports = authMiddleware
