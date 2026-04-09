const authService = require('../utils/auth');
const User = require('../models/User');

const protect = async (req, res, next) => {
  try {
    let token;

    if (req.headers.authorization?.startsWith('Bearer ')) {
      token = req.headers.authorization.split(' ')[1];
    } else if (req.cookies?.token) {
      token = req.cookies.token;
    }

    if (!token) {
      return res.status(401).json({ success: false, message: 'Not authenticated' });
    }

    const decoded = await authService.verifyToken(token);

    // For local JWT: decoded has { id, email, role }
    // For Cognito: decoded has { sub, email, custom:role }
    const userId = decoded.id || decoded.sub;

    const user = await User.findById(userId).select('-password');
    if (!user || !user.isActive) {
      return res.status(401).json({ success: false, message: 'User not found or inactive' });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({ success: false, message: 'Invalid token' });
  }
};

const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Role '${req.user.role}' is not authorized`,
      });
    }
    next();
  };
};

const optionalAuth = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (token) {
      const decoded = await authService.verifyToken(token);
      const userId = decoded.id || decoded.sub;
      req.user = await User.findById(userId).select('-password');
    }
  } catch {
    // ignore — auth is optional
  }
  next();
};

module.exports = { protect, authorize, optionalAuth };
