const express = require('express');
const UserModel = require('../models/UserModel');
const BookingModel = require('../models/BookingModel');
const ReviewModel = require('../models/ReviewModel');
const ReportModel = require('../models/ReportModel');
const { authenticate, authorizeRoles } = require('../middleware/auth');
const { formatBooking } = require('./bookingRoutes');

const router = express.Router();

router.use(authenticate, authorizeRoles('admin'));

router.get('/overview', (req, res) => {
  const allUsers = UserModel.listAll().map((u) => UserModel.sanitizeUser(u, { includePrivate: true }));
  const passengers = allUsers.filter((u) => u.role === 'passenger');
  const drivers = allUsers.filter((u) => u.role === 'driver');
  const bookings = BookingModel.listAll().map((b) => formatBooking(b, req.user.id, 'admin'));
  const reviews = ReviewModel.listAll();
  const reports = ReportModel.listAll();

  const sharedRidesCount = bookings.filter((b) => b.rideMode === 'shared').length;
  const individualRidesCount = bookings.filter((b) => b.rideMode === 'individual').length;
  const completedBookingsCount = bookings.filter((b) => b.bookingStatus === 'completed').length;
  const totalPassengerSavings = bookings.reduce((sum, b) => sum + Number(b.fareBreakdown.savingsAmount || 0), 0);

  return res.json({
    stats: {
      totalUsers: allUsers.length,
      totalPassengers: passengers.length,
      totalDrivers: drivers.length,
      totalBookings: bookings.length,
      sharedRidesCount,
      individualRidesCount,
      completedBookingsCount,
      totalReviews: reviews.length,
      openReportsCount: reports.filter((r) => r.status === 'open').length,
      totalPassengerSavings: Math.round(totalPassengerSavings * 100) / 100,
    },
    users: allUsers,
    drivers,
    bookings,
    reviews,
    reports,
  });
});

router.patch('/users/:id/verify', (req, res) => {
  const { verificationStatus } = req.body;
  if (!['verified', 'pending', 'unverified'].includes(verificationStatus)) {
    return res.status(400).json({ error: 'Invalid verification status.' });
  }
  const updated = UserModel.updateVerification(req.params.id, verificationStatus);
  if (!updated) return res.status(404).json({ error: 'User not found.' });
  return res.json({
    message: 'Verification status updated.',
    user: UserModel.sanitizeUser(updated, { includePrivate: true }),
  });
});

router.patch('/reports/:id/status', (req, res) => {
  const { status } = req.body;
  if (!['open', 'reviewed', 'resolved'].includes(status)) {
    return res.status(400).json({ error: 'Invalid report status.' });
  }
  const updated = ReportModel.updateStatus(req.params.id, status);
  if (!updated) return res.status(404).json({ error: 'Report not found.' });
  return res.json({ message: 'Report status updated.', report: updated });
});

module.exports = router;
