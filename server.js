const net = require("net")
require("dotenv").config()
const socket = net.createConnection({
  host: "ac-l5wsafo-shard-00-00.vicgmtj.mongodb.net",
  port: 27017,
  timeout: 10000
})

socket.on("connect", () => {
  console.log("SUCCESS: Railway can reach MongoDB!")
  socket.end()
})

socket.on("timeout", () => {
  console.log("FAILED: Connection timed out!")
  socket.destroy()
})

socket.on("error", (error) => {
  console.log("CONNECTION ERROR:", error.message)
})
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
  console.error("Server startup failed:", error)

  if (error.reason?.servers) {
    for (const [address, server] of error.reason.servers) {
      console.log("MongoDB server:", address)
      console.log("Server error:", server.error?.message)
      console.log("Error code:", server.error?.code)
    }
  }

  process.exit(1)
})