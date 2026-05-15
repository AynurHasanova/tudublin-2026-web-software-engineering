const fs = require("fs");
const path = require("path");

const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");

loadEnvFile(".env.local");
loadEnvFile(".env");

const mongoUri = process.env.MONGO_URI;

if (!mongoUri) {
  console.error("MONGO_URI is not set. Copy .env.example to .env or export MONGO_URI first.");
  process.exit(1);
}

const customerPassword = "customer123";
const managerPassword = "manager123";
const shouldReset = process.argv.includes("--reset");

const seededUsers = [
  {
    email: "manager@quickbites.com",
    name: "Maya Brennan",
    password: managerPassword,
    role: "manager",
  },
  {
    email: "customer@quickbites.com",
    name: "Barbara Clark",
    password: customerPassword,
    role: "customer",
  },
  {
    email: "nara@quickbites.com",
    name: "Nara Dwyer",
    password: customerPassword,
    role: "customer",
  },
  {
    email: "mike@quickbites.com",
    name: "Mike Steph",
    password: customerPassword,
    role: "customer",
  },
];

const seededProducts = [
  {
    available: true,
    description: "Triple-layer sandwich with roast chicken, bacon, lettuce, and tomato.",
    imageUrl: "/images/products/club-sandwich.png",
    name: "Club Sandwich",
    price: 6.3,
  },
  {
    available: true,
    description: "Classic cheese sandwich with mature cheddar, red onion, and rocket.",
    imageUrl: "/images/products/cheese-sandwich.png",
    name: "Cheese Sandwich",
    price: 5.5,
  },
  {
    available: true,
    description: "Tuna mayo on artisan bread with cucumber ribbons and fresh herbs.",
    imageUrl: "/images/products/tuna-sandwich.png",
    name: "Tuna Sandwich",
    price: 8.9,
  },
  {
    available: true,
    description: "Chicken Caesar wrap with parmesan, baby gem, and creamy dressing.",
    imageUrl: "/images/products/chicken-caesar-wrap.png",
    name: "Chicken Caesar Wrap",
    price: 9.6,
  },
  {
    available: true,
    description: "House special with roast chicken, cheddar, relish, leaves, and toasted sourdough.",
    imageUrl: "/images/products/quickbites-signature-sandwich.png",
    name: "QuickBites Signature Sandwich",
    price: 10.2,
  },
];

const seededOrders = [
  {
    customerEmail: "customer@quickbites.com",
    items: [
      { name: "Cheese Sandwich", quantity: 2 },
      { name: "Club Sandwich", quantity: 1 },
    ],
    status: "placed",
  },
  {
    customerEmail: "nara@quickbites.com",
    items: [{ name: "Chicken Caesar Wrap", quantity: 1 }],
    status: "preparing",
  },
  {
    customerEmail: "mike@quickbites.com",
    items: [{ name: "Club Sandwich", quantity: 3 }],
    status: "delivered",
  },
];

const UserSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: { type: String, enum: ["customer", "manager"], default: "customer" },
  },
  { timestamps: true }
);

const ProductSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    description: { type: String },
    price: { type: Number, required: true, min: 0 },
    imageUrl: { type: String },
    available: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const OrderItemSchema = new mongoose.Schema(
  {
    productId: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
    name: { type: String, required: true },
    quantity: { type: Number, required: true, min: 1 },
    priceAtPurchase: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const OrderSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    items: { type: [OrderItemSchema], required: true },
    total: { type: Number, required: true, min: 0 },
    status: {
      type: String,
      enum: ["placed", "preparing", "delivered", "cancelled"],
      default: "placed",
    },
  },
  { timestamps: true }
);

const User = mongoose.models.SeedUser || mongoose.model("SeedUser", UserSchema, "users");
const Product = mongoose.models.SeedProduct || mongoose.model("SeedProduct", ProductSchema, "products");
const Order = mongoose.models.SeedOrder || mongoose.model("SeedOrder", OrderSchema, "orders");

async function main() {
  await mongoose.connect(mongoUri, { bufferCommands: false });

  if (shouldReset) {
    // Full reset mode clears all demo collections before recreating the dataset from scratch.
    console.log("Reset mode enabled. Clearing users, products, and orders collections first.");
    await Order.deleteMany({});
    await Product.deleteMany({});
    await User.deleteMany({});
  }

  const users = [];

  for (const seedUser of seededUsers) {
    const hashedPassword = await bcrypt.hash(seedUser.password, 12);

    const user = await User.findOneAndUpdate(
      { email: seedUser.email },
      {
        email: seedUser.email,
        name: seedUser.name,
        password: hashedPassword,
        role: seedUser.role,
      },
      {
        returnDocument: "after",
        setDefaultsOnInsert: true,
        upsert: true,
      }
    );

    users.push(user);
  }

  const products = [];

  for (const seedProduct of seededProducts) {
    const product = await Product.findOneAndUpdate(
      { name: seedProduct.name },
      seedProduct,
      {
        returnDocument: "after",
        setDefaultsOnInsert: true,
        upsert: true,
      }
    );

    products.push(product);
  }

  if (!shouldReset) {
    // Safe refresh keeps non-demo data but replaces seeded customer orders with a fresh sample set.
    const customerIds = users.filter((user) => user.role === "customer").map((user) => user._id);
    await Order.deleteMany({ userId: { $in: customerIds } });
  }

  const userByEmail = new Map(users.map((user) => [user.email, user]));
  const productByName = new Map(products.map((product) => [product.name, product]));

  for (const seededOrder of seededOrders) {
    const user = userByEmail.get(seededOrder.customerEmail);
    const items = seededOrder.items.map((item) => {
      const product = productByName.get(item.name);

      if (!product) {
        throw new Error(`Seed product not found: ${item.name}`);
      }

      return {
        name: product.name,
        priceAtPurchase: product.price,
        productId: product._id,
        quantity: item.quantity,
      };
    });

    const total = Number(
      items.reduce((sum, item) => sum + item.quantity * item.priceAtPurchase, 0).toFixed(2)
    );

    await Order.create({
      items,
      status: seededOrder.status,
      total,
      userId: user._id,
    });
  }

  console.log("QuickBites seed complete.");
  console.log(`Mode: ${shouldReset ? "full reset" : "safe refresh"}`);
  console.log("");
  console.log("Manager login:");
  console.log(`  email: manager@quickbites.com`);
  console.log(`  password: ${managerPassword}`);
  console.log("");
  console.log("Customer logins:");
  console.log(`  email: customer@quickbites.com`);
  console.log(`  email: nara@quickbites.com`);
  console.log(`  email: mike@quickbites.com`);
  console.log(`  password: ${customerPassword}`);
  console.log("");
  console.log("Product image paths:");
  for (const product of seededProducts) {
    console.log(`  ${product.name}: ${product.imageUrl}`);
  }
}

function loadEnvFile(fileName) {
  const fullPath = path.join(process.cwd(), fileName);

  if (!fs.existsSync(fullPath)) {
    return;
  }

  const lines = fs.readFileSync(fullPath, "utf8").split(/\r?\n/);

  for (const line of lines) {
    const trimmed = line.trim();

    if (!trimmed || trimmed.startsWith("#")) {
      continue;
    }

    const separatorIndex = trimmed.indexOf("=");

    if (separatorIndex === -1) {
      continue;
    }

    const key = trimmed.slice(0, separatorIndex).trim();
    const value = trimmed.slice(separatorIndex + 1).trim();

    if (!process.env[key]) {
      process.env[key] = value;
    }
  }
}

main()
  .catch((error) => {
    console.error("Seed failed.");
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
