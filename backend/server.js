require("dotenv").config();

const crypto = require("crypto");
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const { connectToDatabase, getDatabaseMode, getDatabaseName } = require("./db");

const app = express();

// Security: Helmet HTTP headers
app.use(helmet());

// Rate limiting: 100 requests per 15 min per IP
const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 100, standardHeaders: true, legacyHeaders: false });
app.use(limiter);

// CORS: restrict in production, allow all in dev
const allowedOrigins = process.env.ALLOWED_ORIGINS ? process.env.ALLOWED_ORIGINS.split(',') : [];
app.use(cors({
  origin: allowedOrigins.length > 0 ? allowedOrigins : true,
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization', 'x-admin-token'],
}));

// Body size limit: 10MB max
app.use(express.json({ limit: '10mb' }));

// Structured JSON error handler
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ error: 'Internal Server Error' });
});
  return `${salt}:${hash}`;
};

const verifyPassword = (password, storedHash) => {
  const [salt, expectedHash] = String(storedHash).split(":");

  if (!salt || !expectedHash) {
    return false;
  }

  const actualHash = crypto.scryptSync(password, salt, 64);
  const expectedBuffer = Buffer.from(expectedHash, "hex");

  return (
    actualHash.length === expectedBuffer.length &&
    crypto.timingSafeEqual(actualHash, expectedBuffer)
  );
};

const sanitizeUser = (userRecord) => ({
  id: String(userRecord.id),
  name: userRecord.name,
  email: userRecord.email,
  createdAt: userRecord.createdAt,
});

app.get("/api/test", (req, res) => {
  res.json({
    message: "Backend is ready.",
    mode: getDatabaseMode(),
    databaseName: getDatabaseName(),
  });
});

app.post("/api/auth/register", async (req, res) => {
  try {
    const name = String(req.body?.name || "").trim();
    const email = String(req.body?.email || "").trim().toLowerCase();
    const password = String(req.body?.password || "");

    if (!name || !email || !password) {
      return res.status(400).json({
        message: "Name, email, and password are required.",
      });
    }

    const existingUser = await findUserByEmail(email);

    if (existingUser) {
      return res.status(409).json({
        message: "An account with this email already exists.",
      });
    }

    const createdUser = await createUser({
      name,
      email,
      passwordHash: createPasswordHash(password),
    });

    return res.status(201).json({
      message: "Registration complete.",
      user: sanitizeUser(createdUser),
    });
  } catch (error) {
    console.error("Registration failed:", error);
    return res.status(500).json({
      message: "Could not register the user.",
    });
  }
});

app.post("/api/auth/signin", async (req, res) => {
  try {
    const email = String(req.body?.email || "").trim().toLowerCase();
    const password = String(req.body?.password || "");

    if (!email || !password) {
      return res.status(400).json({
        message: "Email and password are required.",
      });
    }

    const existingUser = await findUserByEmail(email);

    if (!existingUser || !verifyPassword(password, existingUser.passwordHash)) {
      return res.status(401).json({
        message: "Invalid email or password.",
      });
    }

    return res.json({
      message: "Signed in successfully.",
      user: sanitizeUser(existingUser),
    });
  } catch (error) {
    console.error("Sign-in failed:", error);
    return res.status(500).json({
      message: "Could not sign in.",
    });
  }
});

app.get("/api/orders", async (req, res) => {
  try {
    const userId = String(req.query.userId || "").trim();

    if (!isValidUserId(userId)) {
      return res.status(400).json({
        message: "A valid userId is required.",
      });
    }

    const orders = await findOrdersByUserId(userId);

    return res.json({ orders });
  } catch (error) {
    console.error("Failed to load orders:", error);
    return res.status(500).json({
      message: "Could not load orders.",
    });
  }
});

app.post("/api/orders", async (req, res) => {
  try {
    const userId = String(req.body?.userId || "").trim();
    const items = Array.isArray(req.body?.items) ? req.body.items : [];
    const total = Number(req.body?.total);
    const paymentMethod = String(req.body?.paymentMethod || "").trim();
    const rawDelivery = req.body?.delivery && typeof req.body.delivery === "object" ? req.body.delivery : {};
    const delivery = {
      name: String(rawDelivery.name || "").trim(),
      phone: String(rawDelivery.phone || "").trim(),
      address: String(rawDelivery.address || "").trim(),
      city: String(rawDelivery.city || "").trim(),
      note: String(rawDelivery.note || "").trim().slice(0, 240),
      reference: String(rawDelivery.reference || "").trim().slice(0, 80),
    };

    if (!isValidUserId(userId)) {
      return res.status(400).json({
        message: "A valid userId is required to place an order.",
      });
    }

    if (!items.length) {
      return res.status(400).json({
        message: "Add at least one product before placing an order.",
      });
    }

    if (!Number.isFinite(total) || total <= 0) {
      return res.status(400).json({
        message: "Order total must be greater than zero.",
      });
    }

    if (!delivery.name || !delivery.phone || !delivery.address || !delivery.city) {
      return res.status(400).json({
        message: "Name, phone, address, and city are required.",
      });
    }

    if (!["Cash on delivery", "bKash"].includes(paymentMethod)) {
      return res.status(400).json({
        message: "Choose cash on delivery or bKash.",
      });
    }

    if (paymentMethod === "bKash" && !delivery.reference) {
      return res.status(400).json({
        message: "Enter the bKash transaction ID.",
      });
    }

    const user = await findUserById(userId);

    if (!user) {
      return res.status(404).json({
        message: "User account was not found.",
      });
    }

    const createdOrder = await createOrder({
      userId,
      items,
      total,
      status: "placed",
      delivery,
      paymentMethod,
    });

    return res.status(201).json({
      message: "Order placed successfully.",
      order: createdOrder,
    });
  } catch (error) {
    console.error("Failed to place order:", error);
    return res.status(500).json({
      message: "Could not place the order.",
    });
  }
});

app.post("/api/newsletter", async (req, res) => {
  try {
    const email = String(req.body?.email || "").trim().toLowerCase();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({
        message: "Enter a valid email address.",
      });
    }

    const result = await subscribeEmail(email);

    return res.status(result.alreadySubscribed ? 200 : 201).json({
      message: result.alreadySubscribed
        ? "This email is already on the list."
        : "You are subscribed. Watch for weekly offers.",
    });
  } catch (error) {
    console.error("Newsletter signup failed:", error);
    return res.status(500).json({
      message: "Could not save that email.",
    });
  }
});

// Admin routes
app.use('/api/admin', require('./admin'));

const PORT = process.env.PORT || 5000;
connectToDatabase()
  .then(({ mode, databaseName }) => {
    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
      console.log(`Database (${mode}): ${databaseName}`);
    });
  })
  .catch((error) => {
    console.error("Database initialization failed:", error);
    process.exit(1);
  });
