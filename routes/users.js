const express = require('express');
const User = require('../models/User');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// Get all users (admin only)
router.get('/', async (req, res) => {
  try {
    const users = await User.find().select('-password');
    res.json(users);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get user by ID
router.get('/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update user profile
router.put('/profile', authMiddleware, async (req, res) => {
  try {
    const userId = req.userId;
    const { firstName, middleInitial, surname, dob, email, phone, address, city, zip } = req.body;

    // Validate email if being updated
    if (email) {
      const existingUser = await User.findOne({ email, _id: { $ne: userId } });
      if (existingUser) {
        return res.status(400).json({ error: 'Email already in use' });
      }
    }

    // Build update object
    const updateData = {};
    if (firstName !== undefined) updateData.firstName = firstName;
    if (middleInitial !== undefined) updateData.middleInitial = middleInitial;
    if (surname !== undefined) updateData.surname = surname;
    if (dob !== undefined) updateData.dob = dob;
    if (email !== undefined) updateData.email = email;
    if (phone !== undefined) updateData.phone = phone;
    if (address !== undefined) updateData.address = address;
    if (city !== undefined) updateData.city = city;
    if (zip !== undefined) updateData.zip = zip;

    // If firstName or surname changed, update fullName as well
    if (firstName !== undefined || surname !== undefined) {
      const existingUser = await User.findById(userId);
      const newFirstName = firstName !== undefined ? firstName : existingUser.firstName;
      const newSurname = surname !== undefined ? surname : existingUser.surname;
      const newMiddleInitial = middleInitial !== undefined ? middleInitial : existingUser.middleInitial;
      
      // Build fullName from parts
      let fullName = newFirstName;
      if (newMiddleInitial) fullName += ` ${newMiddleInitial}`;
      fullName += ` ${newSurname}`;
      updateData.fullName = fullName;
    }

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      updateData,
      { new: true, runValidators: true }
    ).select('-password');

    if (!updatedUser) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({
      message: 'Profile updated successfully',
      user: updatedUser
    });
  } catch (error) {
    console.error('Profile update error:', error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
