const express = require('express');
const router = express.Router();

router.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Doctors API is working',
    data: []
  });
});

module.exports = router;
