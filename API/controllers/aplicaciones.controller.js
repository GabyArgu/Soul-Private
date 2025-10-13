const { getConnection, sql } = require('../config/database');

const getAll = async (req, res) => {
  try {
    const pool = await getConnection();

    let request = pool.request();

    const result = await request.query(`
      SELECT 
          a.idAplicacion,
          -- Información principal del usuario
          u.idUsuario,
          u.nombreCompleto AS usuario,
          u.carnet,
          u.email,
          u.telefono,
          c.nombre as carrera,
          -- Información principal del proyecto
          p.idProyecto,
          p.nombre AS proyecto,
          p.horasServicio,
          i.nombre AS institucion,
          -- Estado de la aplicación
          a.idEstado,
          e.nombre AS estado,
          -- Fechas importantes
          a.enviadoEn,
          a.revisadoEn,
          a.aceptadoEn,
          a.rechazadoEn,
          a.finalizadoEn,
          a.urlCartaAceptacion
      FROM aplicaciones a
      INNER JOIN usuarios u ON a.idUsuario = u.idUsuario
      INNER JOIN proyectos p ON a.idProyecto = p.idProyecto
      INNER JOIN instituciones i ON p.idInstitucion = i.idInstitucion
      INNER JOIN estadosAplicacion e ON a.idEstado = e.idEstado
      INNER JOIN carreras c ON u.idCarrera = c.idCarrera
      ORDER BY a.enviadoEn DESC;
    `);

    res.json({
      error: false,
      data: result.recordset,
    });
  } catch (err) {
    console.error('Error en getAll:', err);
    res.status(500).json({ error: true, message: 'Error al obtener aplicaciones' });
  }
};

const cambiarEstado = async (req, res) => {
  try {
    const { idAplicacion } = req.params;
    const { idUsuario, idProyecto, nuevoIdEstado, proyecto } = req.body;

    const pool = await getConnection();

    let cambiarFecha;

    if (nuevoIdEstado === 2) {
      cambiarFecha = 'revisadoEn';
    } else if (nuevoIdEstado === 3) {
      cambiarFecha = 'aceptadoEn';
    } else if (nuevoIdEstado === 4) {
      cambiarFecha = 'rechazadoEn';
    } else if (nuevoIdEstado === 5) {
      cambiarFecha = 'finalizadoEn';
    }

    const transaction = pool.transaction();

    try {
      await transaction.begin();

      const updateEstado = await transaction.request()
        .input('idAplicacion', sql.Int, idAplicacion)
        .input('nuevoIdEstado', sql.Int, nuevoIdEstado)
        .query(`
            UPDATE aplicaciones 
            SET idEstado = @nuevoIdEstado,
            ${cambiarFecha} = SYSUTCDATETIME()
            OUTPUT INSERTED.idEstado
            WHERE idAplicacion = @idAplicacion
      `);

      if (updateEstado.rowsAffected === 0) {
        return res.status(404).json({ error: true, message: 'Aplicación no encontrada' });
      }

      let mensaje = '';
      if (nuevoIdEstado === 2) {
        mensaje = 'revisado';
      } else if (nuevoIdEstado === 3) {
        mensaje = 'aprobado';
      } else if (nuevoIdEstado === 4) {
        mensaje = 'rechazado';
      }

      if (nuevoIdEstado !== 5) {
        await transaction.request()
          .input('idUsuario', sql.Int, idUsuario)
          .input('idProyecto', sql.Int, idProyecto)
          .input('idAplicacion', sql.Int, idAplicacion)
          .input('titulo', sql.NVarChar, '¡Revisa tu aplicación!')
          .input('cuerpo', sql.NVarChar, 'Tu proyecto "' + proyecto + '" ha sido ' + mensaje + '.')
          .input('estaLeida', sql.Bit, 0)
          .query(`
          INSERT INTO notificaciones (idUsuario, idProyecto, idAplicacion, titulo, cuerpo, estaLeida, fechaCreación)
          VALUES (@idUsuario, @idProyecto, @idAplicacion, @titulo, @cuerpo, @estaLeida, SYSUTCDATETIME())
        `);
      }

      await transaction.commit();

      res.json({
        error: false,
        message: 'Estado actualizado exitosamente',
      });
    } catch (err) {
      await transaction.rollback();
      throw err;
    }
  } catch (err) {
    console.error('Error en cambiarEstado:', err);
    res.status(500).json({ error: true, message: 'Error al actualizar estado' });
  }
};

module.exports = {
  getAll,
  cambiarEstado
};