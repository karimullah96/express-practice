const adminMiddleware = require("../middleware/adminMiddleware")
const authMiddleware = require("../middleware/authMiddleware")
const express = require("express")
const router = express.Router()

const { registerUser, loginUser, getUsers, updateUser, deleteUser, getUserById } = require("../controllers/userController")
router.post("/register", registerUser)
router.post("/login", loginUser)
router.get("/users", getUsers)
router.get("/users/:id", getUserById)
router.put("/users/:id", updateUser)
router.delete("/users/:id", deleteUser)
router.get("/profile", authMiddleware, (req, res) => {
  res.json({
    message: "Welcome! You are authenticated.",
    user: req.user
  })
})
router.get(
  "/admin",
  authMiddleware,
  adminMiddleware,
  (req, res) => {
    res.json({
      message: "Welcome Admin! You have admin access."
    })
  }
)
module.exports = router
