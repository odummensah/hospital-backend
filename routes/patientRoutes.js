const express = require('express');
const router = express.Router();

// Temporary route for testing
router.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Patients API is working',
    data: []
  });
});

module.exports = router;
