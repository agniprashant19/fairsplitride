const express = require('express');
const BookingModel = require('../models/BookingModel');
const ReviewModel = require('../models/ReviewModel');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.post('/', authenticate, (req, res) => {
  try {
    const { bookingId, reviewedUserId, rating, feedback = '' } = req.body;
    const numRating = Number(rating);

    if (!bookingId || !reviewedUserId || Number.isNaN(numRating) || numRating < 1 || numRating > 5) {
      return res.status(400).json({ error: 'bookingId, reviewedUserId, and rating (1-5) are required.' });
    }

    const booking = BookingModel.findById(bookingId);
    if (!booking) return res.status(404).json({ error: 'Booking not found.' });

    if (booking.booking_status !== 'completed') {
      return res.status(400).json({ error: 'Ratings can only be submitted after the ride is completed.' });
    }

    const participants = [booking.passenger_id, booking.matched_passenger_id, booking.driver_id].filter(Boolean);
    if (!participants.includes(req.user.id)) {
      return res.status(403).json({ error: 'You were not a participant in this ride.' });
    }
    if (!participants.includes(Number(reviewedUserId)) || Number(reviewedUserId) === req.user.id) {
      return res.status(400).json({ error: 'Invalid target user for this ride rating.' });
    }

    const reviews = ReviewModel.create({
      bookingId,
      reviewerId: req.user.id,
      reviewedUserId,
      rating: Math.round(numRating),
      feedback,
    });

    return res.status(201).json({
      message: 'Rating and feedback saved.',
      reviews,
    });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to submit review.' });
  }
});

router.get('/booking/:bookingId', authenticate, (req, res) => {
  const reviews = ReviewModel.findByBooking(req.params.bookingId);
  return res.json({ reviews });
});

router.get('/user/:userId', authenticate, (req, res) => {
  const reviews = ReviewModel.findByUser(req.params.userId);
  return res.json({ reviews });
});

module.exports = router;
