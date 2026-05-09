require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const cookieParser = require("cookie-parser");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const User = require("./models/User");
const Product = require("./models/Product");
const Order = require("./models/Order");
const auth = require("./middleware/auth");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({ origin: true, credentials: true }));
app.use(express.json({ limit: "10kb" }));
app.use(helmet());
app.use(morgan("dev"));
app.use(cookieParser());

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB Connected"))
  .catch((err) => console.log(err));

function signAccessToken(user) {
  return jwt.sign(
    { id: user._id.toString(), role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: "15m" }
  );
}

function signRefreshToken(user) {
  return jwt.sign({ id: user._id.toString() }, process.env.REFRESH_SECRET, {
    expiresIn: "7d",
  });
}

function setRefreshCookie(res, refreshToken) {
  res.cookie("refreshToken", refreshToken, {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
}

function ensureManager(req, res) {
  if (req.user.role !== "manager") {
    res.status(403).json({ message: "Manager access required" });
    return false;
  }
  return true;
}

app.get("/", (req, res) => {
  res.json({ name: "QuickBites API", status: "ok" });
});

app.post("/api/auth/register", async (req, res) => {
  try {
    const name = req.body.name?.trim();
    const email = req.body.email?.trim().toLowerCase();
    const password = req.body.password;

    if (!name || !email || !password) {
      return res.status(400).json({ message: "Name, email, and password are required" });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters" });
    }

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(409).json({ message: "An account with this email already exists" });
    }

    const hashed = await bcrypt.hash(password, 12);
    const user = new User({
      name,
      email,
      password: hashed,
      role: "customer",
    });

    await user.save();
    res.status(201).json({ message: "User created" });
  } catch (err) {
    res.status(500).json({ message: "Unable to register user" });
  }
});

app.post("/api/auth/login", async (req, res) => {
  try {
    const email = req.body.email?.trim().toLowerCase();
    const password = req.body.password;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: "User not found" });
    }

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) {
      return res.status(400).json({ message: "Wrong password" });
    }

    const accessToken = signAccessToken(user);
    const refreshToken = signRefreshToken(user);
    setRefreshCookie(res, refreshToken);

    res.json({
      accessToken,
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    res.status(500).json({ message: "Unable to log in" });
  }
});

app.post("/api/auth/refresh", async (req, res) => {
  const token = req.cookies.refreshToken;
  if (!token) {
    return res.status(401).json({ message: "No token" });
  }

  try {
    const verified = jwt.verify(token, process.env.REFRESH_SECRET);
    const user = await User.findById(verified.id);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const accessToken = signAccessToken(user);
    res.json({ accessToken });
  } catch (err) {
    res.status(403).json({ message: "Invalid refresh token" });
  }
});

app.post("/api/auth/logout", (req, res) => {
  res.clearCookie("refreshToken", {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
  });

  res.json({ message: "Logged out" });
});

app.get("/api/me", auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json(user);
  } catch (err) {
    res.status(500).json({ message: "Unable to fetch user" });
  }
});

app.get("/api/products", auth, async (req, res) => {
  try {
    const query = req.user.role === "manager" ? {} : { available: true };
    const products = await Product.find(query).sort({ name: 1 });
    res.json(products);
  } catch (err) {
    res.status(500).json({ message: "Unable to fetch products" });
  }
});

app.get("/api/orders", auth, async (req, res) => {
  try {
    const orders = await Order.find({ userId: req.user.id }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: "Unable to fetch orders" });
  }
});

app.post("/api/orders", auth, async (req, res) => {
  try {
    if (req.user.role !== "customer") {
      return res.status(403).json({ message: "Only customers can place orders" });
    }

    if (!Array.isArray(req.body.items) || req.body.items.length === 0) {
      return res.status(400).json({ message: "Order must contain at least one item" });
    }

    const normalizedItems = req.body.items
      .map((item) => ({
        productId: item.productId || item._id,
        quantity: Number(item.quantity ?? item.qty),
      }))
      .filter((item) => item.productId && item.quantity > 0);

    if (normalizedItems.length === 0) {
      return res.status(400).json({ message: "Order items are invalid" });
    }

    const productIds = normalizedItems.map((item) => item.productId);
    const products = await Product.find({
      _id: { $in: productIds },
      available: true,
    });

    if (products.length !== normalizedItems.length) {
      return res.status(400).json({ message: "One or more products are unavailable" });
    }

    const productMap = new Map(products.map((product) => [product._id.toString(), product]));
    const orderItems = normalizedItems.map((item) => {
      const product = productMap.get(item.productId.toString());
      return {
        productId: product._id,
        name: product.name,
        quantity: item.quantity,
        priceAtPurchase: product.price,
      };
    });

    const total = Number(
      orderItems
        .reduce((sum, item) => sum + item.quantity * item.priceAtPurchase, 0)
        .toFixed(2)
    );

    const order = new Order({
      userId: req.user.id,
      items: orderItems,
      total,
      status: "placed",
    });

    await order.save();
    res.status(201).json(order);
  } catch (err) {
    res.status(500).json({ message: "Unable to create order" });
  }
});

app.get("/api/manager/orders", auth, async (req, res) => {
  try {
    if (!ensureManager(req, res)) {
      return;
    }

    const orders = await Order.find()
      .populate("userId", "name email")
      .sort({ createdAt: -1 });

    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: "Unable to fetch manager orders" });
  }
});

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
