const { getConnection, sql } = require('../config/database');

const getByDepartamento = async (req, res) => {
  try {
    const { idDepartamento } = req.params;
    const pool = await getConnection();
    
    const result = await pool.request()
      .input('idDepartamento', sql.Int, idDepartamento)
      .query('SELECT idMunicipio, nombre FROM municipios WHERE idDepartamento = @idDepartamento ORDER BY nombre');
    
    res.json({
      error: false,
      data: result.recordset
    });
  } catch (err) {
    console.error('Error en getByDepartamento:', err);
    res.status(500).json({ error: true, message: 'Error al obtener municipios' });
  }
};

module.exports = {
  getByDepartamento
};