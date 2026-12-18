const jwt = require('jsonwebtoken');

const verifyGatewayJwt = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      message: 'API Gateway: відсутній або некоректний токен авторизації (Bearer <token>)',
    });
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET_KEY);
    req.gatewayUser = {
      userId: decoded.userId || '',
      username: decoded.username || '',
      role: decoded.role || 'operator',
    };
    next();
  } catch (error) {
    return res.status(401).json({
      message: 'API Gateway: недійсний або прострочений JWT-токен. Запитайте новий токен через /api/auth/login',
    });
  }
};

module.exports = verifyGatewayJwt;