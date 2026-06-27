const Seller = require("../models/Seller/SellerSchema");
const Book = require("../models/Seller/BookSchema");
const MyOrders = require("../models/Users/MyOrders");

const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// 🔑 TOKEN WITH ROLE
const generateToken = (id, role) => {
    return jwt.sign({ id, role }, process.env.JWT_SECRET, {
        expiresIn: "1d"
    });
};



// 🟢 REGISTER SELLER
const registerSeller = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        const existing = await Seller.findOne({ email });
        if (existing) {
            return res.status(400).json({ message: "Seller already exists" });
        }

        // ✅ HASH PASSWORD
        const hashedPassword = await bcrypt.hash(password, 10);

        const seller = new Seller({
            name,
            email,
            password: hashedPassword,
            status: "Pending"
        });

        await seller.save();

        res.json({
            message: "Seller Registered. Wait for Admin Approval"
        });

    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};



// 🟢 LOGIN SELLER
const loginSeller = async (req, res) => {
    try {
        const { email, password } = req.body;

        const seller = await Seller.findOne({ email });

        if (!seller) {
            return res.status(401).json({ message: "Invalid credentials" });
        }

        // ✅ COMPARE HASHED PASSWORD
        const isMatch = await bcrypt.compare(password, seller.password);

        if (!isMatch) {
            return res.status(401).json({ message: "Invalid credentials" });
        }

        // ✅ CHECK APPROVAL
        if (seller.status !== "Approved") {
            return res.status(403).json({ message: "Not approved by admin" });
        }

        // ✅ TOKEN WITH ROLE
        const token = generateToken(seller._id, "seller");

        res.json({
            message: "Login success",
            seller: {
                id: seller._id,
                name: seller.name,
                email: seller.email,
                status: seller.status
            },
            token
        });

    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};



// 🟢 ADD BOOK (SECURE)
const addBook = async (req, res) => {
    try {
        const { title, author, genre, description, price } = req.body;

        // ✅ TAKE SELLER ID FROM TOKEN (NOT BODY)
        const sellerId = req.user.id;

        const seller = await Seller.findById(sellerId);

        if (!seller) {
            return res.status(404).json({ message: "Seller not found" });
        }

        const book = new Book({
            title,
            author,
            genre,
            description,
            price,
            sellerId: seller._id,
            sellerName: seller.name,
            itemImage: req.file ? req.file.filename : ""
        });

        await book.save();

        res.json({
            message: "Book Added Successfully",
            book
        });

    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};



// 🟢 GET SELLER BOOKS (SECURE)
const getSellerBooks = async (req, res) => {
    try {
        const sellerId = req.user.id;

        const books = await Book.find({ sellerId });

        res.json(books);

    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};



// 🟢 GET SELLER ORDERS (SECURE)
const getSellerOrders = async (req, res) => {
    try {
        const sellerId = req.user.id;

        const orders = await MyOrders.find({ sellerId });

        res.json(orders);

    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};



module.exports = {
    registerSeller,
    loginSeller,
    addBook,
    getSellerBooks,
    getSellerOrders
};