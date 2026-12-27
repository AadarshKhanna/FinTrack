// Recovery is disabled until a verified, rate-limited, one-time challenge flow is available.
const unavailable = (req, res) => res.status(503).json({ message: "Password recovery temporarily unavailable" });
module.exports = { forgotPassword: unavailable, verifyOTP: unavailable, resetPassword: unavailable };
