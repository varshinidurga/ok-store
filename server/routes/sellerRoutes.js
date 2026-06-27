const express = require("express");
const router = express.Router();

const authMiddleware = require("../middlewares/authMiddleware");

router.get("/dashboard", authMiddleware, (req, res) => {
    if (req.user.role !== "seller") {
        return res.status(403).json({ message: "Access denied" });
    }

    res.json({
        message: "Seller Dashboard",
        user: req.user
    });
});

module.exports = router;