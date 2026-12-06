const { getDb } = require('../config/db');
const UserModel = require('./UserModel');

const ReviewModel = {
  create({ bookingId, reviewerId, reviewedUserId, rating, feedback = '' }) {
    const db = getDb();
    const existing = db
      .prepare('SELECT id FROM reviews WHERE booking_id = ? AND reviewer_id = ? AND reviewed_user_id = ?')
      .get(Number(bookingId), Number(reviewerId), Number(reviewedUserId));

    if (existing) {
      db.prepare('UPDATE reviews SET rating = ?, feedback = ? WHERE id = ?').run(
        Number(rating),
        feedback.trim(),
        existing.id
      );
    } else {
      db.prepare(`
        INSERT INTO reviews (booking_id, reviewer_id, reviewed_user_id, rating, feedback)
        VALUES (?, ?, ?, ?, ?)
      `).run(Number(bookingId), Number(reviewerId), Number(reviewedUserId), Number(rating), feedback.trim());
    }

    UserModel.recalculateRating(reviewedUserId);
    return this.findByBooking(bookingId);
  },

  findByBooking(bookingId) {
    const db = getDb();
    return db
      .prepare(`
        SELECT rv.*, u1.name AS reviewer_name, u1.role AS reviewer_role,
               u2.name AS reviewed_user_name, u2.role AS reviewed_user_role
        FROM reviews rv
        JOIN users u1 ON rv.reviewer_id = u1.id
        JOIN users u2 ON rv.reviewed_user_id = u2.id
        WHERE rv.booking_id = ?
        ORDER BY rv.created_at DESC
      `)
      .all(Number(bookingId));
  },

  findByUser(userId) {
    const db = getDb();
    return db
      .prepare(`
        SELECT rv.*, u1.name AS reviewer_name, u1.role AS reviewer_role
        FROM reviews rv
        JOIN users u1 ON rv.reviewer_id = u1.id
        WHERE rv.reviewed_user_id = ?
        ORDER BY rv.created_at DESC
      `)
      .all(Number(userId));
  },

  listAll() {
    const db = getDb();
    return db
      .prepare(`
        SELECT rv.*, u1.name AS reviewer_name, u1.role AS reviewer_role,
               u2.name AS reviewed_user_name, u2.role AS reviewed_user_role
        FROM reviews rv
        JOIN users u1 ON rv.reviewer_id = u1.id
        JOIN users u2 ON rv.reviewed_user_id = u2.id
        ORDER BY rv.created_at DESC
      `)
      .all();
  },
};

module.exports = ReviewModel;
