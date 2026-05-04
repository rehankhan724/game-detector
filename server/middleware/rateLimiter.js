const rateLimit = require('express-rate-limit');

const apiLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 5, // Limit each IP to 5 requests per `window` (here, per minute)
  message: { error: 'Limit is over. Try again after some time.' },
  standardHeaders: true, 
  legacyHeaders: false, 
});

module.exports = { apiLimiter };
