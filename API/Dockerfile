FROM node:22-alpine

#Establece /app como directorio de trabajo
WORKDIR /app        

# Copiar archivos de dependencias
COPY package*.json ./       

# Instalar solo dependencias de producción
RUN npm ci --only=production

# Copiar el código de la aplicación
COPY . .

# Exponer el puerto de la API 
EXPOSE 3000

# Comando para iniciar la aplicación
CMD ["node", "server.js"]