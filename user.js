const mongoose = require("mongoose")

const userSchema = new mongoose.Schema({
  name: String,
    email: {
  type: String,
  required: true,
  unique: true,
  lowercase: true,
  trim: true
},
  
  age: Number,
  phone: String,
  password: {
  type: String,
  required: true
  },
  role: {
  type: String,
  enum: ["user", "admin"],
  default: "user"
},
profileImage: {
  type: String,
  default: ""
}

})

module.exports = mongoose.model("User", userSchema)