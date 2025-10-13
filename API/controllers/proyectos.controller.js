const { validationResult } = require('express-validator');
const { getConnection, sql } = require('../config/database');

const getAll = async (req, res) => {
  try {
    const { estado, idInstitucion, idModalidad, tipo } = req.query;
    const pool = await getConnection();

    let whereConditions = [];
    let request = pool.request();

    if (estado !== undefined) {
      whereConditions.push('p.estado = @estado');
      request.input('estado', sql.Bit, estado === 'true' || estado === '1');
    }

    if (idInstitucion) {
      whereConditions.push('p.idInstitucion = @idInstitucion');
      request.input('idInstitucion', sql.Int, idInstitucion);
    }

    if (idModalidad) {
      whereConditions.push('p.idModalidad = @idModalidad');
      request.input('idModalidad', sql.TinyInt, idModalidad);
    }

    // ✅ FILTRO MEJORADO: Usar parámetro 'tipo'
    if (tipo === 'admin') {
      whereConditions.push('p.idAdmin IS NOT NULL');
    } else if (tipo === 'usuarios') {
      whereConditions.push('p.idAdmin IS NULL');
    }

    const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(' AND ')}` : '';

    const result = await request.query(`
      SELECT p.idProyecto, p.nombre, p.descripcion, p.capacidad, p.horasServicio,
             p.fechaInicio, p.fechaFin, p.fechaAplicacion, p.estado, p.fechaCreación, p.fechaActualizado, p.idUsuario,
             i.idInstitucion, i.nombre as institucion, i.idDepartamento, i.idMunicipio,
             m.nombre as modalidad, m.idModalidad,
             a.nombreCompleto as creadoPor,
             p.idAdmin,
             CASE 
               WHEN p.idAdmin IS NULL THEN 'Usuario' 
               ELSE 'Administrador' 
             END as tipoCreador
      FROM proyectos p
      INNER JOIN instituciones i ON p.idInstitucion = i.idInstitucion
      LEFT JOIN modalidades m ON p.idModalidad = m.idModalidad
      LEFT JOIN administradores a ON p.idAdmin = a.idAdmin
      ${whereClause}
      ORDER BY p.fechaCreación DESC
    `);

    const countResult = await pool.request().query(`
      SELECT COUNT(*) as total FROM proyectos p ${whereClause}
    `);

    res.json({
      error: false,
      data: result.recordset,
      pagination: {
        total: countResult.recordset[0].total
      }
    });
  } catch (err) {
    console.error('Error en getAll:', err);
    res.status(500).json({ error: true, message: 'Error al obtener proyectos' });
  }
};

const getById = async (req, res) => {
  try {
    const { id } = req.params;
    
    // ✅ VALIDACIÓN: Verificar que el ID sea un número válido
    if (!id || isNaN(parseInt(id))) {
      return res.status(400).json({ 
        error: true, 
        message: 'ID de proyecto inválido' 
      });
    }

    const pool = await getConnection();

    const result = await pool.request()
      .input('idProyecto', sql.Int, parseInt(id))
      .query(`
        SELECT p.idProyecto, p.nombre, p.descripcion, p.capacidad, p.horasServicio,
               p.fechaInicio, p.fechaFin, p.fechaAplicacion, p.estado, p.fechaCreación, p.fechaActualizado,
               p.idInstitucion, i.nombre as institucion,
               p.idModalidad, m.nombre as modalidad,
               p.idAdmin, a.nombreCompleto as creadoPor
        FROM proyectos p
        INNER JOIN instituciones i ON p.idInstitucion = i.idInstitucion
        LEFT JOIN modalidades m ON p.idModalidad = m.idModalidad
        LEFT JOIN administradores a ON p.idAdmin = a.idAdmin
        WHERE p.idProyecto = @idProyecto
      `);

    if (result.recordset.length === 0) {
      return res.status(404).json({ error: true, message: 'Proyecto no encontrado' });
    }

    const proyecto = result.recordset[0];

    // Obtener carreras del proyecto
    const carreras = await pool.request()
      .input('idProyecto', sql.Int, parseInt(id))
      .query(`
        SELECT c.idCarrera, c.nombre
        FROM carrerasProyecto cp
        INNER JOIN carreras c ON cp.idCarrera = c.idCarrera
        WHERE cp.idProyecto = @idProyecto
      `);

    // Obtener habilidades del proyecto
    const habilidades = await pool.request()
      .input('idProyecto', sql.Int, parseInt(id))
      .query(`
        SELECT h.idHabilidad, h.nombre, h.tipo, hp.esRequerida
        FROM habilidadesProyecto hp
        INNER JOIN habilidades h ON hp.idHabilidad = h.idHabilidad
        WHERE hp.idProyecto = @idProyecto
      `);

    // Obtener idiomas del proyecto
    const idiomas = await pool.request()
      .input('idProyecto', sql.Int, parseInt(id))
      .query(`
        SELECT i.idIdioma, i.nombre, n.codigo as nivel, n.nombre as nombreNivel
        FROM idiomasProyecto ip
        INNER JOIN idiomas i ON ip.idIdioma = i.idIdioma
        INNER JOIN nivelesIdioma n ON ip.idINivel = n.idINivel
        WHERE ip.idProyecto = @idProyecto
      `);

    proyecto.carreras = carreras.recordset;
    proyecto.habilidades = habilidades.recordset;
    proyecto.idiomas = idiomas.recordset;

    res.json({
      error: false,
      data: proyecto
    });
  } catch (err) {
    console.error('Error en getById:', err);
    res.status(500).json({ error: true, message: 'Error al obtener proyecto' });
  }
};

const getModalidades = async (req, res) => {
  try {
    const pool = await getConnection();
    const result = await pool.request().query('SELECT idModalidad, nombre FROM modalidades ORDER BY nombre ASC');
    res.json({ error: false, data: result.recordset });
  } catch (err) {
    console.error('Error en getModalidades:', err);
    res.status(500).json({ error: true, message: 'Error al obtener modalidades' });
  }
};

const getCarreras = async (req, res) => {
  try {
    const pool = await getConnection();
    const result = await pool.request().query('SELECT idCarrera, nombre FROM carreras ORDER BY nombre ASC');
    res.json({ error: false, data: result.recordset });
  } catch (err) {
    console.error('Error en getCarreras:', err);
    res.status(500).json({ error: true, message: 'Error al obtener carreras' });
  }
};

const getHabilidades = async (req, res) => {
  try {
    const pool = await getConnection();
    const result = await pool.request().query('SELECT idHabilidad, nombre, tipo FROM habilidades ORDER BY tipo, nombre ASC');
    res.json({ error: false, data: result.recordset });
  } catch (err) {
    console.error('Error en getHabilidades:', err);
    res.status(500).json({ error: true, message: 'Error al obtener habilidades' });
  }
};

const getIdiomas = async (req, res) => {
  try {
    const pool = await getConnection();
    const result = await pool.request().query('SELECT idIdioma, nombre FROM idiomas ORDER BY nombre ASC');
    res.json({ error: false, data: result.recordset });
  } catch (err) {
    console.error('Error en getIdiomas:', err);
    res.status(500).json({ error: true, message: 'Error al obtener idiomas' });
  }
};

const getNivelesIdioma = async (req, res) => {
  try {
    const pool = await getConnection();
    const result = await pool.request().query('SELECT idINivel, codigo, nombre FROM nivelesIdioma ORDER BY idINivel ASC');
    res.json({ error: false, data: result.recordset });
  } catch (err) {
    console.error('Error en getNivelesIdioma:', err);
    res.status(500).json({ error: true, message: 'Error al obtener niveles de idioma' });
  }
};

const create = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: true, errors: errors.array() });
    }

    const {
      idInstitucion, nombre, descripcion, capacidad, horasServicio,
      fechaInicio, fechaFin, fechaAplicacion, idModalidad, carreras, habilidades, idiomas
    } = req.body;

    const pool = await getConnection();
    const transaction = pool.transaction();

    try {
      await transaction.begin();

      // Insertar proyecto
      const result = await transaction.request()
        .input('idInstitucion', sql.Int, idInstitucion)
        .input('nombre', sql.NVarChar, nombre)
        .input('descripcion', sql.NVarChar, descripcion || null)
        .input('capacidad', sql.Int, capacidad)
        .input('horasServicio', sql.SmallInt, horasServicio)
        .input('fechaInicio', sql.Date, fechaInicio || null)
        .input('fechaFin', sql.Date, fechaFin || null)
        .input('fechaAplicacion', sql.Date, fechaAplicacion || null)
        .input('idModalidad', sql.TinyInt, idModalidad || null)
        .input('idAdmin', sql.Int, req.admin.idAdmin)
        .input('estado', sql.Bit, true)
        .query(`
          INSERT INTO proyectos 
          (idInstitucion, nombre, descripcion, capacidad, horasServicio, 
           fechaInicio, fechaFin, fechaAplicacion, idModalidad, idAdmin, estado)
          OUTPUT INSERTED.idProyecto
          VALUES (@idInstitucion, @nombre, @descripcion, @capacidad, @horasServicio,
                  @fechaInicio, @fechaFin, @fechaAplicacion, @idModalidad, @idAdmin, @estado)
        `);

      const idProyecto = result.recordset[0].idProyecto;

      // Insertar carreras si se proporcionaron
      if (Array.isArray(carreras)) {
        for (const idCarrera of carreras) {
          await transaction.request()
            .input('idProyecto', sql.Int, idProyecto)
            .input('idCarrera', sql.Int, idCarrera)
            .query('INSERT INTO carrerasProyecto (idProyecto, idCarrera) VALUES (@idProyecto, @idCarrera)');
        }
      }

      // Insertar habilidades si se proporcionaron
      if (Array.isArray(habilidades)) {
        for (const habilidad of habilidades) {
          await transaction.request()
            .input('idProyecto', sql.Int, idProyecto)
            .input('idHabilidad', sql.Int, habilidad.idHabilidad)
            .input('esRequerida', sql.Bit, habilidad.esRequerida || true)
            .query('INSERT INTO habilidadesProyecto (idProyecto, idHabilidad, esRequerida) VALUES (@idProyecto, @idHabilidad, @esRequerida)');
        }
      }

      // Insertar idiomas si se proporcionaron
      if (Array.isArray(idiomas)) {
        for (const idioma of idiomas) {
          await transaction.request()
            .input('idProyecto', sql.Int, idProyecto)
            .input('idIdioma', sql.Int, idioma.idIdioma)
            .input('idINivel', sql.Int, idioma.idINivel)
            .query('INSERT INTO idiomasProyecto (idProyecto, idIdioma, idINivel) VALUES (@idProyecto, @idIdioma, @idINivel)');
        }
      }
      
      await transaction.commit();

      res.status(201).json({
        error: false,
        message: 'Proyecto creado exitosamente',
        data: { idProyecto }
      });
    } catch (err) {
      await transaction.rollback();
      throw err;
    }
  } catch (err) {
    console.error('Error en create:', err);
    res.status(500).json({ error: true, message: 'Error al crear proyecto' });
  }
};

const update = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: true, errors: errors.array() });
    }

    const { id } = req.params;
    const { 
      nombre, descripcion, capacidad, horasServicio, fechaInicio, 
      fechaFin, fechaAplicacion, idModalidad, estado, carreras, habilidades, idiomas 
    } = req.body;

    const pool = await getConnection();
    const transaction = pool.transaction();

    try {
      await transaction.begin();

      // Verificar si existe
      const checkProyecto = await transaction.request()
        .input('idProyecto', sql.Int, id)
        .query('SELECT idProyecto FROM proyectos WHERE idProyecto = @idProyecto');

      if (checkProyecto.recordset.length === 0) {
        await transaction.rollback();
        return res.status(404).json({ error: true, message: 'Proyecto no encontrado' });
      }

      // Construir query dinámico para actualizar proyecto
      let updateFields = [];
      let request = transaction.request().input('idProyecto', sql.Int, id);

      if (nombre) {
        updateFields.push('nombre = @nombre');
        request.input('nombre', sql.NVarChar, nombre);
      }
      if (descripcion !== undefined) {
        updateFields.push('descripcion = @descripcion');
        request.input('descripcion', sql.NVarChar, descripcion || null);
      }
      if (capacidad) {
        updateFields.push('capacidad = @capacidad');
        request.input('capacidad', sql.Int, capacidad);
      }
      if (horasServicio) {
        updateFields.push('horasServicio = @horasServicio');
        request.input('horasServicio', sql.SmallInt, horasServicio);
      }
      if (fechaInicio !== undefined) {
        updateFields.push('fechaInicio = @fechaInicio');
        request.input('fechaInicio', sql.Date, fechaInicio || null);
      }
      if (fechaFin !== undefined) {
        updateFields.push('fechaFin = @fechaFin');
        request.input('fechaFin', sql.Date, fechaFin || null);
      }
      if (fechaAplicacion !== undefined) {
        updateFields.push('fechaAplicacion = @fechaAplicacion');
        request.input('fechaAplicacion', sql.Date, fechaAplicacion || null);
      }
      if (idModalidad !== undefined) {
        updateFields.push('idModalidad = @idModalidad');
        request.input('idModalidad', sql.TinyInt, idModalidad || null);
      }
      if (estado !== undefined) {
        updateFields.push('estado = @estado');
        request.input('estado', sql.Bit, estado);
      }

      if (updateFields.length > 0) {
        updateFields.push('fechaActualizado = SYSUTCDATETIME()');
        await request.query(`
          UPDATE proyectos 
          SET ${updateFields.join(', ')}
          WHERE idProyecto = @idProyecto
        `);
      }

      // Actualizar carreras si se proporcionaron
      if (Array.isArray(carreras)) {
        await transaction.request()
          .input('idProyecto', sql.Int, id)
          .query('DELETE FROM carrerasProyecto WHERE idProyecto = @idProyecto');

        for (const idCarrera of carreras) {
          await transaction.request()
            .input('idProyecto', sql.Int, id)
            .input('idCarrera', sql.Int, idCarrera)
            .query('INSERT INTO carrerasProyecto (idProyecto, idCarrera) VALUES (@idProyecto, @idCarrera)');
        }
      }

      // Actualizar habilidades si se proporcionaron
      if (Array.isArray(habilidades)) {
        await transaction.request()
          .input('idProyecto', sql.Int, id)
          .query('DELETE FROM habilidadesProyecto WHERE idProyecto = @idProyecto');

        for (const habilidad of habilidades) {
          await transaction.request()
            .input('idProyecto', sql.Int, id)
            .input('idHabilidad', sql.Int, habilidad.idHabilidad)
            .input('esRequerida', sql.Bit, habilidad.esRequerida || true)
            .query('INSERT INTO habilidadesProyecto (idProyecto, idHabilidad, esRequerida) VALUES (@idProyecto, @idHabilidad, @esRequerida)');
        }
      }

      // Actualizar idiomas si se proporcionaron
      if (Array.isArray(idiomas)) {
        await transaction.request()
          .input('idProyecto', sql.Int, id)
          .query('DELETE FROM idiomasProyecto WHERE idProyecto = @idProyecto');

        for (const idioma of idiomas) {
          await transaction.request()
            .input('idProyecto', sql.Int, id)
            .input('idIdioma', sql.Int, idioma.idIdioma)
            .input('idINivel', sql.Int, idioma.idINivel)
            .query('INSERT INTO idiomasProyecto (idProyecto, idIdioma, idINivel) VALUES (@idProyecto, @idIdioma, @idINivel)');
        }
      }

      await transaction.commit();

      res.json({
        error: false,
        message: 'Proyecto actualizado exitosamente'
      });
    } catch (err) {
      await transaction.rollback();
      throw err;
    }
  } catch (err) {
    console.error('Error en update:', err);
    res.status(500).json({ error: true, message: 'Error al actualizar proyecto' });
  }
};

const toggleEstado = async (req, res) => {
  try {
    const { id } = req.params;
    const pool = await getConnection();

    const result = await pool.request()
      .input('idProyecto', sql.Int, id)
      .query(`
        UPDATE proyectos 
        SET estado = ~estado, fechaActualizado = SYSUTCDATETIME()
        OUTPUT INSERTED.estado
        WHERE idProyecto = @idProyecto
      `);

    if (result.recordset.length === 0) {
      return res.status(404).json({ error: true, message: 'Proyecto no encontrado' });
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

const deleteProyecto = async (req, res) => {
  try {
    const { id } = req.params;
    const pool = await getConnection();

    // Primero obtener información del proyecto antes de eliminarlo
    const proyectoInfo = await pool.request()
      .input('idProyecto', sql.Int, id)
      .query('SELECT idProyecto, nombre, idUsuario, idAdmin FROM proyectos WHERE idProyecto = @idProyecto');

    if (proyectoInfo.recordset.length === 0) {
      return res.status(404).json({ error: true, message: 'Proyecto no encontrado' });
    }

    const proyecto = proyectoInfo.recordset[0];
    
    const transaction = pool.transaction();

    try {
      await transaction.begin();

      // 1. PRIMERO: Eliminar todas las relaciones del proyecto para evitar conflictos con constraints
      
      // Eliminar notificaciones existentes relacionadas con este proyecto
      await transaction.request()
        .input('idProyecto', sql.Int, id)
        .query('DELETE FROM notificaciones WHERE idProyecto = @idProyecto');

      // Eliminar otras relaciones (si existen)
      await transaction.request()
        .input('idProyecto', sql.Int, id)
        .query('DELETE FROM carrerasProyecto WHERE idProyecto = @idProyecto');

      await transaction.request()
        .input('idProyecto', sql.Int, id)
        .query('DELETE FROM habilidadesProyecto WHERE idProyecto = @idProyecto');

      await transaction.request()
        .input('idProyecto', sql.Int, id)
        .query('DELETE FROM idiomasProyecto WHERE idProyecto = @idProyecto');

      // 2. AHORA: Eliminar el proyecto
      const result = await transaction.request()
        .input('idProyecto', sql.Int, id)
        .query('DELETE FROM proyectos WHERE idProyecto = @idProyecto');

      if (result.rowsAffected[0] === 0) {
        await transaction.rollback();
        return res.status(404).json({ error: true, message: 'Proyecto no encontrado' });
      }

      // 3. FINALMENTE: Crear notificación de rechazo (con idProyecto como NULL)
      if (proyecto.idAdmin === null && proyecto.idUsuario) {
        await transaction.request()
          .input('idUsuario', sql.Int, proyecto.idUsuario)
          .input('titulo', sql.NVarChar, 'Proyecto Rechazado')
          .input('cuerpo', sql.NVarChar, `Tu proyecto "${proyecto.nombre}" ha sido rechazado, contactanos para más información.`)
          .input('estaLeida', sql.Bit, 0)
          .query(`
            INSERT INTO notificaciones (idUsuario, idProyecto, titulo, cuerpo, estaLeida, fechaCreación)
            VALUES (@idUsuario, NULL, @titulo, @cuerpo, @estaLeida, SYSUTCDATETIME())
          `);
      }

      await transaction.commit();

      console.log('Proyecto eliminado y notificación creada. Era proyecto de usuario:', proyecto.idAdmin === null);

      res.json({
        error: false,
        message: 'Proyecto eliminado exitosamente'
      });
    } catch (err) {
      await transaction.rollback();
      throw err;
    }
  } catch (err) {
    console.error('Error en delete:', err);
    res.status(500).json({ error: true, message: 'Error al eliminar proyecto' });
  }
};

const updateCarreras = async (req, res) => {
  try {
    const { id } = req.params;
    const { carreras } = req.body;

    if (!Array.isArray(carreras)) {
      return res.status(400).json({ error: true, message: 'Carreras debe ser un array' });
    }

    const pool = await getConnection();
    const transaction = pool.transaction();

    try {
      await transaction.begin();

      // Eliminar carreras actuales
      await transaction.request()
        .input('idProyecto', sql.Int, id)
        .query('DELETE FROM carrerasProyecto WHERE idProyecto = @idProyecto');

      // Insertar nuevas carreras
      for (const idCarrera of carreras) {
        await transaction.request()
          .input('idProyecto', sql.Int, id)
          .input('idCarrera', sql.Int, idCarrera)
          .query('INSERT INTO carrerasProyecto (idProyecto, idCarrera) VALUES (@idProyecto, @idCarrera)');
      }

      await transaction.commit();

      res.json({
        error: false,
        message: 'Carreras actualizadas exitosamente'
      });
    } catch (err) {
      await transaction.rollback();
      throw err;
    }
  } catch (err) {
    console.error('Error en updateCarreras:', err);
    res.status(500).json({ error: true, message: 'Error al actualizar carreras' });
  }
};

const updateHabilidades = async (req, res) => {
  try {
    const { id } = req.params;
    const { habilidades } = req.body;

    if (!Array.isArray(habilidades)) {
      return res.status(400).json({ error: true, message: 'Habilidades debe ser un array' });
    }

    const pool = await getConnection();
    const transaction = pool.transaction();

    try {
      await transaction.begin();

      // Eliminar habilidades actuales
      await transaction.request()
        .input('idProyecto', sql.Int, id)
        .query('DELETE FROM habilidadesProyecto WHERE idProyecto = @idProyecto');

      // Insertar nuevas habilidades
      for (const hab of habilidades) {
        await transaction.request()
          .input('idProyecto', sql.Int, id)
          .input('idHabilidad', sql.Int, hab.idHabilidad)
          .input('esRequerida', sql.Bit, hab.esRequerida)
          .query('INSERT INTO habilidadesProyecto (idProyecto, idHabilidad, esRequerida) VALUES (@idProyecto, @idHabilidad, @esRequerida)');
      }

      await transaction.commit();

      res.json({
        error: false,
        message: 'Habilidades actualizadas exitosamente'
      });
    } catch (err) {
      await transaction.rollback();
      throw err;
    }
  } catch (err) {
    console.error('Error en updateHabilidades:', err);
    res.status(500).json({ error: true, message: 'Error al actualizar habilidades' });
  }
};

const updateIdiomas = async (req, res) => {
  try {
    const { id } = req.params;
    const { idiomas } = req.body;

    if (!Array.isArray(idiomas)) {
      return res.status(400).json({ error: true, message: 'Idiomas debe ser un array' });
    }

    const pool = await getConnection();
    const transaction = pool.transaction();

    try {
      await transaction.begin();

      // Eliminar idiomas actuales
      await transaction.request()
        .input('idProyecto', sql.Int, id)
        .query('DELETE FROM idiomasProyecto WHERE idProyecto = @idProyecto');

      // Insertar nuevos idiomas
      for (const idioma of idiomas) {
        await transaction.request()
          .input('idProyecto', sql.Int, id)
          .input('idIdioma', sql.Int, idioma.idIdioma)
          .input('idINivel', sql.Int, idioma.idINivel)
          .query('INSERT INTO idiomasProyecto (idProyecto, idIdioma, idINivel) VALUES (@idProyecto, @idIdioma, @idINivel)');
      }

      await transaction.commit();

      res.json({
        error: false,
        message: 'Idiomas actualizadas exitosamente'
      });
    } catch (err) {
      await transaction.rollback();
      throw err;
    }
  } catch (err) {
    console.error('Error en updateIdiomas:', err);
    res.status(500).json({ error: true, message: 'Error al actualizar idiomas' });
  }
};

const aprobarProyecto = async (req, res) => {
  try {
    const { id } = req.params;
    const pool = await getConnection();

    console.log('ID del proyecto a aprobar:', id);
    console.log('ID del admin que aprueba:', req.admin?.idAdmin);

    // Verificar si el proyecto existe y obtener el idUsuario
    const checkProyecto = await pool.request()
      .input('idProyecto', sql.Int, id)
      .query('SELECT idProyecto, idAdmin, idUsuario FROM proyectos WHERE idProyecto = @idProyecto');

    if (checkProyecto.recordset.length === 0) {
      return res.status(404).json({ error: true, message: 'Proyecto no encontrado' });
    }

    const proyecto = checkProyecto.recordset[0];
    console.log('Proyecto encontrado:', proyecto);

    // Verificar que sea proyecto de usuario (sin idAdmin)
    if (proyecto.idAdmin !== null) {
      return res.status(400).json({ error: true, message: 'Este proyecto ya fue aprobado' });
    }

    // Verificar que tenga idUsuario
    if (!proyecto.idUsuario) {
      return res.status(400).json({ error: true, message: 'Proyecto no tiene usuario asociado' });
    }

    const transaction = pool.transaction();
    
    try {
      await transaction.begin();

      // Aprobar proyecto
      const updateResult = await transaction.request()
        .input('idProyecto', sql.Int, id)
        .input('idAdmin', sql.Int, req.admin.idAdmin)
        .query(`
          UPDATE proyectos 
          SET idAdmin = @idAdmin, estado = 1, fechaActualizado = SYSUTCDATETIME()
          WHERE idProyecto = @idProyecto
        `);

      console.log('Proyecto aprobado, filas afectadas:', updateResult.rowsAffected);

      // Crear notificación para el usuario
      await transaction.request()
        .input('idUsuario', sql.Int, proyecto.idUsuario)
        .input('idProyecto', sql.Int, id)
        .input('titulo', sql.NVarChar, 'Proyecto Aprobado!')
        .input('cuerpo', sql.NVarChar, 'Tu proyecto "' + proyecto.nombre + '" ha sido propuesto ha sido aprobado exitosamente.')
        .input('estaLeida', sql.Bit, 0)
        .query(`
          INSERT INTO notificaciones (idUsuario, idProyecto, titulo, cuerpo, estaLeida, fechaCreación)
          VALUES (@idUsuario, @idProyecto, @titulo, @cuerpo, @estaLeida, SYSUTCDATETIME())
        `);

      await transaction.commit();

      console.log('Notificación creada para el usuario:', proyecto.idUsuario);

      res.json({
        error: false,
        message: 'Proyecto aprobado exitosamente'
      });
    } catch (err) {
      await transaction.rollback();
      throw err;
    }
  } catch (err) {
    console.error('Error en aprobarProyecto:', err);
    res.status(500).json({ error: true, message: 'Error al aprobar proyecto' });
  }
};

module.exports = {
  getAll,
  getById,
  getModalidades,
  getCarreras,
  getHabilidades,
  getIdiomas,
  getNivelesIdioma,
  create,
  update,
  toggleEstado,
  delete: deleteProyecto,
  updateCarreras,
  updateHabilidades,
  updateIdiomas,
  aprobarProyecto
};