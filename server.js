require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const axios = require('axios');
const gatewayRoutes = require('./routes/gatewayRoutes');

const app = express();
const PORT = process.env.API_PORT || 8802;

app.use(cors());
app.use(morgan('dev'));
app.use(express.json());

// Перевірка стану самого API Gateway
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    service: 'API Gateway',
    environment: process.env.PRODUCTION === 'true' ? 'production' : 'development',
    targets: {
      userService: process.env.USER_SERVICE_API_URL,
      businessService: process.env.BUSINESS_SERVICE_API_URL,
    },
  });
});

// Перевірка доступності обох мікросервісів через Gateway
app.get('/api/status', async (req, res) => {
  const checkService = async (url) => {
    try {
      const { data } = await axios.get(`${url.replace(/\/+$/, '')}/health`, { timeout: 3000 });
      return { reachable: true, url, data };
    } catch (err) {
      return { reachable: false, url, error: err.message };
    }
  };

  const [userService, businessService] = await Promise.all([
    checkService(process.env.USER_SERVICE_API_URL || 'http://localhost:8080'),
    checkService(process.env.BUSINESS_SERVICE_API_URL || 'http://localhost:8081'),
  ]);

  res.status(200).json({
    gateway: 'OK',
    userService,
    businessService,
  });
});

app.use('/api', gatewayRoutes);

app.listen(PORT, () => {
  console.log(`API Gateway запущено на внутрішньому порту ${PORT}`);
  console.log(`Локальний доступ: http://localhost:${process.env.NODE_LOCAL_PORT || 8082}`);
  console.log(`User Service URL: ${process.env.USER_SERVICE_API_URL}`);
  console.log(`Business Service URL: ${process.env.BUSINESS_SERVICE_API_URL}`);
});