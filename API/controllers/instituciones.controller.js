const { validationResult } = require('express-validator');
const { getConnection, sql } = require('../config/database');

const getAll = async (req, res) => {
  try {
    const { estado } = req.query;
    const pool = await getConnection();

    let query = `
      SELECT i.idInstitucion, i.nombre, i.nombreContacto, i.emailContacto, 
             i.telefonoContacto, i.estado, i.fechaCreación,
             d.nombre as departamento, m.nombre as municipio,
             i.idDepartamento, i.idMunicipio  -- ← Agregar estos campos
      FROM instituciones i
      LEFT JOIN departamentos d ON i.idDepartamento = d.idDepartamento
      LEFT JOIN municipios m ON i.idMunicipio = m.idMunicipio
    `;

    if (estado !== undefined) {
      query += ` WHERE i.estado = ${estado === 'true' || estado === '1' ? 1 : 0}`;
    }

    query += ' ORDER BY i.idInstitucion DESC';  // ← Cambiar a ORDER BY ID descendente

    const result = await pool.request().query(query);

    res.json({
      error: false,
      data: result.recordset
    });
  } catch (err) {
    console.error('Error en getAll:', err);
    res.status(500).json({ error: true, message: 'Error al obtener instituciones' });
  }
};

const getById = async (req, res) => {
  try {
    const { id } = req.params;
    const pool = await getConnection();

    const result = await pool.request()
      .input('idInstitucion', sql.Int, id)
      .query(`
        SELECT i.*, d.nombre as departamento, m.nombre as municipio
        FROM instituciones i
        LEFT JOIN departamentos d ON i.idDepartamento = d.idDepartamento
        LEFT JOIN municipios m ON i.idMunicipio = m.idMunicipio
        WHERE i.idInstitucion = @idInstitucion
      `);

    if (result.recordset.length === 0) {
      return res.status(404).json({ error: true, message: 'Institución no encontrada' });
    }

    res.json({
      error: false,
      data: result.recordset[0]
    });
  } catch (err) {
    console.error('Error en getById:', err);
    res.status(500).json({ error: true, message: 'Error al obtener institución' });
  }
};

const create = async (req, res) => {
  try {
    console.log('🔍 === BACKEND CREATE INSTITUCIÓN ===');
    console.log('Body recibido:', req.body);
    console.log('idDepartamento:', req.body.idDepartamento, 'Tipo:', typeof req.body.idDepartamento);
    console.log('idMunicipio:', req.body.idMunicipio, 'Tipo:', typeof req.body.idMunicipio);
    console.log('estado:', req.body.estado, 'Tipo:', typeof req.body.estado);

    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      console.log('❌ Errores de validación:', errors.array());
      return res.status(400).json({ error: true, errors: errors.array() });
    }

    const { nombre, idDepartamento, idMunicipio, nombreContacto, emailContacto, telefonoContacto, estado } = req.body;
    const pool = await getConnection();

    // Convertir a números o null - MÁS ROBUSTO
    const idDepto = idDepartamento && idDepartamento !== '' ? parseInt(idDepartamento) : null;
    const idMuni = idMunicipio && idMunicipio !== '' ? parseInt(idMunicipio) : null;

    console.log('📊 Valores convertidos - idDepto:', idDepto, 'idMuni:', idMuni);

    const result = await pool.request()
      .input('nombre', sql.NVarChar, nombre)
      .input('idDepartamento', sql.Int, idDepto)
      .input('idMunicipio', sql.Int, idMuni)
      .input('nombreContacto', sql.NVarChar, nombreContacto || null)
      .input('emailContacto', sql.NVarChar, emailContacto || null)
      .input('telefonoContacto', sql.NVarChar, telefonoContacto || null)
      .input('estado', sql.Bit, estado !== undefined ? estado : true) // ← Asegurar estado
      .query(`
        INSERT INTO instituciones (nombre, idDepartamento, idMunicipio, nombreContacto, emailContacto, telefonoContacto, estado)
        OUTPUT INSERTED.idInstitucion, INSERTED.nombre, INSERTED.idDepartamento, INSERTED.idMunicipio, INSERTED.estado
        VALUES (@nombre, @idDepartamento, @idMunicipio, @nombreContacto, @emailContacto, @telefonoContacto, @estado)
      `);

    console.log('✅ Institución creada:', result.recordset[0]);

    res.status(201).json({
      error: false,
      message: 'Institución creada exitosamente',
      data: result.recordset[0] // ← Enviar datos completos
    });
  } catch (err) {
    console.error('💥 Error en create:', err);
    res.status(500).json({ error: true, message: 'Error al crear institución' });
  }
};

const update = async (req, res) => {
  try {
    console.log('🔍 === BACKEND UPDATE INSTITUCIÓN ===');
    console.log('ID:', req.params.id);
    console.log('Body recibido:', req.body);
    console.log('idDepartamento:', req.body.idDepartamento, 'Tipo:', typeof req.body.idDepartamento);
    console.log('idMunicipio:', req.body.idMunicipio, 'Tipo:', typeof req.body.idMunicipio);
    console.log('estado:', req.body.estado, 'Tipo:', typeof req.body.estado);

    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      console.log('❌ Errores de validación:', errors.array());
      return res.status(400).json({ error: true, errors: errors.array() });
    }

    const { id } = req.params;
    const { nombre, idDepartamento, idMunicipio, nombreContacto, emailContacto, telefonoContacto, estado } = req.body;
    const pool = await getConnection();

    // Convertir a números o null - MÁS ROBUSTO
    const idDepto = idDepartamento && idDepartamento !== '' ? parseInt(idDepartamento) : null;
    const idMuni = idMunicipio && idMunicipio !== '' ? parseInt(idMunicipio) : null;

    console.log('📊 Valores convertidos - idDepto:', idDepto, 'idMuni:', idMuni);

    let updateFields = [];
    let request = pool.request().input('idInstitucion', sql.Int, id);

    // Campos obligatorios que siempre deben actualizarse
    updateFields.push('nombre = @nombre');
    request.input('nombre', sql.NVarChar, nombre);

    // Campos opcionales pero que deben actualizarse incluso si son null
    updateFields.push('idDepartamento = @idDepartamento');
    request.input('idDepartamento', sql.Int, idDepto);

    updateFields.push('idMunicipio = @idMunicipio');
    request.input('idMunicipio', sql.Int, idMuni);

    updateFields.push('estado = @estado');
    request.input('estado', sql.Bit, estado !== undefined ? estado : true);

    if (nombreContacto !== undefined) {
      updateFields.push('nombreContacto = @nombreContacto');
      request.input('nombreContacto', sql.NVarChar, nombreContacto || null);
    }
    if (emailContacto !== undefined) {
      updateFields.push('emailContacto = @emailContacto');
      request.input('emailContacto', sql.NVarChar, emailContacto || null);
    }
    if (telefonoContacto !== undefined) {
      updateFields.push('telefonoContacto = @telefonoContacto');
      request.input('telefonoContacto', sql.NVarChar, telefonoContacto || null);
    }

    updateFields.push('fechaActualizado = SYSUTCDATETIME()');

    console.log('📝 Campos a actualizar:', updateFields);

    const updateResult = await request.query(`
      UPDATE instituciones 
      SET ${updateFields.join(', ')}
      OUTPUT INSERTED.*
      WHERE idInstitucion = @idInstitucion
    `);

    console.log('✅ Institución actualizada:', updateResult.recordset[0]);

    res.json({
      error: false,
      message: 'Institución actualizada exitosamente',
      data: updateResult.recordset[0] // ← Enviar datos actualizados
    });
  } catch (err) {
    console.error('💥 Error en update:', err);
    res.status(500).json({ error: true, message: 'Error al actualizar institución' });
  }
};

const toggleEstado = async (req, res) => {
  try {
    const { id } = req.params;
    const pool = await getConnection();

    const result = await pool.request()
      .input('idInstitucion', sql.Int, id)
      .query(`
        UPDATE instituciones 
        SET estado = ~estado, fechaActualizado = SYSUTCDATETIME()
        OUTPUT INSERTED.estado
        WHERE idInstitucion = @idInstitucion
      `);

    if (result.recordset.length === 0) {
      return res.status(404).json({ error: true, message: 'Institución no encontrada' });
    }

    res.json({
      error: false,
      message: 'Estado actualizado exitosamente',
      data: { estado: result.recordset[0].estado }
    });
  } catch (err) {
    console.error('Error en toggleEstado:', err);
    res.status(500).json({ error: true, message: 'Error al actualizar estado' });
  }
};

const deleteInstitucion = async (req, res) => {
  try {
    const { id } = req.params;
    const pool = await getConnection();

    const result = await pool.request()
      .input('idInstitucion', sql.Int, id)
      .query('DELETE FROM instituciones WHERE idInstitucion = @idInstitucion');

    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ error: true, message: 'Institución no encontrada' });
    }

    res.json({
      error: false,
      message: 'Institución eliminada exitosamente'
    });
  } catch (err) {
    console.error('Error en delete:', err);
    res.status(500).json({ error: true, message: 'Error al eliminar institución' });
  }
};

module.exports = {
  getAll,
  getById,
  create,
  update,
  toggleEstado,
  delete: deleteInstitucion
};