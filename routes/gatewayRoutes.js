const express = require('express');
const axios = require('axios');
const verifyGatewayJwt = require('../middleware/gatewayAuth');

const router = express.Router();

const USER_SERVICE_URL = (process.env.USER_SERVICE_API_URL || 'http://localhost:8080').replace(/\/+$/, '');
const BUSINESS_SERVICE_URL = (process.env.BUSINESS_SERVICE_API_URL || 'http://localhost:8081').replace(/\/+$/, '');

const forwardRequest = async (req, res, targetUrl, extraHeaders = {}) => {
  try {
    const headers = {
      'Content-Type': 'application/json',
      ...extraHeaders,
    };

    if (req.headers.authorization) {
      headers.Authorization = req.headers.authorization;
    }

    const response = await axios({
      method: req.method,
      url: targetUrl,
      params: req.query,
      data: ['GET', 'HEAD'].includes(req.method) ? undefined : req.body,
      headers,
      timeout: 10000,
    });

    return res.status(response.status).json(response.data);
  } catch (error) {
    if (error.response) {
      return res.status(error.response.status).json(error.response.data);
    }

    return res.status(502).json({
      message: 'API Gateway: цільовий мікросервіс тимчасово недоступний',
      targetUrl,
      error: error.message,
    });
  }
};

// --- Маршрути Користувацького мікросервісу (Оператор) ---
router.post('/auth/register', (req, res) =>
  forwardRequest(req, res, `${USER_SERVICE_URL}/api/auth/register`)
);

router.post('/auth/login', (req, res) =>
  forwardRequest(req, res, `${USER_SERVICE_URL}/api/auth/login`)
);

router.get('/auth/me', verifyGatewayJwt, (req, res) =>
  forwardRequest(req, res, `${USER_SERVICE_URL}/api/auth/me`)
);

router.patch('/auth/operators/:id/block', verifyGatewayJwt, (req, res) =>
  forwardRequest(req, res, `${USER_SERVICE_URL}/api/auth/operators/${req.params.id}/block`)
);

router.get('/auth/operators', verifyGatewayJwt, (req, res) =>
  forwardRequest(req, res, `${USER_SERVICE_URL}/api/auth/operators`)
);

router.delete('/auth/operators/:id', verifyGatewayJwt, (req, res) =>
  forwardRequest(req, res, `${USER_SERVICE_URL}/api/auth/operators/${req.params.id}`)
);

router.post('/auth/send-message', verifyGatewayJwt, (req, res) =>
  forwardRequest(req, res, `${USER_SERVICE_URL}/api/auth/send-message`)
);

router.get('/auth/messages', verifyGatewayJwt, (req, res) =>
  forwardRequest(req, res, `${USER_SERVICE_URL}/api/auth/messages`)
);

// --- Захищені маршрути Бізнес-мікросервісу (Оформлення кораблів на причалі) ---
const businessHeaders = (req) => ({
  'x-user-id': req.gatewayUser.userId,
  'x-username': req.gatewayUser.username,
  'x-user-role': req.gatewayUser.role,
});

// Порти
router.get('/business/ports', verifyGatewayJwt, (req, res) =>
  forwardRequest(req, res, `${BUSINESS_SERVICE_URL}/api/business/ports`, businessHeaders(req))
);

router.post('/business/ports', verifyGatewayJwt, (req, res) =>
  forwardRequest(req, res, `${BUSINESS_SERVICE_URL}/api/business/ports`, businessHeaders(req))
);

router.put('/business/ports/:id', verifyGatewayJwt, (req, res) =>
  forwardRequest(req, res, `${BUSINESS_SERVICE_URL}/api/business/ports/${req.params.id}`, businessHeaders(req))
);

// Кораблі
router.get('/business/ships', verifyGatewayJwt, (req, res) =>
  forwardRequest(req, res, `${BUSINESS_SERVICE_URL}/api/business/ships`, businessHeaders(req))
);

router.post('/business/ships', verifyGatewayJwt, (req, res) =>
  forwardRequest(req, res, `${BUSINESS_SERVICE_URL}/api/business/ships`, businessHeaders(req))
);

router.put('/business/ships/:id', verifyGatewayJwt, (req, res) =>
  forwardRequest(req, res, `${BUSINESS_SERVICE_URL}/api/business/ships/${req.params.id}`, businessHeaders(req))
);

// Оформлення кораблів на причалах порту
router.get('/business/berths', verifyGatewayJwt, (req, res) =>
  forwardRequest(req, res, `${BUSINESS_SERVICE_URL}/api/business/berths`, businessHeaders(req))
);

router.post('/business/berths', verifyGatewayJwt, (req, res) =>
  forwardRequest(req, res, `${BUSINESS_SERVICE_URL}/api/business/berths`, businessHeaders(req))
);

// Повідомлення Бізнес-сервісу
router.get('/business/messages', verifyGatewayJwt, (req, res) =>
  forwardRequest(req, res, `${BUSINESS_SERVICE_URL}/api/business/messages`, businessHeaders(req))
);

module.exports = router;