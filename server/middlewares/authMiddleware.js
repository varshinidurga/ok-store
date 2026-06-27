const jwt = require("jsonwebtoken");

const authMiddleware = (req, res, next) => {
    try {
        let token;

        // ✅ 1. Check Authorization header
        if (req.headers.authorization && req.headers.authorization.startsWith("Bearer ")) {
            token = req.headers.authorization.split(" ")[1];
        }

        // ✅ (Optional) Check token from cookies
        if (!token && req.cookies?.token) {
            token = req.cookies.token;
        }

        // ❌ No token found
        if (!token) {
            return res.status(401).json({
                success: false,
                message: "Access denied. No token provided."
            });
        }

        // ✅ 2. Verify token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // ❌ Missing required data
        if (!decoded.id || !decoded.role) {
            return res.status(401).json({
                success: false,
                message: "Invalid token payload"
            });
        }

        // ✅ 3. Attach user
        req.user = decoded;

        next();

    } catch (err) {
        // 🔍 Specific error handling
        if (err.name === "TokenExpiredError") {
            return res.status(401).json({
                success: false,
                message: "Token expired"
            });
        }

        if (err.name === "JsonWebTokenError") {
            return res.status(401).json({
                success: false,
                message: "Invalid token"
            });
        }

        return res.status(500).json({
            success: false,
            message: "Authentication failed"
        });
    }
};

module.exports = authMiddleware;