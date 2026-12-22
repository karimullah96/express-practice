
require("dotenv").config()

const express = require("express")
const cors = require("cors")
const connectDB = require("./db")

const app = express()

app.use(cors())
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

app.use((err, req, res, next) => {
  console.error(err)

  res.status(500).json({
    message: "Something went wrong!",
    ...(process.env.NODE_ENV === "development" && {
      error: err.message
    })
  })
})

async function startServer() {
  await connectDB()

  const PORT = process.env.PORT || 3000

  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`)
  })
}

startServer().catch((error) => {
  console.error("Server startup failed:", error)
  process.exit(1)
})

