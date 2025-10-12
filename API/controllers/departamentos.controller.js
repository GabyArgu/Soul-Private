const { getConnection, sql } = require('../config/database');

const getAll = async (req, res) => {
  try {
    const pool = await getConnection();
    const result = await pool.request().query('SELECT idDepartamento, nombre FROM departamentos ORDER BY nombre');
    
    res.json({
      error: false,
      data: result.recordset
    });
  } catch (err) {
    console.error('Error en getAll departamentos:', err);
    res.status(500).json({ error: true, message: 'Error al obtener departamentos' });
  }
};

module.exports = {
  getAll
};