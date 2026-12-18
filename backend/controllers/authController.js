const authService = require('../services/authService');

/**
 * POST /api/auth/register
 */
const register = async (req, res) => {
  const { name, email, password } = req.body;
  const result = await authService.registerUser({ name, email, password });

  res.status(201).json({
    success: true,
    message: 'Account created successfully',
    data: result,
  });
};

/**
 * POST /api/auth/login
 */
const login = async (req, res) => {
  const { email, password } = req.body;
  const result = await authService.loginUser({ email, password });

  res.status(200).json({
    success: true,
    message: 'Logged in successfully',
    data: result,
  });
};

/**
 * GET /api/auth/me
 */
const getMe = async (req, res) => {
  res.status(200).json({
    success: true,
    data: {
      user: authService.formatUserResponse(req.user),
    },
  });
};

/**
 * PUT /api/auth/me
 */
const updateMe = async (req, res) => {
  const { name, currentPassword, newPassword } = req.body;
  const updatedUser = await authService.updateUserProfile(req.user._id, {
    name,
    currentPassword,
    newPassword,
  });

  res.status(200).json({
    success: true,
    message: 'Profile updated successfully',
    data: {
      user: updatedUser,
    },
  });
};

module.exports = {
  register,
  login,
  getMe,
  updateMe,
};
