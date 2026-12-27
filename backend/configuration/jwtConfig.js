const secretKey = process.env.JWT_SECRET;
if (typeof secretKey !== "string" || secretKey.length < 32) {
    throw new Error("Set a unique JWT_SECRET of at least 32 characters in the backend environment.");
}
const tokenOptions = { algorithm: "HS256", issuer: "fintrack", audience: "fintrack-api", expiresIn: "1h" };
const verifyOptions = { algorithms: ["HS256"], issuer: "fintrack", audience: "fintrack-api" };
module.exports = { secretKey, tokenOptions, verifyOptions };
