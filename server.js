require("dotenv").config()
console.log("Current Environment:", process.env.NODE_ENV)
const express = require("express")
const connectDB = require("./db")
const User = require("./user")
const mongoose = require("mongoose")
const app = express()
app.use(express.json())
app.use("/uploads", express.static("uploads"))
const userRoutes = require("./routes/userRoute")
const uploadRoutes = require("./routes/uploadRoute")
const profileRoutes = require("./routes/profileRoute")
app.get("/", (req, res) => {
  res.send("Hello Karim! Backend is working.")
})
app.use("/api", userRoutes)
app.use("/api", uploadRoutes)
app.use("/api", profileRoutes)
async function startServer() {
  await connectDB()

  const PORT = process.env.PORT || 3000

  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`)
  })
}
app.use((err, req, res, next) => {
  console.error(err)

  res.status(500).json({
    message: "Something went wrong!",
    ...(process.env.NODE_ENV === "development" && {
      error: err.message
    })
  })
})
startServer().catch((error) => {
  console.error("Server startup failed:", error.message)
  process.exit(1)
})
