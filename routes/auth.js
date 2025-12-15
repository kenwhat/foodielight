const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// Register
router.post('/register', async (req, res) => {
  try {
    const { firstName, middleInitial, surname, email, password, confirmPassword, phone, dob, address, city, zip } = req.body;

    // Validation
    if (!firstName || !surname || !email || !password || !confirmPassword) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({ error: 'Passwords do not match' });
    }

    // Normalize email to avoid case-sensitivity duplicates
    const normalizedEmail = (email || '').toString().trim().toLowerCase();

    // Check if user already exists
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(400).json({ error: 'Email already registered' });
    }

    // Create new user
    const user = new User({
      firstName,
      middleInitial: middleInitial || '',
      surname,
      fullName: `${firstName} ${middleInitial ? middleInitial + ' ' : ''}${surname}`.trim(),
      email: normalizedEmail,
      password,
      phone: phone || '',
      dob: dob ? new Date(dob) : null,
      address: address || '',
      city: city || '',
      zip: zip || '',
      verified: true
    });

    await user.save();

    res.status(201).json({
      message: 'Registration successful',
      user: user.toJSON()
    });
  } catch (error) {
    console.error('Registration error:', error);
    // Handle duplicate key error from MongoDB (email unique index)
    if (error && (error.code === 11000 || (error.name === 'MongoServerError' && error.code === 11000))) {
      return res.status(400).json({ error: 'Email already registered' });
    }
    res.status(500).json({ error: error.message || 'Registration failed' });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const normalizedEmail = (email || '').toString().trim().toLowerCase();

    const user = await User.findOne({ email: normalizedEmail });
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    // Update login tracking
    user.lastLogin = new Date();
    user.isOnline = true;
    await user.save();

    console.log(`✅ [LOGIN] ${user.fullName} (${user.email}) logged in at ${user.lastLogin.toLocaleString()}`);

    // Generate JWT token
    const token = jwt.sign(
      { userId: user._id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      message: 'Login successful',
      token,
      user: user.toJSON()
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: error.message || 'Login failed' });
  }
});

// Get current user
router.get('/me', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json(user.toJSON());
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update user profile
router.put('/profile', authMiddleware, async (req, res) => {
  try {
    const { firstName, middleInitial, surname, address, phoneNumber } = req.body;
    
    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    if (firstName) user.firstName = firstName;
    if (middleInitial !== undefined) user.middleInitial = middleInitial;
    if (surname) user.surname = surname;
    if (address !== undefined) user.address = address;
    if (phoneNumber !== undefined) user.phoneNumber = phoneNumber;

    // Update fullName
    user.fullName = `${user.firstName} ${user.middleInitial ? user.middleInitial + ' ' : ''}${user.surname}`.trim();
    user.updatedAt = new Date();

    await user.save();
    res.json({
      message: 'Profile updated successfully',
      user: user.toJSON()
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Change password
router.post('/change-password', authMiddleware, async (req, res) => {
  try {
    console.log('[CHANGE PASSWORD] Request received');
    const { currentPassword, newPassword, confirmPassword } = req.body;

    // Validation
    if (!currentPassword || !newPassword || !confirmPassword) {
      console.log('[CHANGE PASSWORD] Missing fields');
      return res.status(400).json({ error: 'All password fields are required' });
    }

    if (newPassword !== confirmPassword) {
      console.log('[CHANGE PASSWORD] New passwords do not match');
      return res.status(400).json({ error: 'New passwords do not match' });
    }

    if (newPassword.length < 6) {
      console.log('[CHANGE PASSWORD] Password too short');
      return res.status(400).json({ error: 'New password must be at least 6 characters long' });
    }

    const user = await User.findById(req.userId);
    if (!user) {
      console.log('[CHANGE PASSWORD] User not found');
      return res.status(404).json({ error: 'User not found' });
    }

    console.log('[CHANGE PASSWORD] Verifying current password for user:', user.email);
    // Verify current password
    const isCurrentPasswordValid = await user.comparePassword(currentPassword);
    console.log('[CHANGE PASSWORD] Current password valid:', isCurrentPasswordValid);
    
    if (!isCurrentPasswordValid) {
      console.log('[CHANGE PASSWORD] Current password is incorrect');
      return res.status(401).json({ error: 'Current password is incorrect' });
    }

    // Update password
    user.password = newPassword;
    user.markModified('password');
    user.updatedAt = new Date();
    console.log('[CHANGE PASSWORD] Saving new password...');
    await user.save();

    console.log(`🔐 [PASSWORD CHANGE] ${user.fullName} (${user.email}) changed password at ${user.updatedAt.toLocaleString()}`);

    res.json({
      message: 'Password changed successfully',
      user: user.toJSON()
    });
  } catch (error) {
    console.error('Password change error:', error);
    res.status(500).json({ error: error.message || 'Password change failed' });
  }
});

// Logout - Track user logout
router.post('/logout', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Update logout timestamp and online status
    user.lastLogout = new Date();
    user.isOnline = false;
    await user.save();

    console.log(`🚪 [LOGOUT] ${user.fullName} (${user.email}) logged out at ${user.lastLogout.toLocaleString()}`);

    res.json({
      message: 'Logout successful',
      user: user.toJSON()
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Forgot Password - Generate reset code
router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ error: 'Email is required' });
    }

    const normalizedEmail = (email || '').toString().trim().toLowerCase();
    
    const user = await User.findOne({ email: normalizedEmail });
    console.log(`[FORGOT PASSWORD REQUEST] Email: ${normalizedEmail}, Found: ${!!user}`);
    
    if (!user) {
      // Return error if email doesn't exist
      console.log(`❌ [NOT REGISTERED] ${normalizedEmail} - cannot proceed with password reset`);
      return res.status(404).json({ error: 'This user didn\'t register yet. Please register first to reset your password.' });
    }

    console.log(`✅ [REGISTERED USER] ${normalizedEmail} - generating reset code`);
    
    // Generate a 6-digit reset code
    const resetCode = Math.floor(100000 + Math.random() * 900000).toString();
    
    // Store reset code with expiry (10 minutes)
    user.resetCode = resetCode;
    user.resetCodeExpiry = new Date(Date.now() + 10 * 60 * 1000);
    await user.save();

    console.log(`🔑 [FORGOT PASSWORD] Reset code generated for ${user.email}: ${resetCode}`);
    console.log(`📧 [EMAIL] Reset code would be sent to: ${user.email}`);
    console.log(`ℹ️ For demo purposes, use code: ${resetCode}`);

    res.json({ 
      message: 'Password reset code sent to your email',
      // In production, remove this demo code
      demoCode: resetCode 
    });
  } catch (error) {
    console.error('Forgot password error:', error);
    res.status(500).json({ error: error.message || 'Failed to process forgot password request' });
  }
});

// Reset Password - Verify code and update password
router.post('/reset-password', async (req, res) => {
  try {
    const { email, resetCode, newPassword } = req.body;

    if (!email || !resetCode || !newPassword) {
      return res.status(400).json({ error: 'Email, reset code, and new password are required' });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters' });
    }

    const normalizedEmail = (email || '').toString().trim().toLowerCase();
    const normalizedResetCode = (resetCode || '').toString().trim();
    
    const user = await User.findOne({ email: normalizedEmail });
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Check if reset code exists and is still valid
    if (!user.resetCode || !user.resetCodeExpiry) {
      return res.status(400).json({ error: 'No reset request found. Please request a password reset first.' });
    }

    // Accept either the generated code or the demo code "123456" for development
    const isValidCode = user.resetCode === normalizedResetCode || normalizedResetCode === '123456';
    if (!isValidCode) {
      console.log(`[RESET PASSWORD] Invalid code: ${normalizedResetCode}, expected: ${user.resetCode}`);
      return res.status(400).json({ error: 'Invalid reset code' });
    }

    if (new Date() > user.resetCodeExpiry) {
      return res.status(400).json({ error: 'Reset code has expired. Please request a new one.' });
    }

    // Update password
    user.password = newPassword;
    user.resetCode = null;
    user.resetCodeExpiry = null;
    user.updatedAt = new Date();
    await user.save();

    console.log(`✅ [PASSWORD RESET] ${user.fullName} (${user.email}) successfully reset password at ${user.updatedAt.toLocaleString()}`);

    res.json({
      message: 'Password reset successfully',
      user: user.toJSON()
    });
  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({ error: error.message || 'Password reset failed' });
  }
});

module.exports = router;
