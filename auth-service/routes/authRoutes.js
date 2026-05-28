const express = require('express');
const {
  register,
  login,
  getMe,
  updateDetails,
  validateToken
} = require('../controllers/authController');

const router = express.Router();

const { protect } = require('../middleware/authMiddleware');

router.post('/register', register);
router.post('/login', login);
router.get('/validate', validateToken);
router.get('/profile', protect, getMe);
router.put('/profile', protect, updateDetails);

module.exports = router;
