const roleMiddleware = (...allowedRoles) => {
    return (req, res, next) => {
        try {
            // 🔐 Ensure user exists (must come after authMiddleware)
            if (!req.user) {
                return res.status(401).json({
                    success: false,
                    message: "Unauthorized: user not found"
                });
            }

            // 🚫 Check role permission
            if (!allowedRoles.includes(req.user.role)) {
                return res.status(403).json({
                    success: false,
                    message: `Access denied. Required role(s): ${allowedRoles.join(", ")}`
                });
            }

            // ✅ Role allowed
            next();

        } catch (error) {
            return res.status(500).json({
                success: false,
                message: "Role authorization error"
            });
        }
    };
};

module.exports = roleMiddleware;