const express = require('express');
const cors = require('cors');
const cookieParser = require("cookie-parser");
const dotenv = require("dotenv");
const path = require("path");

dotenv.config();

// DB connection
const connectDB = require('./config/connect');

// Routes
const adminRoutes = require("./routes/adminRoutes");
const sellerRoutes = require("./routes/sellerRoutes");
const userRoutes = require("./routes/userRoutes");

const app = express();


// ================= DATABASE =================
connectDB();


// ================= MIDDLEWARE =================
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(cors({
    origin: "http://localhost:5173",
    credentials: true
}));

app.use(cookieParser());


// ================= STATIC FILES =================
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));


// ================= ROOT ROUTE (FIX FOR "Cannot GET") =================
app.get("/", (req, res) => {
    res.send("API is working 🚀");
});


// ================= ROUTES =================
app.use('/api/admin', adminRoutes);
app.use('/api/seller', sellerRoutes);
app.use('/api/user', userRoutes);


// ================= 404 HANDLER =================
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "Route not found"
    });
});


// ================= ERROR HANDLER =================
app.use((err, req, res, next) => {
    console.error("❌ Error:", err.message);

    res.status(500).json({
        success: false,
        message: err.message || "Server Error"
    });
});


// ================= SERVER =================
const PORT = process.env.PORT || 8000;

app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
});