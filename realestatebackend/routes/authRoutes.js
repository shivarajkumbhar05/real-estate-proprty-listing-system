const express = require('express');
const router = express.Router();
const {
  register,
  login,
  getMe,
  updateProfile,
  changePassword,
  logout,
} = require('../controllers/authController');
const { protect } = require('../middleware/auth');
const { uploadAvatar } = require('../middleware/upload');

// Public routes
router.post('/register', register);
router.post('/login', login);

// Protected routes (require login)
router.get('/me', protect, getMe);
router.put('/updateprofile', protect, uploadAvatar.single('avatar'), updateProfile);
router.put('/changepassword', protect, changePassword);
router.get('/logout', protect, logout);

module.exports = router;
