require('dotenv').config();
const express = require('express');
const cors = require('cors');
const gatewayRoutes = require('./routes/gatewayRoutes');

const app = express();
const PORT = process.env.API_PORT || 8802;

app.use(cors());
app.use(express.json());

// Логування вхідних запитів через шлюз
app.use((req, res, next) => {
  console.log(`[Gateway] ${req.method} ${req.originalUrl}`);
  next();
});

app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    service: 'API Gateway',
    variant: 'Оператор причалів порту',
    userService: process.env.USER_SERVICE_API_URL,
    businessService: process.env.BUSINESS_SERVICE_API_URL,
  });
});

app.use('/api', gatewayRoutes);

app.listen(PORT, () => {
  console.log(`API Gateway запущено на внутрішньому порту ${PORT}`);
  console.log(`Локальний доступ: http://localhost:${process.env.NODE_LOCAL_PORT || 8082}`);
});