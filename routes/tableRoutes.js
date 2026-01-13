const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const authorize = require("../middleware/role");
const {
  getAllTables,
  createTable,
  updateTable,
  deleteTable,
} = require("../controllers/tableController");

router.get("/", getAllTables);
router.post("/", auth, authorize("admin"), createTable);
router.put("/:id", auth, authorize("admin"), updateTable);
router.delete("/:id", auth, authorize("admin"), deleteTable);

module.exports = router;
