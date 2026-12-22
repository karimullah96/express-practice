const mongoose = require("mongoose")
const User = require("../user")
const bcrypt = require("../node_modules/bcryptjs/umd")
const jwt = require("jsonwebtoken")
const JWT_SECRET = process.env.JWT_SECRET
const crypto = require("crypto")
const sendEmail = require("../utils/sendEmail")
const { logActivity } = require("./activityController")
const registerUser = async (req, res) => {
  try {
    // 1. Validate name
    if (!req.body.name || !req.body.name.trim()) {
      return res.status(400).json({
        message: "Name is required"
      })
    }

    // 2. Validate email
    if (!req.body.email || !req.body.email.includes("@")) {
      return res.status(400).json({
        message: "Valid email is required"
      })
    }

    // 3. Check duplicate email
    const existingUser = await User.findOne({
      email: req.body.email
    })

    if (existingUser) {
      return res.status(400).json({
        message: "Email already exists"
      })
    }

    // 4. Validate age
    if (!req.body.age || isNaN(req.body.age) || req.body.age < 1) {
      return res.status(400).json({
        message: "Valid age is required"
      })
    }

    // 5. Validate password
    if (!req.body.password || req.body.password.length < 6) {
      return res.status(400).json({
        message: "Password must be at least 6 characters"
      })
    }

    // 6. Hash password
    const hashedPassword = await bcrypt.hash(req.body.password, 10)

    // 7. Create user
    const newUser = new User({
      name: req.body.name,
      email: req.body.email,
      age: req.body.age,
      phone: req.body.phone,
      password: hashedPassword,
      role: "user"
    })

    await newUser.save()
    await logActivity(newUser._id, "REGISTER", "New user registered")

    res.json({
      message: "User registered successfully!",
      user: {
        _id: newUser._id,
        name: newUser.name,
        email: newUser.email,
        age: newUser.age,
        phone: newUser.phone
      }
    })

  } catch (error) {
    console.log(error)

    if (error.code === 11000) {
      return res.status(400).json({
        message: "Email already exists"
      })
    }

    res.status(500).json({
      message: "Internal Server Error"
    })
  }
}
const loginUser = async (req, res) => {
  try {

    const user = await User.findOne({
      email: req.body.email
    })

    if (!user) {
      return res.status(404).json({
        message: "User not found"
      })
    }

    const isPasswordCorrect = await bcrypt.compare(
      req.body.password,
      user.password
    )

    if (!isPasswordCorrect) {
      return res.status(401).json({
        message: "Invalid password"
      })
    }
    await logActivity(user._id, "LOGIN", "User logged in")

    const token = jwt.sign(
      {
        id: user._id,
        role: user.role
      },
      JWT_SECRET,
      { expiresIn: "1h" }
    )

    res.json({
      message: "Login successful!",
      token: token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email
      }
    })

  } catch (error) {
    res.status(500).json({
      message: "Something went wrong",
      error: error.message
    })
  }
}
const getUsers = async (req, res) => {
  try {
    const users = await User.find().select("-password")

    res.json(users)

  } catch (error) {
    console.log(error)

    res.status(500).json({
      message: "Internal Server Error"
    })
  }
}

const getUserById = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        message: "Invalid user ID"
      })
    }

    // Only the account owner or an admin can view this user
    if (
      req.user._id.toString() !== req.params.id &&
      req.user.role !== "admin"
    ) {
      return res.status(403).json({
        message: "Access denied"
      })
    }

    const user = await User.findById(req.params.id).select("-password")

    if (!user) {
      return res.status(404).json({
        message: "User not found"
      })
    }

    res.json(user)

  } catch (error) {
    console.log(error)

    res.status(500).json({
      message: "Something went wrong"
    })
  }
}


const updateUser = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        message: "Invalid user ID"
      })
    }

    // Only the account owner or an admin can update
    if (
      req.user.id !== req.params.id &&
      req.user._id?.toString() !== req.params.id &&
      req.user.role !== "admin"
    ) {
      return res.status(403).json({
        message: "Access denied"
      })
    }

    const allowedUpdates = {
      name: req.body.name,
      email: req.body.email,
      age: req.body.age,
      phone: req.body.phone
    }

    Object.keys(allowedUpdates).forEach(key => {
      if (allowedUpdates[key] === undefined) {
        delete allowedUpdates[key]
      }
    })

    const updatedUser = await User.findByIdAndUpdate(
      req.params.id,
      allowedUpdates,
      { new: true, runValidators: true }
    ).select("-password")

    if (!updatedUser) {
      return res.status(404).json({
        message: "User not found"
      })
    }
    await logActivity(
      updatedUser._id,
      "PROFILE_UPDATED",
      "User updated their profile"
    )

    res.json({
      _id: updatedUser._id,
      name: updatedUser.name,
      email: updatedUser.email,
      age: updatedUser.age,
      phone: updatedUser.phone,
      role: updatedUser.role
    })

  } catch (error) {
    console.log(error)

    res.status(500).json({
      message: "Internal Server Error"
    })
  }
}

const changeUserRole = async (req, res) => {
  try {
    const { role } = req.body
    const userId = req.params.id

    // Validate user ID
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({
        message: "Invalid user ID"
      })
    }

    // Only allow user or admin roles
    if (!["user", "admin"].includes(role)) {
      return res.status(400).json({
        message: "Invalid role. Choose user or admin."
      })
    }

    // Prevent changing your own role
    if (req.user._id.toString() === userId) {
      return res.status(403).json({
        message: "You cannot change your own role."
      })
    }

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { role },
      { new: true, runValidators: true }
    ).select("-password")

    if (!updatedUser) {
      return res.status(404).json({
        message: "User not found"
      })
    }

    await logActivity(
      req.user._id,
      "ROLE_UPDATED",
      `Changed ${updatedUser.name}'s role to ${role}`
    )

    res.json({
      message: "User role updated successfully.",
      user: updatedUser
    })

  } catch (error) {
    console.log(error)

    res.status(500).json({
      message: "Internal Server Error"
    })
  }
}


const deleteUser = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        message: "Invalid user ID"
      })
    }

    // Prevent admin from deleting their own account
    if (req.user._id.toString() === req.params.id) {
      return res.status(403).json({
        message: "You cannot delete your own account."
      })
    }


    const deletedUser = await User.findByIdAndDelete(
      req.params.id
    )

    if (!deletedUser) {
      return res.status(404).json({
        message: "User not found"
      })
    }

    res.json({
      message: "User deleted successfully!",
      user: {
        _id: deletedUser._id,
        name: deletedUser.name,
        email: deletedUser.email
      }
    })

  } catch (error) {
    console.log(error)

    res.status(500).json({
      message: "Internal Server Error"
    })
  }
}



const getUserCount = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments()
    const adminUsers = await User.countDocuments({ role: "admin" })
    const normalUsers = await User.countDocuments({ role: "user" })

    const recentUsers = await User.find()
      .select("-password")
      .sort({ createdAt: -1 })
      .limit(5)

    res.json({
      totalUsers,
      adminUsers,
      normalUsers,
      recentUsers
    })

  } catch (error) {
    console.log(error)

    res.status(500).json({
      message: "Unable to count users"
    })
  }
}

const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        message: "Both passwords are required"
      })
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        message: "New password must be at least 6 characters"
      })
    }

    const user = await User.findById(req.user._id)

    const isMatch = await bcrypt.compare(
      currentPassword,
      user.password
    )

    if (!isMatch) {
      return res.status(400).json({
        message: "Current password is incorrect"
      })
    }

    user.password = await bcrypt.hash(newPassword, 10)
    await user.save()
    await logActivity(
      user._id,
      "PASSWORD_CHANGED",
      "User changed their password"
    )

    res.json({
      message: "Password changed successfully!"
    })

  } catch (error) {
    console.log(error)

    res.status(500).json({
      message: "Unable to change password"
    })
  }
}

const forgotPassword = async (req, res) => {
  try {
    const email = req.body.email?.trim().toLowerCase()

    if (!email) {
      return res.status(400).json({
        message: "Email is required"
      })
    }

    const user = await User.findOne({ email })

    // Give the same response whether the account exists or not
    if (!user) {
      return res.json({
        message: "If your email is registered, you will receive a reset link."
      })
    }

    // Generate a secure random token
    const resetToken = crypto.randomBytes(32).toString("hex")

    // Store only the hashed token in MongoDB
    user.resetPasswordToken = crypto
      .createHash("sha256")
      .update(resetToken)
      .digest("hex")

    // Token expires in 15 minutes
    user.resetPasswordExpires = Date.now() + 15 * 60 * 1000

    await user.save()

    // Create password reset link
    const resetLink = `http://localhost:5173/reset-password/${resetToken}`

    await sendEmail(
      user.email,
      "Nexora Password Reset",
      `Hello ${user.name},

You requested a password reset.

Click this link to reset your password:
${resetLink}

This link expires in 15 minutes.

If you did not request this, ignore this email.`
    )

    res.json({
      message: "If your email is registered, you will receive a reset link."
    })

  } catch (error) {
    console.log(error)

    res.status(500).json({
      message: "Unable to send reset email"
    })
  }
}

const resetPassword = async (req, res) => {
  try {
    const { token } = req.params
    const { newPassword } = req.body

    if (!newPassword || newPassword.length < 6) {
      return res.status(400).json({
        message: "Password must be at least 6 characters"
      })
    }

    // Hash the token received from the email link
    const hashedToken = crypto
      .createHash("sha256")
      .update(token)
      .digest("hex")

    // Find user with a valid, unexpired token
    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpires: { $gt: Date.now() }
    })

    if (!user) {
      return res.status(400).json({
        message: "Reset link is invalid or expired"
      })
    }

    // Save the new password securely
    user.password = await bcrypt.hash(newPassword, 10)

    // Clear the reset token so it cannot be reused
    user.resetPasswordToken = null
    user.resetPasswordExpires = null

    await user.save()

    res.json({
      message: "Password reset successfully!"
    })

  } catch (error) {
    console.log(error)

    res.status(500).json({
      message: "Unable to reset password"
    })
  }
}

module.exports = {
  registerUser, loginUser, getUsers, getUserCount, updateUser, deleteUser, getUserById, changePassword,
  forgotPassword, resetPassword, changeUserRole,
}

