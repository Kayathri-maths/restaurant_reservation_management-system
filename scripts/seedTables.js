require("dotenv").config();
const mongoose = require("mongoose");
const Table = require("../models/Table");

const tables = [
  { tableNumber: 1, capacity: 2 },
  { tableNumber: 2, capacity: 2 },
  { tableNumber: 3, capacity: 4 },
  { tableNumber: 4, capacity: 4 },
  { tableNumber: 5, capacity: 4 },
  { tableNumber: 6, capacity: 6 },
  { tableNumber: 7, capacity: 6 },
  { tableNumber: 8, capacity: 8 },
  { tableNumber: 9, capacity: 8 },
  { tableNumber: 10, capacity: 10 },
];

const seedTables = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB connected");

    // Clear existing tables
    await Table.deleteMany();
    console.log("Existing tables cleared");

    // Insert new tables
    await Table.insertMany(tables);
    console.log("Tables seeded successfully");

    process.exit(0);
  } catch (error) {
    console.error("Error seeding tables:", error);
    process.exit(1);
  }
};

seedTables();
