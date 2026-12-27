const express = require("express");
const bcrypt = require("bcrypt");
const cors = require("cors");
const { readAccounts, writeAccounts } = require("../utils/privateStore");

// Helper: Validation Functions
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

function isValidName(name) {
    const nameRegex = /^[a-zA-Z\s]+$/; // Ensures only alphabets and spaces
    return nameRegex.test(name);
}

function isValidPassword(password) {
    const passwordRegex = /^(?=.*[A-Za-z])(?=.*\d{2,})(?=.*[@])[A-Za-z\d@]{8,15}$/;
    return passwordRegex.test(password);
}

// Services: Signup Logic
async function createUserService(userData) {
    const { name, password } = userData;
    const email = typeof userData.email === 'string' ? userData.email.trim().toLowerCase() : '';

    // Validate email format
    if (!isValidEmail(email)) {
        throw new Error("Invalid email format");
    }

    // Validate name (only alphabets allowed)
    if (!isValidName(name)) {
        throw new Error("Name should only contain alphabets and spaces");
    }

    // Validate password (8-15 chars, 2+ numbers, @, and letters)
    if (!isValidPassword(password)) {
        throw new Error("Password must be 8-15 characters, include 2+ numbers, '@', and letters");
    }

    // Hash password and save user
    const hashedPassword = await bcrypt.hash(password, 10);
    const users = readAccounts();
    if (users.some(user => typeof user.email === "string" && user.email.toLowerCase() === email)) {
        throw new Error("Email already registered");
    }
    const newUser = {
        id: Math.max(0, ...users.map(user => Number(user.id)).filter(Number.isFinite)) + 1,
        name,
        email,
        password: hashedPassword,
        role: "customer"
    };
    users.push(newUser);
    writeAccounts(users);
    const { id, name: userName, email: userEmail, role } = newUser;
    return { id, name: userName, email: userEmail, role };
}

// Controller: Signup
async function signupController(req, res) {
    try {
        const userData = req.body;
        const user = await createUserService(userData);
        res.status(201).json({ user, message: "User created successfully" });
    } catch (error) {
        console.error("Signup Error:", error.message); // Log error for debugging
        res.status(400).json({ message: error.message });
    }
}

// Routes: Signup
const router = express.Router();

router.use(cors());
router.post("/register", signupController);

module.exports = router;
