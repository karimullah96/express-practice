const fs = require("fs")
const path = require("path")
const express = require("express")
const router = express.Router()
const upload = require("../middleware/upload")
const authMiddleware = require("../middleware/authMiddleware")
const User = require("../user")

router.put("/profile-image/:id", authMiddleware, upload.single("image"), async (req, res) => {
    try {
        const user = await User.findByIdAndUpdate(
            req.params.id,
            {
                profileImage: req.file.filename
            },
            { new: true }
        )

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            })
        }

        res.json({
            message: "Profile image updated successfully!",
            user,
            imageUrl: `http://localhost:3000/uploads/${user.profileImage}`
        })

    } catch (error) {
        res.status(500).json({
            message: error.message
        })
    }
})

module.exports = router
router.delete("/profile-image/:id", async (req, res) => {
    try {
        const user = await User.findById(req.params.id)

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            })
        }

        if (user.profileImage) {
            const imagePath = path.join(
                __dirname,
                "..",
                "uploads",
                user.profileImage
            )

            if (fs.existsSync(imagePath)) {
                await fs.promises.unlink(imagePath)
            }
        }

        user.profileImage = ""
        await user.save()

        res.json({
            message: "Profile image deleted successfully!",
            user
        })

    } catch (error) {
        res.status(500).json({
            message: error.message
        })
    }
})