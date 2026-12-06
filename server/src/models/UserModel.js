const { getDb } = require('../config/db');

function sanitizeUser(user, { includePrivate = false, maskPhone = false } = {}) {
  if (!user) return null;
  const safe = {
    id: user.id,
    name: user.name,
    gender: user.gender,
    role: user.role,
    ratingAvg: Number((user.rating_avg ?? 5).toFixed(2)),
    ratingCount: user.rating_count ?? 0,
    verificationStatus: user.verification_status,
    vehicleInfo: user.vehicle_info || '',
    isDemo: Boolean(user.is_demo),
    createdAt: user.created_at,
  };

  if (includePrivate) {
    safe.email = user.email;
    safe.phone = user.phone;
    safe.emergencyContactName = user.emergency_contact_name || '';
    safe.emergencyContactPhone = user.emergency_contact_phone || '';
    safe.hidePhoneFromCopassenger = Boolean(user.hide_phone_from_copassenger);
  } else if (!maskPhone && !user.hide_phone_from_copassenger) {
    safe.phone = user.phone;
  } else {
    safe.phone = 'Protected by Privacy Settings';
  }

  return safe;
}

const UserModel = {
  findByEmail(email) {
    const db = getDb();
    return db.prepare('SELECT * FROM users WHERE lower(email) = lower(?)').get(email.trim());
  },

  findById(id) {
    const db = getDb();
    return db.prepare('SELECT * FROM users WHERE id = ?').get(Number(id));
  },

  create({ name, email, passwordHash, phone, gender, role, vehicleInfo = '', emergencyContactName = '', emergencyContactPhone = '' }) {
    const db = getDb();
    const stmt = db.prepare(`
      INSERT INTO users (
        name, email, password_hash, phone, gender, role,
        verification_status, emergency_contact_name, emergency_contact_phone,
        hide_phone_from_copassenger, vehicle_info, is_demo
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, 0)
    `);
    const verificationStatus = role === 'driver' ? 'pending' : 'verified';
    const res = stmt.run(
      name.trim(),
      email.trim().toLowerCase(),
      passwordHash,
      phone.trim(),
      gender,
      role,
      verificationStatus,
      emergencyContactName.trim(),
      emergencyContactPhone.trim(),
      vehicleInfo.trim()
    );
    return this.findById(res.lastInsertRowid);
  },

  updateProfile(id, { name, phone, emergencyContactName, emergencyContactPhone, hidePhoneFromCopassenger, vehicleInfo }) {
    const db = getDb();
    const current = this.findById(id);
    if (!current) return null;

    db.prepare(`
      UPDATE users
      SET name = ?, phone = ?, emergency_contact_name = ?, emergency_contact_phone = ?,
          hide_phone_from_copassenger = ?, vehicle_info = ?
      WHERE id = ?
    `).run(
      name !== undefined ? name.trim() : current.name,
      phone !== undefined ? phone.trim() : current.phone,
      emergencyContactName !== undefined ? emergencyContactName.trim() : current.emergency_contact_name,
      emergencyContactPhone !== undefined ? emergencyContactPhone.trim() : current.emergency_contact_phone,
      hidePhoneFromCopassenger !== undefined ? (hidePhoneFromCopassenger ? 1 : 0) : current.hide_phone_from_copassenger,
      vehicleInfo !== undefined ? vehicleInfo.trim() : current.vehicle_info,
      Number(id)
    );
    return this.findById(id);
  },

  recalculateRating(userId) {
    const db = getDb();
    const stats = db
      .prepare('SELECT AVG(rating) AS avgRating, COUNT(*) AS cnt FROM reviews WHERE reviewed_user_id = ?')
      .get(Number(userId));
    const avg = stats.cnt > 0 ? Math.round(stats.avgRating * 100) / 100 : 5.0;
    db.prepare('UPDATE users SET rating_avg = ?, rating_count = ? WHERE id = ?').run(avg, stats.cnt, Number(userId));
    return this.findById(userId);
  },

  findAvailableDriver() {
    const db = getDb();
    return (
      db.prepare("SELECT * FROM users WHERE role = 'driver' AND verification_status = 'verified' ORDER BY id ASC LIMIT 1").get() ||
      db.prepare("SELECT * FROM users WHERE role = 'driver' ORDER BY id ASC LIMIT 1").get()
    );
  },

  listAll() {
    const db = getDb();
    return db.prepare('SELECT * FROM users ORDER BY created_at DESC, id DESC').all();
  },

  updateVerification(userId, status) {
    const db = getDb();
    db.prepare('UPDATE users SET verification_status = ? WHERE id = ?').run(status, Number(userId));
    return this.findById(userId);
  },

  sanitizeUser,
};

module.exports = UserModel;
