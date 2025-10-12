const express = require('express');
const router = express.Router();
const departamentosController = require('../controllers/departamentos.controller');
const { verifyToken } = require('../middlewares/auth.middleware');

router.use(verifyToken);
router.get('/', departamentosController.getAll);

module.exports = router;