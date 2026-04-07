const jwt = require('jsonwebtoken');
const { User } = require('../models');

const protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      // Get token from header
      token = req.headers.authorization.split(' ')[1];

      // Verify token
      console.log('VERIFYING TOKEN:', token.substring(0, 10) + '...');
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      console.log('DECODED ID:', decoded.id);

      // Get user from the token
      req.user = await User.findByPk(decoded.id, {
        attributes: { exclude: ['password_hash'] }
      });
      
      if (!req.user) {
        console.log('USER NOT FOUND IN DB');
        require('fs').appendFileSync('./auth_error.log', `[${new Date().toISOString()}] USER NOT FOUND for id ${decoded.id}\n`);
        return res.status(401).json({ message: 'Not authorized, user not found' });
      }

      console.log('USER LOGGED IN:', req.user.email);
      next();
    } catch (error) {
      console.error('AUTH ERROR:', error.message);
      require('fs').appendFileSync('./auth_error.log', `[${new Date().toISOString()}] AUTH ERROR: ${error.message}\n${error.stack}\n`);
      res.status(401).json({ message: 'Not authorized' });
    }
  }

  if (!token) {
    res.status(401).json({ message: 'Not authorized, no token' });
  }
};

const restrictTo = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        message: 'You do not have permission to perform this action',
      });
    }
    next();
  };
};

module.exports = { protect, restrictTo };
