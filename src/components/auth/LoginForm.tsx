// src/components/auth/LoginForm.tsx

import React from 'react';
import { useAuth } from '@/hooks/useAuth'; // Ajusta la ruta si es necesario (asume '@/hooks' o '@/context/useAuth')
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useNavigate } from '@tanstack/react-router'; // Usa el hook de navegación de TanStack

// Importa los componentes de UI de shadcn
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from '@/components/ui/form';

// Esquema de validación: define los requisitos para los campos
const formSchema = z.object({
  carnet: z.string().trim().nonempty({ message: "El carnet es obligatorio." }),
  password: z.string().min(1, { message: "La contraseña es obligatoria." }),
});

// Tipado del formulario inferido de Zod
type LoginFormValues = z.infer<typeof formSchema>;

const LoginForm: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate(); // Hook para navegación programática

  // 1. Inicializar el formulario con react-hook-form
  const form = useForm<LoginFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      carnet: '',
      password: '',
    },
  });

  // 2. Función que se llama al enviar el formulario (y es válido)
  const onSubmit = (values: LoginFormValues) => {
    // Aquí harías la llamada a tu API para autenticar.
    console.log("Datos enviados:", values);

    // Si la autenticación API es exitosa:
    const mockToken = 'jwt-mock-token-12345';
    const mockUsername = values.carnet;

    login(mockToken, mockUsername);

    // Redirigir al dashboard (asume que la ruta protegida principal es '/')
    // El router de TanStack se encargará de esto si la lógica de login es asíncrona,
    // pero usamos navigate() aquí para una transición inmediata.
    navigate({ to: '/' });
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6" autoComplete='off'>

        {/* Campo de Carnet */}
        <FormField
          control={form.control}
          name="carnet"
          render={({ field }) => (
            <FormItem>
              <FormControl>
                <Input
                  placeholder="Ingresa tu carnet"
                  {...field}
                  className="h-12 text-lg border-l-8 border-l-warning placeholder:font-bold placeholder:text-gray-400 italic"
                  autoComplete='off'
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Campo de Contraseña */}
        <FormField
          control={form.control}
          name="password"
          render={({ field }) => (
            <FormItem>
              <FormControl>
                <Input
                  type="password"
                  placeholder="Ingresa tu contraseña"
                  {...field}
                  className="h-12 text-lg border-l-8 border-l-primary placeholder:font-bold placeholder:text-gray-400 italic"
                  autoComplete='new-password'
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Botón de Ingresar */}
        <Button
          type="submit"
          disabled={form.formState.isSubmitting}
          className="w-full h-12 text-xl font-bold mt-8 shadow-md"
        >
          {form.formState.isSubmitting ? "Ingresando..." : "Ingresar"}
        </Button>
      </form>
    </Form>
  );
};

export default LoginForm;