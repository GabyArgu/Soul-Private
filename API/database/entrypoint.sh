#!/bin/bash

# Iniciar SQL Server en segundo plano
/opt/mssql/bin/sqlservr &

# Esperar a que SQL Server esté completamente listo
echo "Esperando a que SQL Server inicie..."

# Detectar la ruta correcta de sqlcmd
if [ -f /opt/mssql-tools18/bin/sqlcmd ]; then
    SQLCMD="/opt/mssql-tools18/bin/sqlcmd -C"
elif [ -f /opt/mssql-tools/bin/sqlcmd ]; then
    SQLCMD="/opt/mssql-tools/bin/sqlcmd"
else
    echo "Error: sqlcmd no encontrado"
    exit 1
fi

# Esperar hasta que SQL Server responda (máximo 90 segundos)
for i in {1..90}; do
    $SQLCMD -S localhost -U sa -P $SA_PASSWORD -Q "SELECT 1" &> /dev/null
    if [ $? -eq 0 ]; then
        echo "SQL Server está listo después de $i segundos"
        break
    fi
    echo "Esperando... intento $i/90"
    sleep 1
done

# Verificar si SQL Server está realmente listo
$SQLCMD -S localhost -U sa -P $SA_PASSWORD -Q "SELECT 1" &> /dev/null
if [ $? -ne 0 ]; then
    echo "Error: SQL Server no respondió después de 90 segundos"
    exit 1
fi

# Ejecutar el script de inicialización
echo "Ejecutando script de inicialización..."
$SQLCMD -S localhost -U sa -P $SA_PASSWORD -i /docker-entrypoint-initdb.d/init.sql

if [ $? -eq 0 ]; then
    echo "✓ Script de inicialización ejecutado exitosamente"
else
    echo "✗ Error al ejecutar el script de inicialización"
    exit 1
fi

# Mantener el contenedor en ejecución
echo "SQL Server está listo y la base de datos ha sido inicializada"
wait