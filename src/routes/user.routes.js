const express = require('express');
const router = express.Router();

// Routes utilisateur
router.get('/profile', (req, res) => {
  res.status(501).json({ message: 'Get user profile - À implémenter' });
});

router.put('/profile', (req, res) => {
  res.status(501).json({ message: 'Update user profile - À implémenter' });
});

router.get('/addresses', (req, res) => {
  res.status(501).json({ message: 'Get user addresses - À implémenter' });
});

router.post('/addresses', (req, res) => {
  res.status(501).json({ message: 'Add address - À implémenter' });
});

router.put('/addresses/:id', (req, res) => {
  res.status(501).json({ message: 'Update address - À implémenter' });
});

router.delete('/addresses/:id', (req, res) => {
  res.status(501).json({ message: 'Delete address - À implémenter' });
});

module.exports = router;

