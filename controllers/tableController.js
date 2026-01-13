const Table = require("../models/Table");

// Get all tables
exports.getAllTables = async (req, res, next) => {
  try {
    const tables = await Table.find().sort({ tableNumber: 1 });

    res.json({
      success: true,
      count: tables.length,
      data: tables,
    });
  } catch (error) {
    next(error);
  }
};

// Create table (admin only)
exports.createTable = async (req, res, next) => {
  try {
    const { tableNumber, capacity } = req.body;

    const existingTable = await Table.findOne({ tableNumber });
    if (existingTable) {
      return res.status(400).json({
        success: false,
        message: "Table number already exists",
      });
    }

    const table = await Table.create({ tableNumber, capacity });

    res.status(201).json({
      success: true,
      message: "Table created successfully",
      data: table,
    });
  } catch (error) {
    next(error);
  }
};

// Update table (admin only)
exports.updateTable = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { capacity, isAvailable } = req.body;

    const table = await Table.findById(id);

    if (!table) {
      return res.status(404).json({
        success: false,
        message: "Table not found",
      });
    }

    if (capacity) table.capacity = capacity;
    if (typeof isAvailable === "boolean") table.isAvailable = isAvailable;

    await table.save();

    res.json({
      success: true,
      message: "Table updated successfully",
      data: table,
    });
  } catch (error) {
    next(error);
  }
};

// Delete table (admin only)
exports.deleteTable = async (req, res, next) => {
  try {
    const { id } = req.params;

    const table = await Table.findById(id);

    if (!table) {
      return res.status(404).json({
        success: false,
        message: "Table not found",
      });
    }

    await table.deleteOne();

    res.json({
      success: true,
      message: "Table deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};
