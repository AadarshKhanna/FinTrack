// Import required modules
const express = require("express");
const cors = require("cors");
require("dotenv").config(); // For loading environment variables
const chatbotRoute = require('./stocks/chatbot/chatbot');
const indianchatbotRoute = require('./stocks/chatboti/chatboti');
const loginRoute = require("./services/login");
const signupRoute = require("./services/signup");
const userRoute = require("./services/user");
const usRou = require('./routes/userRoutes');
const apiRoutes = require("./bondSystem/routes/apiRoutes");
const connectDB = require("./db");

const {
    getApprovedLoans,
    approveLoan,
    estimateLoan
} = require("./loan/loanController");
const {
    getFDs,
    addFD,
    updateFD,
    deleteFD,
} = require("./fd/fdController");
const { authenticateToken, requireRoles } = require("./utils/authMiddleware");
const customer = requireRoles("customer");
const fdAdmin = requireRoles("admin", "fd_admin");
const loanAdmin = requireRoles("admin", "loan_admin");
const { 
    getIndianStocks,
    getUSStocks,
    addIndianStock,
    addUSStock,
    deleteIndianStock,
    deleteUSStock,
    modifyIndianStock,
    modifyUSStock,
  } = require('./stocks/stockController');

// Initialize the app and configure the port
const app = express();
const PORT = process.env.PORT || 3001; // Port for other services // Default to port 3001 or use one from the environment

// Middleware setup
app.use(cors()); // Enable CORS for cross-origin requests
app.use(express.json({ limit: "100kb" }));

// Validate token without altering an account or trusting a client-supplied email.
app.post("/api/recieve-email", authenticateToken, customer, (req, res) => res.json({ authenticated: true }));


// Privileged accounts must be provisioned offline with unique passwords.

// Authentication and User Routes
app.use("/user", signupRoute); // User signup
app.use("/auth", loginRoute); // User login
app.use("/api/users", userRoute); // User-related operations
app.use("/api", apiRoutes); // Bond system related routes
app.use('/api/user', usRou);
// FD Routes
app.get("/api/fds", getFDs); // Get list of Fixed Deposits (FDs)
app.post("/api/fds", authenticateToken, fdAdmin, addFD); // Add new FD
app.put("/api/fds/:id", authenticateToken, fdAdmin, updateFD); // Update FD
app.delete("/api/fds/:id", authenticateToken, fdAdmin, deleteFD); // Delete FD

// Routes for buying and selling FDs
app.post("/api/fds/buy", authenticateToken, customer, (req, res) => res.status(503).json({ message: "FD transactions require an owner-linked ledger and are not enabled." })); // Buy an FD
app.post("/api/fds/sell", authenticateToken, customer, (req, res) => res.status(503).json({ message: "FD transactions require an owner-linked ledger and are not enabled." })); // Sell an FD

// Stock Routes
app.get('/api/stocks/indian', authenticateToken, customer, getIndianStocks);
app.get('/api/stocks/us', authenticateToken, customer, getUSStocks);
app.post('/api/stocks/indian', authenticateToken, customer, addIndianStock);
app.post('/api/stocks/us', authenticateToken, customer, addUSStock);
app.delete('/api/stocks/indian/:id', authenticateToken, customer, deleteIndianStock);
app.delete('/api/stocks/us/:id', authenticateToken, customer, deleteUSStock);
app.put('/api/stocks/indian/:id', authenticateToken, customer, modifyIndianStock);
app.put('/api/stocks/us/:id', authenticateToken, customer, modifyUSStock);

// Priority Stock Routes
app.get('/api/stocks/indian/priority', authenticateToken, customer, getIndianStocks);
app.get('/api/stocks/us/priority', authenticateToken, customer, getUSStocks);
app.use('/api', chatbotRoute);
app.use('/api', indianchatbotRoute);

// OTP Routes
const recoveryUnavailable = (req, res) => res.status(503).json({ message: "Password recovery is temporarily unavailable pending secure recovery setup." });
app.post("/api/forgot-password", recoveryUnavailable);
app.post("/api/verify-otp", recoveryUnavailable);
app.post("/api/reset-password", recoveryUnavailable);

// Loan Routes
app.get("/api/loans/approve", authenticateToken, loanAdmin, getApprovedLoans); // Get all approved loans
app.post("/api/loans/approve", authenticateToken, loanAdmin, approveLoan); // Approve a new loan
app.post("/api/loans/estimate", authenticateToken, customer, estimateLoan); // Estimate loan amount based on portfolio size or bank statement

// Root route
app.get("/", (req, res) => {
    res.send("Welcome to the Dev@Deakin application");
});

// Route to handle email sending
app.post("/send", authenticateToken, customer, (req, res) => res.status(503).json({ message: "Email delivery is disabled pending verified sender configuration." }));

// Start the server
if (require.main === module) {
    connectDB().then(() => {
        app.listen(PORT, () => console.log(`Server is running on port ${PORT}`));
    }).catch(() => {
        console.error("Database connection failed; server not started.");
        process.exitCode = 1;
    });
}

module.exports = app;
