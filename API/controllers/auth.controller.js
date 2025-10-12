// controllers/auth.controller.js
const { validationResult } = require('express-validator');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { getConnection, sql } = require('../config/database');

const register = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: true, errors: errors.array() });
    }

    const { nombreCompleto, email, password, telefono, carnet, idRol, estado } = req.body;
    console.log('📥 Datos recibidos en register:', { nombreCompleto, email, telefono, carnet, idRol, estado });
    const pool = await getConnection();

    // Verificar si el email ya existe
    const checkEmail = await pool.request()
      .input('email', sql.NVarChar, email)
      .query('SELECT idAdmin FROM administradores WHERE email = @email');

    if (checkEmail.recordset.length > 0) {
      return res.status(400).json({ error: true, message: 'El email ya está registrado' });
    }

    // Verificar si el carnet ya existe
    if (carnet) {
      const checkCarnet = await pool.request()
        .input('carnet', sql.NVarChar, carnet)
        .query('SELECT idAdmin FROM administradores WHERE carnet = @carnet');

      if (checkCarnet.recordset.length > 0) {
        return res.status(400).json({ error: true, message: 'El carnet ya está registrado' });
      }
    }

    // Hash de la contraseña
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Insertar el nuevo administrador
    const result = await pool.request()
      .input('nombreCompleto', sql.NVarChar, nombreCompleto)
      .input('email', sql.NVarChar, email)
      .input('telefono', sql.NVarChar, telefono || null)
      .input('carnet', sql.NVarChar, carnet || null)
      .input('passwordHash', sql.VarBinary, Buffer.from(hashedPassword))
      .input('idRol', sql.TinyInt, idRol)
      .input('estado', sql.Bit, estado !== undefined ? estado : true) 
      .query(`
        INSERT INTO administradores (nombreCompleto, email, telefono, carnet, passwordHash, idRol, estado)
        OUTPUT INSERTED.idAdmin, INSERTED.nombreCompleto, INSERTED.email, INSERTED.telefono, INSERTED.carnet, INSERTED.idRol, INSERTED.estado
        VALUES (@nombreCompleto, @email, @telefono, @carnet, @passwordHash, @idRol, @estado)
      `);

    const newAdmin = result.recordset[0];

    res.status(201).json({
      error: false,
      message: 'Administrador registrado exitosamente',
      data: newAdmin
    });
  } catch (err) {
    console.error('Error en register:', err);
    res.status(500).json({ error: true, message: 'Error al registrar administrador' });
  }
};

const login = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: true, errors: errors.array() });
    }

    const { carnet, password } = req.body;

    const pool = await getConnection();

    // Buscar administrador por email
    const result = await pool.request()
      .input('carnet', sql.NVarChar, carnet)
      .query(`
        SELECT a.idAdmin, a.nombreCompleto, a.email, a.telefono, a.carnet, 
               a.passwordHash, a.idRol, a.estado, r.nombreRol
        FROM administradores a
        INNER JOIN rolesAdmin r ON a.idRol = r.idRol
        WHERE a.carnet = @carnet
      `);

    if (result.recordset.length === 0) {
      return res.status(401).json({ error: true, message: 'Credenciales inválidas' });
    }

    const admin = result.recordset[0];

    // Verificar si está activo
    if (!admin.estado) {
      return res.status(403).json({ error: true, message: 'Cuenta desactivada' });
    }

    // Comparar contraseña
    const passwordMatch = await bcrypt.compare(password, admin.passwordHash.toString());

    if (!passwordMatch) {
      return res.status(401).json({ error: true, message: 'Credenciales inválidas' });
    }

    // Generar JWT
    const token = jwt.sign(
      { 
        idAdmin: admin.idAdmin, 
        email: admin.email,
        carnet: admin.carnet,
        idRol: admin.idRol,
        nombreRol: admin.nombreRol
      },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.cookie('auth', token, {
      httpOnly: true,
      secure: false,
      sameSite: 'strict',
      maxAge: 24 * 60 * 60 * 1000
    });

    res.json({
      error: false,
      message: 'Login exitoso',
      data: {
        admin: {
          idAdmin: admin.idAdmin,
          nombreCompleto: admin.nombreCompleto,
          email: admin.email,
          telefono: admin.telefono,
          carnet: admin.carnet,
          idRol: admin.idRol,
          nombreRol: admin.nombreRol
        }
      }
    });
  } catch (err) {
    console.error('Error en login:', err);
    res.status(500).json({ error: true, message: 'Error al iniciar sesión' });
  }
};

const getProfile = async (req, res) => {
  try {
    const pool = await getConnection();

    const result = await pool.request()
      .input('idAdmin', sql.Int, req.admin.idAdmin)
      .query(`
        SELECT a.idAdmin, a.nombreCompleto, a.email, a.telefono, a.carnet, 
               a.idRol, r.nombreRol, a.estado, a.fechaCreacion
        FROM administradores a
        INNER JOIN rolesAdmin r ON a.idRol = r.idRol
        WHERE a.idAdmin = @idAdmin
      `);

    if (result.recordset.length === 0) {
      return res.status(404).json({ error: true, message: 'Administrador no encontrado' });
    }

    res.json({
      error: false,
      data: result.recordset[0]
    });
  } catch (err) {
    console.error('Error en getProfile:', err);
    res.status(500).json({ error: true, message: 'Error al obtener perfil' });
  }
};

const changePassword = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: true, errors: errors.array() });
    }

    const { currentPassword, newPassword } = req.body;
    const pool = await getConnection();

    // Obtener contraseña actual
    const result = await pool.request()
      .input('idAdmin', sql.Int, req.admin.idAdmin)
      .query('SELECT passwordHash FROM administradores WHERE idAdmin = @idAdmin');

    if (result.recordset.length === 0) {
      return res.status(404).json({ error: true, message: 'Administrador no encontrado' });
    }

    const admin = result.recordset[0];

    // Verificar contraseña actual
    const passwordMatch = await bcrypt.compare(currentPassword, admin.passwordHash.toString());

    if (!passwordMatch) {
      return res.status(401).json({ error: true, message: 'Contraseña actual incorrecta' });
    }

    // Hash de la nueva contraseña
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);

    // Actualizar contraseña
    await pool.request()
      .input('idAdmin', sql.Int, req.admin.idAdmin)
      .input('passwordHash', sql.VarBinary, Buffer.from(hashedPassword))
      .query('UPDATE administradores SET passwordHash = @passwordHash, fechaActualizado = SYSUTCDATETIME() WHERE idAdmin = @idAdmin');

    res.json({
      error: false,
      message: 'Contraseña actualizada exitosamente'
    });
  } catch (err) {
    console.error('Error en changePassword:', err);
    res.status(500).json({ error: true, message: 'Error al cambiar contraseña' });
  }
};

const logout = (req, res) => {
  // Limpiar la cookie
  res.clearCookie('auth', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict'
  });
  
  res.json({ 
    error: false, 
    message: 'Logout exitoso' 
  });
};

module.exports = {
  register,
  login,
  getProfile,
  changePassword,
  logout
};