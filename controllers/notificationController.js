
const Notification = require("../notification")

// Create notification
const createNotification = async (req, res) => {
  try {
    const { userId, title, message } = req.body

    if (!userId || !title || !message) {
      return res.status(400).json({
        message: "All fields are required"
      })
    }

    const notification = await Notification.create({
      user: userId,
      title,
      message
    })

    res.status(201).json({
      message: "Notification sent successfully",
      notification
    })

  } catch (error) {
    console.log(error)

    res.status(500).json({
      message: "Unable to create notification"
    })
  }
}

// Get logged-in user's notifications
const getMyNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find({
      user: req.user._id
    }).sort({ createdAt: -1 })

    res.json({
      notifications
    })

  } catch (error) {
    console.log(error)

    res.status(500).json({
      message: "Unable to load notifications"
    })
  }
}
const markAsRead = async (req, res) => {
  try {
    const notification = await Notification.findOneAndUpdate(
      {
        _id: req.params.id,
        user: req.user._id
      },
      {
        isRead: true
      },
      { new: true }
    )

    if (!notification) {
      return res.status(404).json({
        message: "Notification not found"
      })
    }

    res.json({
      message: "Notification marked as read",
      notification
    })

  } catch (error) {
    console.log(error)

    res.status(500).json({
      message: "Unable to update notification"
    })
  }
}
module.exports = {
  createNotification,
  getMyNotifications,
  markAsRead
}
