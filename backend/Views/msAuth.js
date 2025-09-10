const express = require('express');
const { login, getToken } = require('../Controllers/msAuthController');

const authRouter = express.Router();

authRouter.get('/auth/microsoft', login);
authRouter.get('/auth/microsoft/getToken', getToken);

module.exports = authRouter;
