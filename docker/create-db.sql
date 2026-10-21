IF NOT EXISTS (SELECT * FROM sys.databases WHERE name = 'cevicheria')
BEGIN
    CREATE DATABASE cevicheria;
    PRINT 'Base de datos cevicheria creada exitosamente.';
END
ELSE
BEGIN
    PRINT 'La base de datos cevicheria ya existe.';
END
GO
