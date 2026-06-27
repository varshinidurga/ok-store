const mongoose = require("mongoose");

const connectDB = async () => {
    try {
        // ✅ Ensure env is loaded (extra safety)
        if (!process.env.MONGO_URI) {
            console.error("❌ ERROR: MONGO_URI is missing in .env");
            process.exit(1);
        }

        console.log("⏳ Connecting to MongoDB...");

        await mongoose.connect(process.env.MONGO_URI, {
            serverSelectionTimeoutMS: 5000, // ⏱ fail fast if DB unreachable
        });

        console.log("✅ Connected to MongoDB 🚀");

    } catch (err) {
        console.error("❌ MongoDB Connection Failed");
        console.error("👉 Message:", err.message);

        // 🔍 Helpful debug cases
        if (err.message.includes("ENOTFOUND")) {
            console.error("👉 Cause: DNS issue (SRV blocked or wrong host)");
        }

        if (err.message.includes("Authentication failed")) {
            console.error("👉 Cause: Wrong username/password");
        }

        if (err.message.includes("IP")) {
            console.error("👉 Cause: IP not whitelisted in MongoDB Atlas");
        }

        process.exit(1);
    }
};

module.exports = connectDB;