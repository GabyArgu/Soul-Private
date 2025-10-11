import { z } from 'zod'

export const proyectoSchema = z.object({
  nombre: z.string().min(1, 'El nombre es requerido').max(200, 'El nombre no puede tener más de 200 caracteres'),
  descripcion: z.string().max(1000, 'La descripción no puede tener más de 1000 caracteres').optional(),
  idInstitucion: z.string().min(1, 'La institución es requerida'),
  capacidad: z.coerce.number().min(1, 'La capacidad debe ser mayor a 0'),
  horasServicio: z.coerce.number().min(1, 'Las horas de servicio deben ser mayor a 0'),
  fechaInicio: z.string().optional(),
  fechaFin: z.string().optional(),
  idModalidad: z.string().optional(),
  estado: z.boolean().default(true)
})

export type ProyectoFormData = z.infer<typeof proyectoSchema>