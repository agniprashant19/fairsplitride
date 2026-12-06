const express = require('express');
const BookingModel = require('../models/BookingModel');
const RideModel = require('../models/RideModel');
const { authenticate, authorizeRoles } = require('../middleware/auth');
const { formatBooking } = require('./bookingRoutes');

const router = express.Router();

router.get('/requests', authenticate, authorizeRoles('driver', 'admin'), (req, res) => {
  const rows =
    req.user.role === 'admin' ? BookingModel.listAll() : BookingModel.findForDriver(req.user.id);
  return res.json({
    bookings: rows.map((row) => formatBooking(row, req.user.id, req.user.role)),
  });
});

router.patch('/bookings/:id/status', authenticate, authorizeRoles('driver', 'admin'), (req, res) => {
  const { status } = req.body;
  const allowed = ['driver_accepted', 'arriving', 'in_progress', 'completed', 'rejected'];
  if (!allowed.includes(status)) {
    return res.status(400).json({ error: `Invalid driver status. Allowed: ${allowed.join(', ')}` });
  }

  const booking = BookingModel.findById(req.params.id);
  if (!booking) return res.status(404).json({ error: 'Booking not found.' });

  if (booking.driver_id && booking.driver_id !== req.user.id && req.user.role !== 'admin') {
    return res.status(403).json({ error: 'This booking is assigned to another driver.' });
  }

  const pctMap = {
    driver_accepted: 20,
    arriving: 45,
    in_progress: 75,
    completed: 100,
    rejected: 0,
  };

  const assignDriverId = req.user.role === 'driver' ? req.user.id : booking.driver_id;
  const updated = BookingModel.updateStatus(booking.id, status, pctMap[status], assignDriverId);

  if (status === 'completed') {
    RideModel.updateStatus(booking.primary_ride_id, 'completed');
    if (booking.matched_ride_id) RideModel.updateStatus(booking.matched_ride_id, 'completed');
  } else if (status === 'rejected') {
    RideModel.updateStatus(booking.primary_ride_id, 'searching');
    if (booking.matched_ride_id) RideModel.updateStatus(booking.matched_ride_id, 'searching');
  } else if (status === 'in_progress') {
    RideModel.updateStatus(booking.primary_ride_id, 'in_progress');
  } else {
    RideModel.updateStatus(booking.primary_ride_id, 'driver_assigned');
  }

  return res.json({
    message: `Booking status updated to ${status}.`,
    booking: formatBooking(updated, req.user.id, req.user.role),
  });
});

module.exports = router;
