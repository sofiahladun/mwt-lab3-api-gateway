const express = require('express');
const { forwardRequest } = require('../services/proxyService');

const router = express.Router();

const getUserServiceUrl = () =>
  process.env.USER_SERVICE_API_URL || 'http://localhost:8080';

const getBusinessServiceUrl = () =>
  process.env.BUSINESS_SERVICE_API_URL || 'http://localhost:8081';

// Проксування всіх запитів /api/auth та /api/auth/* до Користувацького мікросервісу
router.all('/auth{/*splat}', async (req, res) => {
  const subPath = req.originalUrl.replace(/^\/api\/auth/, '') || '/';
  const result = await forwardRequest({
    baseUrl: getUserServiceUrl(),
    targetPath: `/api/auth${subPath === '/' ? '' : subPath}`,
    req,
  });
  res.status(result.status).json(result.data);
});

// Проксування всіх запитів /api/business та /api/business/* до Бізнес-мікросервісу
router.all('/business{/*splat}', async (req, res) => {
  const subPath = req.originalUrl.replace(/^\/api\/business/, '') || '/';
  const result = await forwardRequest({
    baseUrl: getBusinessServiceUrl(),
    targetPath: `/api/business${subPath === '/' ? '' : subPath}`,
    req,
  });
  res.status(result.status).json(result.data);
});

// Зручний аліас /api/orders{/*splat} -> /api/business/orders{/*splat}
router.all('/orders{/*splat}', async (req, res) => {
  const subPath = req.originalUrl.replace(/^\/api\/orders/, '') || '/';
  const result = await forwardRequest({
    baseUrl: getBusinessServiceUrl(),
    targetPath: `/api/business/orders${subPath === '/' ? '' : subPath}`,
    req,
  });
  res.status(result.status).json(result.data);
});

module.exports = router;