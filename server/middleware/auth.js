import jwt from 'jsonwebtoken';

/**
 * Middleware to protect routes by verifying JWT token
 * Expects token in Authorization header: "Bearer <token>"
 */
export const authMiddleware = (req, res, next) => {
  try {
    // Get token from Authorization header
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        ok: false,
        message: 'No token provided. Please login.'
      });
    }

    // Extract token (remove "Bearer " prefix)
    const token = authHeader.substring(7);

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Attach decoded info to request (contains email from login)
    req.admin = decoded;
    
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return res.status(401).json({
        ok: false,
        message: 'Invalid or expired token. Please login again.'
      });
    }
    
    next(error);
  }
};


