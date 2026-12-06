const express = require('express');
const ReportModel = require('../models/ReportModel');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.post('/report', authenticate, (req, res) => {
  try {
    const { reportedUserId, bookingId = null, reason, details = '' } = req.body;
    if (!reportedUserId || !reason || !String(reason).trim()) {
      return res.status(400).json({ error: 'Reported user ID and reason are required.' });
    }
    if (Number(reportedUserId) === req.user.id) {
      return res.status(400).json({ error: 'You cannot report your own account.' });
    }

    const report = ReportModel.create({
      reporterId: req.user.id,
      reportedUserId,
      bookingId,
      reason,
      details,
    });

    return res.status(201).json({
      message: 'Safety report submitted to FairSplit Trust & Safety desk.',
      report,
    });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to submit safety report.' });
  }
});

router.get('/emergency-info', authenticate, (req, res) => {
  return res.json({
    nationalEmergencyHelplines: [
      { label: 'National Emergency Number', number: '112' },
      { label: 'Women Helpline (India)', number: '1091' },
      { label: 'Police Control Room', number: '100' },
    ],
    personalEmergencyContact: {
      name: req.user.emergency_contact_name || 'Not configured yet',
      phone: req.user.emergency_contact_phone || 'Add in Profile Settings',
    },
  });
});

module.exports = router;
