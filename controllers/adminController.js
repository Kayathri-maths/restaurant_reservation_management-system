const Reservation = require("../models/Reservation");
const Table = require("../models/Table");

// Get all reservations
exports.getAllReservations = async (req, res, next) => {
  try {
    const { date, status } = req.query;

    let query = {};

    // Filter by date if provided
    if (date) {
      const filterDate = new Date(date);
      filterDate.setHours(0, 0, 0, 0);
      query.date = filterDate;
    }

    // Filter by status if provided
    if (status) {
      query.status = status;
    }

    const reservations = await Reservation.find(query)
      .populate("user", "name email")
      .populate("table", "tableNumber capacity")
      .sort({ date: -1, timeSlot: 1 });

    res.json({
      success: true,
      count: reservations.length,
      data: reservations,
    });
  } catch (error) {
    next(error);
  }
};

// Get reservations by date
exports.getReservationsByDate = async (req, res, next) => {
  try {
    const { date } = req.params;

    const filterDate = new Date(date);
    filterDate.setHours(0, 0, 0, 0);

    const reservations = await Reservation.find({
      date: filterDate,
      status: "confirmed",
    })
      .populate("user", "name email")
      .populate("table", "tableNumber capacity")
      .sort({ timeSlot: 1 });

    res.json({
      success: true,
      count: reservations.length,
      data: reservations,
    });
  } catch (error) {
    next(error);
  }
};

// Cancel any reservation (admin privilege)
exports.cancelReservation = async (req, res, next) => {
  try {
    const reservationId = req.params.id;

    const reservation = await Reservation.findById(reservationId);

    if (!reservation) {
      return res.status(404).json({
        success: false,
        message: "Reservation not found",
      });
    }

    if (reservation.status === "cancelled") {
      return res.status(400).json({
        success: false,
        message: "Reservation is already cancelled",
      });
    }

    reservation.status = "cancelled";
    await reservation.save();

    res.json({
      success: true,
      message: "Reservation cancelled successfully by admin",
    });
  } catch (error) {
    next(error);
  }
};

// Update reservation (admin privilege)
exports.updateReservation = async (req, res, next) => {
  try {
    const reservationId = req.params.id;
    const { date, timeSlot, guests, tableId } = req.body;

    const reservation = await Reservation.findById(reservationId);

    if (!reservation) {
      return res.status(404).json({
        success: false,
        message: "Reservation not found",
      });
    }

    // If changing date, timeSlot, or table, check for conflicts
    if (date || timeSlot || tableId) {
      const checkDate = date ? new Date(date) : reservation.date;
      checkDate.setHours(0, 0, 0, 0);
      const checkTimeSlot = timeSlot || reservation.timeSlot;
      const checkTableId = tableId || reservation.table;

      const conflict = await Reservation.findOne({
        _id: { $ne: reservationId },
        table: checkTableId,
        date: checkDate,
        timeSlot: checkTimeSlot,
        status: "confirmed",
      });

      if (conflict) {
        return res.status(400).json({
          success: false,
          message: "Time slot conflict with another reservation",
        });
      }
    }

    // Update fields
    if (date) {
      const newDate = new Date(date);
      newDate.setHours(0, 0, 0, 0);
      reservation.date = newDate;
    }
    if (timeSlot) reservation.timeSlot = timeSlot;
    if (guests) reservation.guests = parseInt(guests);
    if (tableId) reservation.table = tableId;

    await reservation.save();

    const updatedReservation = await Reservation.findById(reservationId)
      .populate("user", "name email")
      .populate("table", "tableNumber capacity");

    res.json({
      success: true,
      message: "Reservation updated successfully",
      data: updatedReservation,
    });
  } catch (error) {
    next(error);
  }
};

// Get dashboard statistics
exports.getDashboardStats = async (req, res, next) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [totalReservations, todayReservations, confirmedReservations] =
      await Promise.all([
        Reservation.countDocuments(),
        Reservation.countDocuments({ date: today, status: "confirmed" }),
        Reservation.countDocuments({ status: "confirmed" }),
      ]);

    const totalTables = await Table.countDocuments();

    res.json({
      success: true,
      data: {
        totalReservations,
        todayReservations,
        confirmedReservations,
        totalTables,
      },
    });
  } catch (error) {
    next(error);
  }
};
