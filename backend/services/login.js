const express = require("express");
const bcrypt = require("bcrypt");
const { readAccounts } = require("../utils/privateStore");
const { generateToken } = require("../utils/jwtUtils");

async function loginController(req, res) {
    const { email, password } = req.body || {};
    if (typeof email !== "string" || typeof password !== "string") return res.status(401).json({ message: "Invalid credentials" });
    try {
        const matches = readAccounts().filter(user => typeof user.email === "string" && user.email.toLowerCase() === email.trim().toLowerCase());
        const existingUser = matches.length === 1 ? matches[0] : null;
        if (existingUser && !['customer', 'admin', 'fd_admin', 'loan_admin'].includes(existingUser.role)) return res.status(401).json({ message: 'Invalid credentials' });
        // Never accept plaintext credentials. Migrate existing accounts out-of-band.
        if (!existingUser || typeof existingUser.password !== "string" ||
            !/^\$2[aby]\$/.test(existingUser.password) ||
            !await bcrypt.compare(password, existingUser.password)) {
            return res.status(401).json({ message: "Invalid credentials" });
        }
        return res.json({ token: generateToken(existingUser), role: existingUser.role });
    } catch {
        return res.status(503).json({ message: "Login unavailable" });
    }
}

const router = express.Router();
router.post("/login", loginController);
module.exports = router;
