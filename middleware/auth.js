const jwt = require('jsonwebtoken');

const authMiddleware = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    console.log('[authMiddleware] Authorization header present:', !!authHeader);
    
    const token = authHeader?.split(' ')[1];
    console.log('[authMiddleware] Token extracted:', !!token);
    
    if (!token) {
      console.warn('[authMiddleware] No token provided');
      return res.status(401).json({ error: 'No token provided' });
    }

    console.log('[authMiddleware] JWT_SECRET exists:', !!process.env.JWT_SECRET);
    console.log('[authMiddleware] JWT_SECRET value:', process.env.JWT_SECRET ? '***' : 'UNDEFINED');
    
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    console.log('[authMiddleware] Token verified successfully, userId:', decoded.userId);
    req.userId = decoded.userId;
    next();
  } catch (error) {
    console.error('[authMiddleware] Token verification error:', error.message);
    console.error('[authMiddleware] Error type:', error.name);
    res.status(401).json({ error: 'Invalid or expired token' });
  }
};

module.exports = authMiddleware;
