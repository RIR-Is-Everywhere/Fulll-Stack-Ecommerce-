const fs = require("fs");
const path = require("path");
const { DatabaseSync } = require("node:sqlite");
const mongoose = require("mongoose");

const SQLITE_DB_PATH = path.join(__dirname, "data", "store.db");

let activeMode = "sqlite";
let sqliteDb = null;

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: {
      type: String,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

const orderItemSchema = new mongoose.Schema(
  {
    id: String,
    title: String,
    price: String,
    image: String,
    quantity: Number,
    numericPrice: Number,
    size: String,
    tag: String,
    oldPrice: String,
    discount: String,
  },
  {
    _id: false,
  }
);

const orderSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    items: {
      type: [orderItemSchema],
      required: true,
    },
    total: {
      type: Number,
      required: true,
    },
    status: {
      type: String,
      required: true,
      default: "placed",
      trim: true,
    },
    delivery: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },
    paymentMethod: {
      type: String,
      trim: true,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

const subscriberSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

const User = mongoose.models.User || mongoose.model("User", userSchema);
const Order = mongoose.models.Order || mongoose.model("Order", orderSchema);
const Subscriber = mongoose.models.Subscriber || mongoose.model("Subscriber", subscriberSchema);

const ensureSqliteColumn = (db, tableName, columnName, definition) => {
  const columns = db.prepare(`PRAGMA table_info(${tableName})`).all();
  if (!columns.some((column) => column.name === columnName)) {
    db.exec(`ALTER TABLE ${tableName} ADD COLUMN ${columnName} ${definition}`);
  }
};

const initSqlite = () => {
  if (sqliteDb) {
    return sqliteDb;
  }

  fs.mkdirSync(path.dirname(SQLITE_DB_PATH), { recursive: true });
  sqliteDb = new DatabaseSync(SQLITE_DB_PATH);
  sqliteDb.exec(`
    PRAGMA foreign_keys = ON;
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      items_json TEXT NOT NULL,
      total REAL NOT NULL,
      status TEXT NOT NULL DEFAULT 'placed',
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
    );
    CREATE TABLE IF NOT EXISTS subscribers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT NOT NULL UNIQUE,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
  `);
  ensureSqliteColumn(sqliteDb, "orders", "delivery_json", "TEXT");
  ensureSqliteColumn(sqliteDb, "orders", "payment_method", "TEXT");

  return sqliteDb;
};

const connectToDatabase = async () => {
  const mongoUri = String(process.env.MONGODB_URI || "").trim();
  const hasUsableMongoUri = Boolean(mongoUri) && !mongoUri.includes("<db_password>");

  if (hasUsableMongoUri) {
    try {
      await mongoose.connect(mongoUri, {
        dbName: process.env.MONGODB_DB_NAME || undefined,
        serverSelectionTimeoutMS: 4000,
        connectTimeoutMS: 4000,
      });
      activeMode = "mongodb";
      return { mode: activeMode, databaseName: mongoose.connection.name };
    } catch (error) {
      console.warn(
        `MongoDB unavailable (${error.message}); falling back to local SQLite at ${SQLITE_DB_PATH}.`
      );
    }
  } else {
    console.info(`MONGODB_URI not configured; using local SQLite at ${SQLITE_DB_PATH}.`);
  }

  initSqlite();
  activeMode = "sqlite";
  return { mode: activeMode, databaseName: "sqlite:store.db" };
};

const getDatabaseMode = () => activeMode;

const getDatabaseName = () =>
  activeMode === "mongodb" ? mongoose.connection.name : "sqlite:store.db";

const isValidUserId = (userId) => {
  const value = String(userId || "").trim();
  if (!value) return false;
  return activeMode === "mongodb"
    ? mongoose.Types.ObjectId.isValid(value)
    : /^\d+$/.test(value);
};

const mapMongoUser = (record) =>
  record
    ? {
        id: String(record._id),
        name: record.name,
        email: record.email,
        passwordHash: record.passwordHash,
        createdAt: record.createdAt,
      }
    : null;

const mapSqliteUser = (row) =>
  row
    ? {
        id: String(row.id),
        name: row.name,
        email: row.email,
        passwordHash: row.password_hash,
        createdAt: row.created_at,
      }
    : null;

const mapMongoOrder = (record) => ({
  id: String(record._id),
  userId: String(record.userId),
  items: record.items,
  total: Number(record.total),
  status: record.status,
  delivery: record.delivery || null,
  paymentMethod: record.paymentMethod || "",
  createdAt: record.createdAt,
});

const mapSqliteOrder = (row) => {
  let items = [];
  let delivery = null;
  try {
    items = JSON.parse(row.items_json || "[]");
  } catch {
    items = [];
  }
  try {
    delivery = row.delivery_json ? JSON.parse(row.delivery_json) : null;
  } catch {
    delivery = null;
  }

  return {
    id: String(row.id),
    userId: String(row.user_id),
    items,
    total: Number(row.total),
    status: row.status,
    delivery,
    paymentMethod: row.payment_method || "",
    createdAt: row.created_at,
  };
};

const findUserByEmail = async (email) => {
  if (activeMode === "mongodb") {
    return mapMongoUser(await User.findOne({ email }).lean());
  }
  const db = initSqlite();
  const row = db
    .prepare("SELECT id, name, email, password_hash, created_at FROM users WHERE email = ?")
    .get(email);
  return mapSqliteUser(row);
};

const findUserById = async (userId) => {
  if (!isValidUserId(userId)) {
    return null;
  }
  if (activeMode === "mongodb") {
    return mapMongoUser(await User.findById(userId).lean());
  }
  const db = initSqlite();
  const row = db
    .prepare("SELECT id, name, email, password_hash, created_at FROM users WHERE id = ?")
    .get(Number(userId));
  return mapSqliteUser(row);
};

const createUser = async ({ name, email, passwordHash }) => {
  if (activeMode === "mongodb") {
    const created = await User.create({ name, email, passwordHash });
    return mapMongoUser(created);
  }
  const db = initSqlite();
  const result = db
    .prepare("INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)")
    .run(name, email, passwordHash);
  return findUserById(String(result.lastInsertRowid));
};

const findOrdersByUserId = async (userId) => {
  if (!isValidUserId(userId)) {
    return [];
  }
  if (activeMode === "mongodb") {
    const orders = await Order.find({ userId }).sort({ createdAt: -1, _id: -1 }).lean();
    return orders.map(mapMongoOrder);
  }
  const db = initSqlite();
  const rows = db
    .prepare(
      "SELECT id, user_id, items_json, total, status, delivery_json, payment_method, created_at FROM orders WHERE user_id = ? ORDER BY id DESC"
    )
    .all(Number(userId));
  return rows.map(mapSqliteOrder);
};

const createOrder = async ({
  userId,
  items,
  total,
  status = "placed",
  delivery = null,
  paymentMethod = "",
}) => {
  if (activeMode === "mongodb") {
    const created = await Order.create({ userId, items, total, status, delivery, paymentMethod });
    return mapMongoOrder(created);
  }
  const db = initSqlite();
  const result = db
    .prepare(
      "INSERT INTO orders (user_id, items_json, total, status, delivery_json, payment_method) VALUES (?, ?, ?, ?, ?, ?)"
    )
    .run(
      Number(userId),
      JSON.stringify(items),
      total,
      status,
      delivery ? JSON.stringify(delivery) : null,
      paymentMethod
    );
  const row = db
    .prepare(
      "SELECT id, user_id, items_json, total, status, delivery_json, payment_method, created_at FROM orders WHERE id = ?"
    )
    .get(Number(result.lastInsertRowid));
  return mapSqliteOrder(row);
};

const subscribeEmail = async (email) => {
  if (activeMode === "mongodb") {
    const existing = await Subscriber.findOne({ email }).lean();
    if (existing) {
      return { alreadySubscribed: true };
    }
    await Subscriber.create({ email });
    return { alreadySubscribed: false };
  }

  const db = initSqlite();
  const existing = db.prepare("SELECT id FROM subscribers WHERE email = ?").get(email);
  if (existing) {
    return { alreadySubscribed: true };
  }
  db.prepare("INSERT INTO subscribers (email) VALUES (?)").run(email);
  return { alreadySubscribed: false };
};

module.exports = {
  connectToDatabase,
  getDatabaseMode,
  getDatabaseName,
  isValidUserId,
  findUserByEmail,
  findUserById,
  createUser,
  findOrdersByUserId,
  createOrder,
  subscribeEmail,
  mongoose,
  User,
  Order,
};
