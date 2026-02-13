// ──────────────────────────────────────────────
// Seed Script – populates the database with
// sample admin, customer, and product data.
//
// Run:  npm run seed   (from /backend)
// ──────────────────────────────────────────────
require("dotenv").config({ path: require("path").join(__dirname, "..", ".env") });
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("../models/User");
const Product = require("../models/Product");
const ServiceablePincode = require("../models/ServiceablePincode");
const Warehouse = require("../models/Warehouse");

const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/econest";

// ── Sample Users ────────────────────────────────────────
const users = [
  {
    name: "Admin User",
    email: "admin@econest.com",
    password: "admin123",
    role: "admin",
  },
  {
    name: "Jane Customer",
    email: "jane@econest.com",
    password: "customer123",
    role: "customer",
  },
  {
    name: "John Doe",
    email: "john@econest.com",
    password: "customer123",
    role: "customer",
  },
];

// ── Sample Products (images use placeholder URLs) ───────
const sampleProducts = [
  {
    name: "Organic Cotton T-Shirt",
    unitsAvailable: 150,
    pricePerUnit: 29.99,
    image: "/uploads/seed-tshirt.svg",
  },
  {
    name: "Bamboo Water Bottle",
    unitsAvailable: 300,
    pricePerUnit: 18.5,
    image: "/uploads/seed-bottle.svg",
  },
  {
    name: "Recycled Paper Notebook",
    unitsAvailable: 500,
    pricePerUnit: 12.0,
    image: "/uploads/seed-notebook.svg",
  },
  {
    name: "Solar-Powered Charger",
    unitsAvailable: 75,
    pricePerUnit: 49.99,
    image: "/uploads/seed-charger.svg",
  },
  {
    name: "Eco-Friendly Tote Bag",
    unitsAvailable: 400,
    pricePerUnit: 15.0,
    image: "/uploads/seed-tote.svg",
  },
  {
    name: "Biodegradable Phone Case",
    unitsAvailable: 200,
    pricePerUnit: 22.0,
    image: "/uploads/seed-phonecase.svg",
  },
];

// ── Sample Serviceable Pincodes (near Pune) ────────────
const samplePincodes = [
  { pincode: "412201", city: "Loni Kalbhor", state: "Maharashtra", deliveryDays: 1, codAvailable: true, isActive: true },
  { pincode: "411001", city: "Pune", state: "Maharashtra", deliveryDays: 1, codAvailable: true, isActive: true },
  { pincode: "411014", city: "Hadapsar, Pune", state: "Maharashtra", deliveryDays: 1, codAvailable: true, isActive: true },
  { pincode: "411028", city: "Kothrud, Pune", state: "Maharashtra", deliveryDays: 1, codAvailable: true, isActive: true },
  { pincode: "411057", city: "Undri, Pune", state: "Maharashtra", deliveryDays: 1, codAvailable: true, isActive: true },
  { pincode: "412307", city: "Saswad", state: "Maharashtra", deliveryDays: 2, codAvailable: true, isActive: true },
  { pincode: "413102", city: "Jejuri", state: "Maharashtra", deliveryDays: 2, codAvailable: true, isActive: true },
  { pincode: "410401", city: "Lonavala", state: "Maharashtra", deliveryDays: 2, codAvailable: true, isActive: true },
  { pincode: "413801", city: "Baramati", state: "Maharashtra", deliveryDays: 3, codAvailable: true, isActive: true },
  { pincode: "415001", city: "Satara", state: "Maharashtra", deliveryDays: 3, codAvailable: false, isActive: true },
];

// ── EcoNest Main Warehouse ──────────────────────────────
const mainWarehouse = {
  name: "EcoNest Main Warehouse",
  pincode: "412201",
  city: "Loni Kalbhor, Pune",
  state: "Maharashtra",
  latitude: 18.5026,
  longitude: 73.9820,
  maxServiceRadius: 80,
  isActive: true,
};

// ── Seed function ───────────────────────────────────────
const seedDB = async () => {
  try {
    await mongoose.connect(MONGO_URI);
    console.log("Connected to MongoDB for seeding…");

    // Clear existing data
    await User.deleteMany({});
    await Product.deleteMany({});
    await ServiceablePincode.deleteMany({});
    await Warehouse.deleteMany({});
    console.log("Cleared existing users, products, pincodes & warehouses.");

    // Create users (password hashing is handled by pre-save hook)
    const createdUsers = await User.create(users);
    const adminUser = createdUsers.find((u) => u.role === "admin");
    console.log(`Created ${createdUsers.length} users.`);

    // Attach admin id to each product
    const productsWithAdmin = sampleProducts.map((p) => ({
      ...p,
      createdBy: adminUser._id,
    }));
    const createdProducts = await Product.create(productsWithAdmin);
    console.log(`Created ${createdProducts.length} products.`);

    // Seed serviceable pincodes
    const createdPincodes = await ServiceablePincode.create(samplePincodes);
    console.log(`Created ${createdPincodes.length} serviceable pincodes.`);

    // Seed warehouse
    const createdWarehouse = await Warehouse.create(mainWarehouse);
    console.log(`Created warehouse: ${createdWarehouse.name}`);

    // Generate placeholder images so the app can display something
    await generatePlaceholderImages();

    console.log("\n✅  Seed complete!");
    console.log("──────────────────────────────────");
    console.log("Admin  → admin@econest.com / admin123");
    console.log("Customer → jane@econest.com  / customer123");
    console.log("──────────────────────────────────\n");

    process.exit(0);
  } catch (error) {
    console.error("Seed error:", error);
    process.exit(1);
  }
};

// ── Generate simple placeholder images (SVG → saved as .jpg name) ──
const fs = require("fs");
const path = require("path");

async function generatePlaceholderImages() {
  const uploadsDir = path.join(__dirname, "..", "uploads");
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }

  const colors = ["#4CAF50", "#2196F3", "#FF9800", "#9C27B0", "#00BCD4", "#E91E63"];
  const names = [
    "seed-tshirt",
    "seed-bottle",
    "seed-notebook",
    "seed-charger",
    "seed-tote",
    "seed-phonecase",
  ];

  names.forEach((name, i) => {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400">
      <rect width="400" height="400" fill="${colors[i]}"/>
      <text x="200" y="190" font-family="Arial" font-size="24" fill="white" text-anchor="middle" font-weight="bold">EcoNest</text>
      <text x="200" y="225" font-family="Arial" font-size="16" fill="rgba(255,255,255,0.85)" text-anchor="middle">${sampleProducts[i].name}</text>
    </svg>`;
    fs.writeFileSync(path.join(uploadsDir, `${name}.svg`), svg);
  });

  console.log("Generated placeholder product images.");
}

seedDB();
