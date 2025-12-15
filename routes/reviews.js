const express = require('express');
const router = express.Router();
const Review = require('../models/Review');
const User = require('../models/User');
const auth = require('../middleware/auth');

// Get all reviews
router.get('/', async (req, res) => {
  try {
    const reviews = await Review.find()
      .sort({ createdAt: -1 })
      .select('userId userName email rating title text helpful createdAt');
    
    res.json({
      success: true,
      count: reviews.length,
      data: reviews
    });
  } catch (error) {
    console.error('Error fetching reviews:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching reviews',
      error: error.message
    });
  }
});

// Get review stats
router.get('/stats/summary', async (req, res) => {
  try {
    const reviews = await Review.find();
    
    if (reviews.length === 0) {
      return res.json({
        success: true,
        totalReviews: 0,
        averageRating: 0,
        ratingBreakdown: {
          5: 0,
          4: 0,
          3: 0,
          2: 0,
          1: 0
        }
      });
    }

    const totalRating = reviews.reduce((sum, r) => sum + r.rating, 0);
    const averageRating = (totalRating / reviews.length).toFixed(1);

    const ratingBreakdown = {
      5: reviews.filter(r => r.rating === 5).length,
      4: reviews.filter(r => r.rating === 4).length,
      3: reviews.filter(r => r.rating === 3).length,
      2: reviews.filter(r => r.rating === 2).length,
      1: reviews.filter(r => r.rating === 1).length
    };

    res.json({
      success: true,
      totalReviews: reviews.length,
      averageRating: parseFloat(averageRating),
      ratingBreakdown
    });
  } catch (error) {
    console.error('Error fetching review stats:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching review stats',
      error: error.message
    });
  }
});

// Add a new review (requires authentication)
router.post('/', auth, async (req, res) => {
  try {
    const { rating, title, text } = req.body;
    const userId = req.userId;

    console.log('[POST /reviews] Request received:', { userId, rating, titleLen: title?.length, textLen: text?.length });

    // Validation
    if (!rating || !title || !text) {
      console.warn('[POST /reviews] Missing required fields');
      return res.status(400).json({
        success: false,
        message: 'Rating, title, and review text are required'
      });
    }

    if (rating < 1 || rating > 5) {
      console.warn('[POST /reviews] Invalid rating:', rating);
      return res.status(400).json({
        success: false,
        message: 'Rating must be between 1 and 5'
      });
    }

    if (title.length < 3 || title.length > 100) {
      console.warn('[POST /reviews] Invalid title length:', title.length);
      return res.status(400).json({
        success: false,
        message: 'Title must be between 3 and 100 characters'
      });
    }

    if (text.length < 1 || text.length > 1000) {
      console.warn('[POST /reviews] Invalid text length:', text.length);
      return res.status(400).json({
        success: false,
        message: 'Review text must be between 1 and 1000 characters'
      });
    }

    // Get user info
    const user = await User.findById(userId).select('firstName surname email');
    if (!user) {
      console.error('[POST /reviews] User not found:', userId);
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const userName = `${user.firstName} ${user.surname}`;

    // Create new review
    const review = new Review({
      userId,
      userName,
      email: user.email,
      rating: parseFloat(rating),
      title,
      text
    });

    await review.save();

    console.log('[POST /reviews] Review created successfully:', review._id);

    res.status(201).json({
      success: true,
      message: 'Review submitted successfully',
      data: review
    });
  } catch (error) {
    console.error('[POST /reviews] Error creating review:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating review',
      error: error.message
    });
  }
});

// Mark review as helpful
router.put('/:reviewId/helpful', async (req, res) => {
  try {
    const { reviewId } = req.params;

    const review = await Review.findByIdAndUpdate(
      reviewId,
      { $inc: { helpful: 1 } },
      { new: true }
    );

    if (!review) {
      return res.status(404).json({
        success: false,
        message: 'Review not found'
      });
    }

    res.json({
      success: true,
      message: 'Helpful count updated',
      data: review
    });
  } catch (error) {
    console.error('Error updating review:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating review',
      error: error.message
    });
  }
});

// Delete a review (only by owner or admin)
router.delete('/:reviewId', auth, async (req, res) => {
  try {
    const { reviewId } = req.params;
    const userId = req.userId;

    const review = await Review.findById(reviewId);
    if (!review) {
      return res.status(404).json({
        success: false,
        message: 'Review not found'
      });
    }

    // Check if user owns the review
    if (review.userId.toString() !== userId) {
      return res.status(403).json({
        success: false,
        message: 'You can only delete your own reviews'
      });
    }

    await Review.findByIdAndDelete(reviewId);

    res.json({
      success: true,
      message: 'Review deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting review:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting review',
      error: error.message
    });
  }
});

module.exports = router;
