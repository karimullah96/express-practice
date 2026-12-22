
const mongoose = require("mongoose")

console.log("NODE_ENV:", process.env.NODE_ENV)
console.log("PROD_MONGO_URI exists:", Boolean(process.env.PROD_MONGO_URI))
console.log("DEV_MONGO_URI exists:", Boolean(process.env.DEV_MONGO_URI))

async function connectDB() {

  const isProduction =
    (process.env.NODE_ENV || "").toLowerCase() === "production"

  const dbURI = isProduction
    ? process.env.PROD_MONGO_URI
    : process.env.DEV_MONGO_URI

  if (!dbURI) {
    throw new Error("Database URL is missing!")
  }

  await mongoose.connect(dbURI)

  console.log("MongoDB Connected Successfully!")
}

module.exports = connectDB
