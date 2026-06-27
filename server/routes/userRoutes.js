const express = require("express");
const router = express.Router();

const {
    registerUser,
    loginUser
} = require("../controllers/UsersController");

const authMiddleware = require("../middlewares/authMiddleware");


router.post("/register", registerUser);
router.post("/login", loginUser);


router.get("/profile", authMiddleware, (req, res) => {
    res.json({
        message: "Protected data accessed",
        user: req.user
    });
});

module.exports = router;