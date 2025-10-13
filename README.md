# 🌟 SOUL Admin - Sistema Web Privado de Gestión

![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Node.js](https://img.shields.io/badge/Node.js-43853D?style=for-the-badge&logo=node.js&logoColor=white)
![SQL Server](https://img.shields.io/badge/SQL_Server-CC2927?style=for-the-badge&logo=microsoft-sql-server&logoColor=white)
![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)

---

## 📋 Descripción

**SOUL Admin** es un **sistema web privado** para la gestión interna de proyectos universitarios.  
Permite a administradores y coordinadores gestionar proyectos, usuarios y configuraciones desde un panel web.  

El frontend está desarrollado en **React (Vite)** y el backend en **Node.js**, con base de datos en **SQL Server**.

---

## 🚀 Características Principales

- Gestión completa de proyectos (crear, aprobar, archivar).  
- Administración de usuarios y roles.  
- Dashboard con métricas y estadísticas.  
- Sistema de notificaciones internas.  
- Seguridad mediante JWT y validaciones en frontend y backend.

---

## 🛠️ Tecnologías Utilizadas

### **Frontend (React)**
- React + Vite  
- React Router  
- Axios  
- Tailwind CSS / NativeWind (opcional)  
- Context API para manejo de estado

### **Backend (Node.js / Express)**
- Node.js + Express  
- SQL Server (mssql)  
- Sequelize o TypeORM (opcional)  
- JWT para autenticación  
- Validaciones y seguridad

---

## ⚙️ Arquitectura General

```text
Frontend (React - Vite)
        │
        ▼
Backend (Node.js + Express - API/)
        │
        ▼
Base de Datos (SQL Server)
```

---

## 📦 Instalación y Ejecución

### 🧾 Prerrequisitos
Asegúrate de tener instalado:

- Node.js 18+  
- npm o yarn  
- SQL Server (local o remoto)  

---

### 🔹 1. Clonar el Repositorio
```bash
git clone https://github.com/GabyArgu/Soul-Private
cd soul-admin
```

---

### 🔹 2. Configurar Variables de Entorno

#### 🖥️ Backend (`API/.env`)
```env
DB_HOST=localhost
DB_USER=sa
DB_PASSWORD=tu_password
DB_NAME=soul_admin
JWT_SECRET=tu_secreto_jwt
PORT=4000
```


### 🔹 3. Instalar Dependencias

```bash
# Backend
cd API
npm install

# Frontend
cd ../
npm install
```

---

### 🔹 4. Ejecutar la Aplicación (modo local)

#### 🧩 Backend
```bash
cd API
npm run dev
```

#### 📱 Frontend (en otra terminal)
```bash
npm run dev
```

Luego abre la URL que indica Vite (por defecto `http://localhost:5173`) en tu navegador.

---

## 👤 Credenciales de Prueba

```text
Usuario: MB230496
Contraseña: 12345678
```

---

## 🔐 Seguridad

- Autenticación con JWT  
- Validación de entradas en frontend y backend  
- Hash de contraseñas con **bcrypt**  
- Protección contra inyección SQL  
- Configuración de CORS segura

---

## 📊 Módulos Principales

- 🎯 Gestión de Proyectos  
- 🏫 Gestión de Instituciones  
- 📚 Gestión Académica (Carreras, Habilidades, Idiomas)  
- 🔔 Sistema de Notificaciones  
- 🔐 Roles y Permisos de Usuario

---

## 💻 Enlace del Proyecto

📦 [Repositorio SOUL Admin en GitHub](https://github.com/GabyArgu/Soul-Private)

---

## 👥 Equipo de Desarrollo

| Integrante        | Rol        | Responsabilidad                            |
|-------------------|------------|---------------------------------------------|
| Gabriela Méndez   | Frontend   | Desarrollo de interfaz y diseño UI         |
| Milton Flores     | Backend    | API REST, base de datos y lógica de negocio|

---

## 🧠 Lecciones Aprendidas

- Integración de React (Vite) con API REST en Node.js.  
- Conexión segura y eficiente con SQL Server.  
- Manejo de autenticación JWT y roles de usuario.  
- Buenas prácticas en organización y documentación de proyectos.

---

## 📘 Licencia

Este proyecto está bajo la licencia **MIT**.  
Puedes usarlo, modificarlo y distribuirlo libremente dando crédito a los autores.
