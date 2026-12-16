const axios = require('axios');

const forwardRequest = async ({ baseUrl, targetPath, req }) => {
  const cleanBase = baseUrl.replace(/\/+$/, '');
  const cleanPath = targetPath.startsWith('/') ? targetPath : `/${targetPath}`;
  const url = `${cleanBase}${cleanPath}`;

  const headers = {};
  if (req.headers.authorization) {
    headers.Authorization = req.headers.authorization;
  }
  if (req.headers['content-type']) {
    headers['Content-Type'] = req.headers['content-type'];
  }

  const hasBody = !['GET', 'HEAD'].includes(req.method.toUpperCase());

  try {
    const response = await axios({
      method: req.method,
      url,
      params: req.query,
      data: hasBody ? req.body : undefined,
      headers,
      timeout: 10000,
    });

    return {
      status: response.status,
      data: response.data,
    };
  } catch (error) {
    if (error.response) {
      return {
        status: error.response.status,
        data: error.response.data,
      };
    }

    return {
      status: 502,
      data: {
        message: 'Bad Gateway: цільовий мікросервіс недоступний',
        targetUrl: url,
        error: error.message,
      },
    };
  }
};

module.exports = { forwardRequest };