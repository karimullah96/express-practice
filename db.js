const mongoose = require("mongoose")

async function connectDB() {

  const dbURI =
    process.env.NODE_ENV === "production"
      ? process.env.PROD_MONGO_URI
      : process.env.DEV_MONGO_URI
      if (!dbURI) {
  throw new Error("Database URL is missing!")
}

  await mongoose.connect(dbURI)

  console.log("MongoDB Connected Successfully!")
}

module.exports = connectDB