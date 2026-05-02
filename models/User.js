const mongoose = require("mongoose");

// Define User Schema
// Schema defines the structure of documents in the users collection
const userSchema = new mongoose.Schema(
  {
    // User's name - required field
    name: {
      type: String,
      required: true,
      trim: true,
    },
    // User's email - required and unique field
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    // User's age - optional field
    age: {
      type: Number,
      min: 0,
      max: 150,
    },
    // User's phone number - optional field
    phone: {
      type: String,
      trim: true,
    },
  },
  {
    // Add createdAt and updatedAt timestamps automatically
    timestamps: true,
  },
);

// Create and export the User model
// Model allows us to interact with the MongoDB collection
const User = mongoose.model("User", userSchema);

module.exports = User;
