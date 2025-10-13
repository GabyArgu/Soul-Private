const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const aplicacionesController = require('../controllers/aplicaciones.controller');
const { verifyToken } = require('../middlewares/auth.middleware');

// Todas las rutas requieren autenticación
router.use(verifyToken);

// Listar todos las aplicaciones
router.get('/', aplicacionesController.getAll);

// Cambiar estado de una aplicación
router.patch('/:idAplicacion', aplicacionesController.cambiarEstado);

module.exports = router;