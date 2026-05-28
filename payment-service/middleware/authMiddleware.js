const axios = require('axios');

exports.protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({ success: false, message: 'Not authorized to access this route' });
  }

  try {
    // Call Auth Service validate endpoint
    const authServiceUrl = process.env.AUTH_SERVICE_URL || 'http://localhost:5001';
    const response = await axios.get(`${authServiceUrl}/api/auth/validate`, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });

    if (response.data && response.data.valid) {
      req.user = response.data.user; // contains id, name, email, role
      next();
    } else {
      return res.status(401).json({ success: false, message: 'Not authorized' });
    }
  } catch (error) {
    console.error('Auth verification failed in Payment Service:', error.message);
    return res.status(401).json({ success: false, message: 'Authorization check failed' });
  }
};

exports.authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `User role '${req.user ? req.user.role : 'none'}' is not authorized to access this route`
      });
    }
    next();
  };
};
