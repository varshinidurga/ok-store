const Admin = require("../models/Admin/AdminSchema");
const Seller = require("../models/Seller/SellerSchema");
const Book = require("../models/Seller/BookSchema");
const MyOrders = require("../models/Users/MyOrders");
const User = require("../models/Users/UserSchema");

const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");

// TOKEN
const generateToken = (id, role) => {
    return jwt.sign({ id, role }, process.env.JWT_SECRET, {
        expiresIn: "1d"
    });
};

// ADMIN LOGIN
const AdminLogin = async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await Admin.findOne({ email });

        if (!user) {
            return res.status(401).json({
                status: "Failed",
                message: "Invalid email or password"
            });
        }

        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return res.status(401).json({
                status: "Failed",
                message: "Invalid email or password"
            });
        }

        const token = generateToken(user._id, "admin");

        res.cookie("token", token, {
            httpOnly: true,
            secure: false,
            sameSite: "Lax",
            maxAge: 24 * 60 * 60 * 1000
        });

        res.json({
            status: "Success",
            user: {
                id: user._id,
                name: user.name,
                email: user.email
            },
            token
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// GET ALL SELLERS
const getAllSellers = async (req, res) => {
    try {
        const sellers = await Seller.find();
        res.json(sellers);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// APPROVE SELLER
const approveSeller = async (req, res) => {
    try {
        const seller = await Seller.findById(req.params.id);

        if (!seller) {
            return res.status(404).json({ message: "Seller not found" });
        }

        seller.status = "Approved";
        await seller.save();

        res.json({ message: "Seller Approved" });

    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// GET ALL USERS
const getAllUsers = async (req, res) => {
    try {
        const users = await User.find();
        res.json(users);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// GET ALL BOOKS
const getAllBooks = async (req, res) => {
    try {
        const books = await Book.find();
        res.json(books);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// GET ALL ORDERS
const getAllOrders = async (req, res) => {
    try {
        const orders = await MyOrders.find();
        res.json(orders);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

module.exports = {
    AdminLogin,
    getAllSellers,
    approveSeller,
    getAllUsers,
    getAllBooks,
    getAllOrders
};