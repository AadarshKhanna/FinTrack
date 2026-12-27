const express = require("express");
const { authenticateToken } = require("../utils/authMiddleware");
const { readAccounts } = require("../utils/privateStore");
const router = express.Router();
const publicAccount = ({ id, name, email, role }) => ({ id, name, email, role });
router.get("/users", authenticateToken, (req, res) => {
    try {
        const users = readAccounts();
        if (req.user.role === "admin") return res.json(users.map(publicAccount));
        const user = users.find(item => item.id === req.user.id && item.email === req.user.email);
        return user ? res.json(publicAccount(user)) : res.status(404).json({ message: "User not found" });
    } catch {
        return res.status(503).json({ message: "Account store unavailable" });
    }
});
module.exports = router;
