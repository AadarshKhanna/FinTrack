const express = require("express");
const { authenticateToken, requireRoles } = require("../utils/authMiddleware");
const { readPrivate, writePrivate } = require("../utils/privateStore");
const router = express.Router();
const profileFields = ["Name", "surname", "jobTitle", "employmentStatus", "state", "city", "zip", "phoneNumber", "panNumber", "streetAddress", "country", "emailNotifications", "smsNotifications", "preferredContactMethod"];
router.get("/usernames", authenticateToken, requireRoles("customer"), (req, res) => {
    try {
        const data = readPrivate("FINTRACK_PROFILES_FILE");
        const profile = data[String(req.user.id)];
        return res.json(profile && profile.ownerEmail === req.user.email ? [profile] : []);
    } catch { return res.status(503).json({ message: "Profile store unavailable" }); }
});
router.post("/submitProfile", authenticateToken, requireRoles("customer"), (req, res) => {
    try {
        const data = readPrivate("FINTRACK_PROFILES_FILE");
        const profile = {};
        for (const key of profileFields) {
            if (Object.prototype.hasOwnProperty.call(req.body || {}, key)) {
                const value = req.body[key];
                if (typeof value !== "string" && typeof value !== "boolean") return res.status(400).json({ message: "Invalid profile field" });
                profile[key] = value;
            }
        }
        profile.ownerEmail = req.user.email;
        data[String(req.user.id)] = profile;
        writePrivate("FINTRACK_PROFILES_FILE", data);
        return res.json({ message: "Profile saved" });
    } catch { return res.status(503).json({ message: "Profile store unavailable" }); }
});
module.exports = router;
