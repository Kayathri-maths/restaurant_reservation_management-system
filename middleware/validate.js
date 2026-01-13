const validateReservation = (req, res, next) => {
  const { date, timeSlot, guests } = req.body;

  const errors = [];

  // Validate date
  if (!date) {
    errors.push("Date is required");
  } else {
    const reservationDate = new Date(date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (isNaN(reservationDate.getTime())) {
      errors.push("Invalid date format");
    } else if (reservationDate < today) {
      errors.push("Cannot book for past dates");
    }
  }

  // Validate time slot
  const validTimeSlots = [
    "09:00",
    "10:00",
    "11:00",
    "12:00",
    "13:00",
    "14:00",
    "15:00",
    "16:00",
    "17:00",
    "18:00",
    "19:00",
    "20:00",
    "21:00",
    "22:00",
  ];

  if (!timeSlot) {
    errors.push("Time slot is required");
  } else if (!validTimeSlots.includes(timeSlot)) {
    errors.push("Invalid time slot");
  }

  // Validate guests
  if (!guests) {
    errors.push("Number of guests is required");
  } else {
    const guestCount = parseInt(guests);
    if (isNaN(guestCount) || guestCount < 1 || guestCount > 20) {
      errors.push("Number of guests must be between 1 and 20");
    }
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: errors.join(", "),
    });
  }

  next();
};

const validateLogin = (req, res, next) => {
  const { email, password } = req.body;
  const errors = [];

  if (!email) {
    errors.push("Email is required");
  } else if (!/^\S+@\S+\.\S+$/.test(email)) {
    errors.push("Invalid email format");
  }

  if (!password) {
    errors.push("Password is required");
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: errors.join(", "),
    });
  }

  next();
};

const validateRegister = (req, res, next) => {
  const { name, email, password, role } = req.body;
  const errors = [];

  if (!name || name.trim().length < 2) {
    errors.push("Name must be at least 2 characters");
  }

  if (!email) {
    errors.push("Email is required");
  } else if (!/^\S+@\S+\.\S+$/.test(email)) {
    errors.push("Invalid email format");
  }

  if (!password || password.length < 6) {
    errors.push("Password must be at least 6 characters");
  }

  if (role && !["user", "admin"].includes(role)) {
    errors.push("Invalid role");
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: errors.join(", "),
    });
  }

  next();
};

module.exports = {
  validateReservation,
  validateLogin,
  validateRegister,
};
