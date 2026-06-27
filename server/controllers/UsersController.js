const User = require("../models/Users/Users");
const Book = require("../models/Seller/Books");
const MyOrders = require("../models/Users/MyOrders");

const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");


// 🔑 TOKEN WITH ROLE
const generateToken = (id, role) => {
    return jwt.sign({ id, role }, process.env.JWT_SECRET, {
        expiresIn: "1d"
    });
};



// 🟢 REGISTER USER
const registerUser = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        const existing = await User.findOne({ email });
        if (existing) {
            return res.status(400).json({ message: "User already exists" });
        }

        // ✅ HASH PASSWORD
        const hashedPassword = await bcrypt.hash(password, 10);

        const user = new User({
            name,
            email,
            password: hashedPassword
        });

        await user.save();

        res.json({ message: "User Registered" });

    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};



// 🟢 LOGIN USER
const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email });

        if (!user) {
            return res.status(401).json({ message: "Invalid credentials" });
        }

        // ✅ COMPARE HASHED PASSWORD
        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return res.status(401).json({ message: "Invalid credentials" });
        }

        // ✅ TOKEN WITH ROLE
        const token = generateToken(user._id, "user");

        res.json({
            message: "Login Success",
            user: {
                id: user._id,
                name: user.name,
                email: user.email
            },
            token
        });

    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};



// 🟢 GET ALL BOOKS
const getAllBooks = async (req, res) => {
    try {
        const books = await Book.find();
        res.json(books);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};



// 🟢 PLACE ORDER (SECURE)
const placeOrder = async (req, res) => {
    try {
        const { bookId } = req.body;

        // ✅ USER ID FROM TOKEN (NOT BODY)
        const userId = req.user.id;

        const book = await Book.findById(bookId);
        if (!book) {
            return res.status(404).json({ message: "Book not found" });
        }

        const order = new MyOrders({
            userId,
            bookId,
            sellerId: book.sellerId
        });

        await order.save();

        res.json({
            message: "Order Placed",
            order
        });

    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};



// 🟢 USER ORDERS (SECURE)
const getUserOrders = async (req, res) => {
    try {
        const userId = req.user.id;

        const orders = await MyOrders.find({ userId });

        res.json(orders);

    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};



module.exports = {
    registerUser,
    loginUser,
    getAllBooks,
    placeOrder,
    getUserOrders
};