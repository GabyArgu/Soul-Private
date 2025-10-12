const express = require('express');
const router = express.Router();
const { getConnection, sql } = require('../config/database');
const { verifyToken } = require('../middlewares/auth.middleware');

router.use(verifyToken);

// GET /api/admin/roles
router.get('/', async (req, res) => {
  try {
    const pool = await getConnection();
    const result = await pool.request().query(`
      SELECT idRol, nombreRol 
      FROM rolesAdmin 
      ORDER BY idRol
    `);
    
    console.log('📊 Roles encontrados:', result.recordset);
    
    res.json({
      error: false,
      data: result.recordset
    });
  } catch (err) {
    console.error('Error obteniendo roles:', err);
    res.status(500).json({ 
      error: true, 
      message: 'Error al obtener roles',
      details: err.message 
    });
  }
});

module.exports = router;