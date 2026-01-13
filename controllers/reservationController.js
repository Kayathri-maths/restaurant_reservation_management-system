const Reservation = require("../models/Reservation");
const Table = require("../models/Table");

// Create reservation
exports.createReservation = async (req, res, next) => {
  try {
    const { date, timeSlot, guests } = req.body;
    const userId = req.user.id;

    // Convert date string to Date object
    const reservationDate = new Date(date);
    reservationDate.setHours(0, 0, 0, 0);

    // Find available tables with sufficient capacity
    const suitableTables = await Table.find({
      capacity: { $gte: parseInt(guests) },
      isAvailable: true,
    }).sort({ capacity: 1 }); // Sort by capacity (smallest first)

    if (suitableTables.length === 0) {
      return res.status(400).json({
        success: false,
        message: `No tables available for ${guests} guests`,
      });
    }

    // Check each suitable table for availability
    for (let table of suitableTables) {
      const existingReservation = await Reservation.findOne({
        table: table._id,
        date: reservationDate,
        timeSlot,
        status: "confirmed",
      });

      // If no conflict, create reservation
      if (!existingReservation) {
        const reservation = await Reservation.create({
          user: userId,
          table: table._id,
          date: reservationDate,
          timeSlot,
          guests: parseInt(guests),
          status: "confirmed",
        });

        const populatedReservation = await Reservation.findById(reservation._id)
          .populate("user", "name email")
          .populate("table", "tableNumber capacity");

        return res.status(201).json({
          success: true,
          message: "Reservation created successfully",
          data: populatedReservation,
        });
      }
    }

    // No available table found
    res.status(400).json({
      success: false,
      message: `No tables available for ${timeSlot} on ${date}`,
    });
  } catch (error) {
    next(error);
  }
};

// Get user's reservations
exports.getMyReservations = async (req, res, next) => {
  try {
    const userId = req.user.id;

    const reservations = await Reservation.find({
      user: userId,
      status: { $ne: "cancelled" },
    })
      .populate("table", "tableNumber capacity")
      .sort({ date: 1, timeSlot: 1 });

    res.json({
      success: true,
      count: reservations.length,
      data: reservations,
    });
  } catch (error) {
    next(error);
  }
};

// Cancel reservation (user can only cancel their own)
exports.cancelReservation = async (req, res, next) => {
  try {
    const reservationId = req.params.id;
    const userId = req.user.id;

    const reservation = await Reservation.findById(reservationId);

    if (!reservation) {
      return res.status(404).json({
        success: false,
        message: "Reservation not found",
      });
    }
    // Check if user owns this reservation
    if (reservation.user.toString() !== userId.toString()) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to cancel this reservation",
      });
    }

    // Check if reservation is already cancelled
    if (reservation.status === "cancelled") {
      return res.status(400).json({
        success: false,
        message: "Reservation is already cancelled",
      });
    }

    // Update status to cancelled
    reservation.status = "cancelled";
    await reservation.save();

    res.json({
      success: true,
      message: "Reservation cancelled successfully",
    });
  } catch (error) {
    next(error);
  }
};
