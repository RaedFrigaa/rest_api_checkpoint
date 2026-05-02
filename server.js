// Import required modules
const express = require("express");
const mongoose = require("mongoose");
require("dotenv").config({ path: "./config/.env" });

// Import User model
const User = require("./models/User");

// Initialize Express app
const app = express();

// Middleware to parse JSON request bodies
app.use(express.json());

// ===========================
// DATABASE CONNECTION
// ===========================

// Function to connect to MongoDB
const connectDB = async () => {
  try {
    // Connect to MongoDB using the URI from .env
    const conn = await mongoose.connect(process.env.MONGODB_URI);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
    return conn;
  } catch (error) {
    console.error(`Error connecting to MongoDB: ${error.message}`);
    process.exit(1);
  }
};

// Connect to database before starting server
connectDB();

// ===========================
// REST API ROUTES
// ===========================

/**
 * GET / - Return all users from the database
 * Retrieves all documents from the users collection
 */
app.get("/users", async (req, res) => {
  try {
    // Find all users in the database
    const users = await User.find();

    // Return users with success status
    res.status(200).json({
      success: true,
      count: users.length,
      data: users,
    });
  } catch (error) {
    // Handle any errors during retrieval
    res.status(500).json({
      success: false,
      message: "Error fetching users",
      error: error.message,
    });
  }
});

/**
 * POST /users - Add a new user to the database
 * Expects JSON body with user details: name, email, age, phone
 */
app.post("/users", async (req, res) => {
  try {
    // Extract user data from request body
    const { name, email, age, phone } = req.body;

    // Validate required fields
    if (!name || !email) {
      return res.status(400).json({
        success: false,
        message: "Name and email are required",
      });
    }

    // Create a new user document
    const newUser = new User({
      name,
      email,
      age,
      phone,
    });

    // Save the user to the database
    const savedUser = await newUser.save();

    // Return the created user with success status
    res.status(201).json({
      success: true,
      message: "User created successfully",
      data: savedUser,
    });
  } catch (error) {
    // Handle validation errors or duplicate email errors
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: "Email already exists",
      });
    }

    res.status(500).json({
      success: false,
      message: "Error creating user",
      error: error.message,
    });
  }
});

/**
 * PUT /users/:id - Edit a user by ID
 * Expects JSON body with updated user details
 * URL parameter: id (MongoDB user ID)
 */
app.put("/users/:id", async (req, res) => {
  try {
    // Extract user ID from URL parameters
    const { id } = req.params;
    const { name, email, age, phone } = req.body;

    // Validate MongoDB ObjectId
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID",
      });
    }

    // Prepare update object with only provided fields
    const updateData = {};
    if (name) updateData.name = name;
    if (email) updateData.email = email;
    if (age) updateData.age = age;
    if (phone) updateData.phone = phone;

    // Find user by ID and update with new data
    // runValidators ensures schema validation is applied
    const updatedUser = await User.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    });

    // Check if user was found
    if (!updatedUser) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Return the updated user
    res.status(200).json({
      success: true,
      message: "User updated successfully",
      data: updatedUser,
    });
  } catch (error) {
    // Handle duplicate email error
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: "Email already exists",
      });
    }

    res.status(500).json({
      success: false,
      message: "Error updating user",
      error: error.message,
    });
  }
});

/**
 * DELETE /users/:id - Remove a user by ID
 * URL parameter: id (MongoDB user ID)
 */
app.delete("/users/:id", async (req, res) => {
  try {
    // Extract user ID from URL parameters
    const { id } = req.params;

    // Validate MongoDB ObjectId
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID",
      });
    }

    // Find user by ID and delete
    const deletedUser = await User.findByIdAndDelete(id);

    // Check if user was found
    if (!deletedUser) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Return success message
    res.status(200).json({
      success: true,
      message: "User deleted successfully",
      data: deletedUser,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error deleting user",
      error: error.message,
    });
  }
});

// ===========================
// SERVER STARTUP
// ===========================

// Get port from environment variables or use default 5000
const PORT = process.env.PORT || 5000;

// Start the Express server
const server = app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
  console.log(`API is ready to accept requests...`);
  console.log(`
    Available Routes:
    GET    /users        - Get all users
    POST   /users        - Create a new user
    PUT    /users/:id    - Update a user by ID
    DELETE /users/:id    - Delete a user by ID
  `);
});

// Handle server errors
server.on("error", (error) => {
  console.error(`Server error: ${error.message}`);
});
