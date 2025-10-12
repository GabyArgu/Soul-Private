FROM node:18-alpine

WORKDIR /app

# Copiar archivos de dependencias
COPY package*.json ./

# Instalar dependencias
RUN npm ci --only=production

# Copiar el código de la aplicación
COPY . .

# Exponer el puerto de la API 
EXPOSE 5000

# Comando para iniciar la aplicación
CMD ["node", "server.js"]
