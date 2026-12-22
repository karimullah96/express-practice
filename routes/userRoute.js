
const express = require("express")
const router = express.Router()

const adminMiddleware = require("../middleware/adminMiddleware")
const authMiddleware = require("../middleware/authMiddleware")

const {
  registerUser,
  loginUser,
  getUsers,
  getUserCount,
  updateUser,
  deleteUser,
  getUserById,
  changePassword,
  forgotPassword,
  resetPassword,
  changeUserRole
} = require("../controllers/userController")

const {
  getMyActivities,
  getAllActivities
} = require("../controllers/activityController")

const {
  createNotification,
  getMyNotifications,
  markAsRead
} = require("../controllers/notificationController")

// Authentication
router.post("/register", registerUser)
router.post("/login", loginUser)

// Forgot and Reset Password
router.post("/forgot-password", forgotPassword)
router.post("/reset-password/:token", resetPassword)
router.put("/change-password", authMiddleware, changePassword)

// Activity Logs
router.get("/activities/me", authMiddleware, getMyActivities)
router.get("/activities", authMiddleware, adminMiddleware, getAllActivities)

// Users
router.get("/users/count", authMiddleware, getUserCount)
router.get("/users", authMiddleware, adminMiddleware, getUsers)
router.get("/users/:id", authMiddleware, getUserById)
router.put("/users/:id", authMiddleware, updateUser)
router.delete("/users/:id", authMiddleware, adminMiddleware, deleteUser)

// Profile
router.get("/profile", authMiddleware, (req, res) => {
  res.json({
    message: "Welcome! You are authenticated.",
    user: req.user
  })
})

// Admin
router.get("/admin", authMiddleware, adminMiddleware, (req, res) => {
  res.json({
    message: "Welcome Admin! You have admin access."
  })
})

// Notifications
router.post(
  "/notifications",
  authMiddleware,
  adminMiddleware,
  createNotification
)

router.get(
  "/notifications",
  authMiddleware,
  getMyNotifications
)

router.put(
  "/notifications/:id/read",
  authMiddleware,
  markAsRead
)
router.put(
  "/users/:id/role",
  authMiddleware,
  adminMiddleware,
  changeUserRole
)

module.exports = router
