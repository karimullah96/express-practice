
const Activity = require("../activity")
const logActivity = async (userId, action, details = "") => {
  try {
    await Activity.create({
      user: userId,
      action,
      details
    })
  } catch (error) {
    console.log("Activity logging failed:", error)
  }
}
const getMyActivities = async (req, res) => {
  try {
    const activities = await Activity.find({
      user: req.user._id
    })
      .sort({ createdAt: -1 })
      .limit(20)

    res.json({
      activities
    })

  } catch (error) {
    console.log(error)

    res.status(500).json({
      message: "Unable to load activities"
    })
  }
}

const getAllActivities = async (req, res) => {
  try {
    const activities = await Activity.find()
      .populate("user", "name email")
      .sort({ createdAt: -1 })
      .limit(50)

    res.json({
      activities
    })

  } catch (error) {
    console.log(error)

    res.status(500).json({
      message: "Unable to load activities"
    })
  }
}

module.exports = {
  getMyActivities,
  getAllActivities,
  logActivity
}

