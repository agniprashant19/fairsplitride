const { getDb } = require('../config/db');

const ReportModel = {
  create({ reporterId, reportedUserId, bookingId = null, reason, details = '' }) {
    const db = getDb();
    const res = db
      .prepare(`
        INSERT INTO reports (reporter_id, reported_user_id, booking_id, reason, details, status)
        VALUES (?, ?, ?, ?, ?, 'open')
      `)
      .run(
        Number(reporterId),
        Number(reportedUserId),
        bookingId ? Number(bookingId) : null,
        reason.trim(),
        details.trim()
      );
    return db.prepare('SELECT * FROM reports WHERE id = ?').get(res.lastInsertRowid);
  },

  listAll() {
    const db = getDb();
    return db
      .prepare(`
        SELECT rp.*, u1.name AS reporter_name, u2.name AS reported_user_name, u2.role AS reported_user_role
        FROM reports rp
        JOIN users u1 ON rp.reporter_id = u1.id
        JOIN users u2 ON rp.reported_user_id = u2.id
        ORDER BY rp.created_at DESC
      `)
      .all();
  },

  updateStatus(reportId, status) {
    const db = getDb();
    db.prepare('UPDATE reports SET status = ? WHERE id = ?').run(status, Number(reportId));
    return db.prepare('SELECT * FROM reports WHERE id = ?').get(Number(reportId));
  },
};

module.exports = ReportModel;
