const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const authorize = require("../middleware/role");
const { validateReservation } = require("../middleware/validate");
const {
  createReservation,
  getMyReservations,
  cancelReservation,
} = require("../controllers/reservationController");

router.post(
  "/",
  auth,
  authorize("user", "admin"),
  validateReservation,
  createReservation
);
router.get("/", auth, authorize("user", "admin"), getMyReservations);
router.delete("/:id", auth, authorize("user", "admin"), cancelReservation);

module.exports = router;
