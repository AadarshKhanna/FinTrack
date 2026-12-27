const mongoose = require("mongoose");
module.exports = async function connectDB() {
    if (!process.env.MONGODB_URI) throw new Error("Set MONGODB_URI to the isolated database connection.");
    return mongoose.connect(process.env.MONGODB_URI);
};
