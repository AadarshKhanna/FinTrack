const jwt = require("jsonwebtoken");
const { secretKey, verifyOptions } = require("../configuration/jwtConfig");
const { readAccounts } = require("./privateStore");

const roles = new Set(["customer", "admin", "fd_admin", "loan_admin"]);

function authenticateToken(req, res, next) {
    const match = /^Bearer ([^\s]+)$/.exec(req.header("Authorization") || "");
    if (!match) return res.status(401).json({ message: "Authentication required" });
    let claims;
    try {
        claims = jwt.verify(match[1], secretKey, verifyOptions);
        if (!claims || typeof claims.email !== "string" || !claims.email || !Number.isSafeInteger(claims.id) || claims.id < 1 ||
            !Number.isFinite(claims.exp) || !roles.has(claims.role)) {
            return res.status(401).json({ message: "Invalid token" });
        }
    } catch {
        return res.status(401).json({ message: "Invalid or expired token" });
    }
    try {
        const accounts = readAccounts();
        const matches = accounts.filter(account =>
            account.id === claims.id && account.email === claims.email && account.role === claims.role);
        const duplicates = accounts.filter(account => typeof account.email === 'string' && account.email.toLowerCase() === claims.email.toLowerCase());
        const idMatches = accounts.filter(account => account.id === claims.id);
        if (matches.length !== 1 || duplicates.length !== 1 || idMatches.length !== 1) return res.status(401).json({ message: "Invalid account" });
        req.user = Object.freeze({ id: claims.id, email: claims.email, role: claims.role });
    } catch {
        return res.status(503).json({ message: "Account verification unavailable" });
    }
    return next();
}

const requireRoles = (...allowed) => (req, res, next) => {
    if (!req.user) return res.status(401).json({ message: "Authentication required" });
    if (!allowed.includes(req.user.role)) return res.status(403).json({ message: "Forbidden" });
    return next();
};

module.exports = { authenticateToken, requireRoles };
