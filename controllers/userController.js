const mongoose = require("mongoose")
const User = require("../user")
const bcrypt = require("../node_modules/bcryptjs/umd")
const jwt = require("jsonwebtoken")
const JWT_SECRET = process.env.JWT_SECRET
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

    const user = await User.findById(req.params.id).select("-password")

    if (!user) {
      return res.status(404).json({
        message: "User not found"
      })
    }

    res.json(user)

  } catch (error) {
    res.status(500).json({
      message: "Something went wrong",
      error: error.message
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
const deleteUser = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        message: "Invalid user ID"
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
module.exports = { registerUser, loginUser, getUsers , updateUser, deleteUser, getUserById }
