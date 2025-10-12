const express = require('express');
const router = express.Router();
const municipiosController = require('../controllers/municipios.controller');
const { verifyToken } = require('../middlewares/auth.middleware');

router.use(verifyToken);
router.get('/departamento/:idDepartamento', municipiosController.getByDepartamento);

module.exports = router;