const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const authorize = require("../middleware/role");
const {
  getAllReservations,
  getReservationsByDate,
  cancelReservation,
  updateReservation,
  getDashboardStats,
} = require("../controllers/adminController");

router.get("/reservations", auth, authorize("admin"), getAllReservations);
router.get(
  "/reservations/date/:date",
  auth,
  authorize("admin"),
  getReservationsByDate
);
router.get("/stats", auth, authorize("admin"), getDashboardStats);
router.delete("/reservations/:id", auth, authorize("admin"), cancelReservation);
router.put("/reservations/:id", auth, authorize("admin"), updateReservation);

module.exports = router;
