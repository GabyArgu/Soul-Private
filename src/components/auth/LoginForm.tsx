// src/components/auth/LoginForm.tsx

import React, { useState } from 'react';
import { useAuth } from '@/hooks/useAuth'; // Ajusta la ruta si es necesario (asume '@/hooks' o '@/context/useAuth')
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useNavigate, useSearch } from '@tanstack/react-router'; // Usa el hook de navegación de TanStack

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
  const navigate = useNavigate();
  const search = useSearch({ from: '/login' });
  const [error, setError] = useState('');

  // 1. Inicializar el formulario con react-hook-form
  const form = useForm<LoginFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      carnet: '',
      password: '',
    },
  });

  // 2. Función que se llama al enviar el formulario (y es válido)
  const onSubmit = async (values: LoginFormValues) => {
    setError('');

    try {
      const response = await fetch('http://localhost:3000/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
        credentials: 'include' // ← Importante para recibir cookies
      });

      const data = await response.json();

      if (!response.ok) throw new Error(data.message || 'Error en el login');
      if (data.error) throw new Error(data.message);

      // Solo pasamos userData, no token
      login(data.data.admin);
      const redirectTo = search.redirect || '/dashboard'; 
      navigate({ to: redirectTo });

    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error de conexión');
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6" autoComplete='off'>

        {error && (
          <div className="bg-destructive/15 text-destructive p-3 rounded-md text-sm">
            {error}
          </div>
        )}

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