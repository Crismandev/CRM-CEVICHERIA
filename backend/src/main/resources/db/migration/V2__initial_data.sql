-- ==============================================================================
-- SISTEMA POS CEVICHERÍA EL PUERTO - MIGRACIÓN V2: DATOS SEMILLA MAESTROS
-- Motor: Microsoft SQL Server 2022
-- ==============================================================================

-- 1. Control de Series de Comprobantes de Pago
MERGE dbo.SerieComprobante AS target
USING (VALUES 
    ('TICKET', 'T001', 0),
    ('BOLETA', 'B001', 0),
    ('FACTURA', 'F001', 0)
) AS source (tipo, serie, ultimoCorrelativo)
ON (target.tipo = source.tipo)
WHEN NOT MATCHED THEN
    INSERT (tipo, serie, ultimoCorrelativo)
    VALUES (source.tipo, source.serie, source.ultimoCorrelativo);

-- 2. Usuarios Base del Sistema POS (Roles RBAC)
-- Claves: Admin123*, Cajero123*, Mozo123*
IF NOT EXISTS (SELECT 1 FROM dbo.Usuario WHERE email = 'admin@elpuerto.com')
BEGIN
    INSERT INTO dbo.Usuario (nombre, email, clave, rol, activo)
    VALUES ('Cristhian Mantilla (Admin)', 'admin@elpuerto.com', '$2a$12$TcTJLJfgOh8YPlkBrSpOPOC2/aapGQYLq8nMQrSzgPQ7wuShldTmC', 'ADMINISTRADOR', 1);
END;

IF NOT EXISTS (SELECT 1 FROM dbo.Usuario WHERE email = 'cajero@elpuerto.com')
BEGIN
    INSERT INTO dbo.Usuario (nombre, email, clave, rol, activo)
    VALUES ('David Anton (Cajero)', 'cajero@elpuerto.com', '$2a$12$H4Uj3ErS1b5CFk101FFOLuuprOxGGlj3af0cd06s/RrqNa9nvJrMa', 'CAJERO', 1);
END;

IF NOT EXISTS (SELECT 1 FROM dbo.Usuario WHERE email = 'mozo@elpuerto.com')
BEGIN
    INSERT INTO dbo.Usuario (nombre, email, clave, rol, activo)
    VALUES ('Christian Porras (Mozo)', 'mozo@elpuerto.com', '$2a$12$4/AZzMhw0XiB2iv4/YAc6eCv2VMCJ6WzXa2TE5srR1gwTa32CjsBy', 'MOZO', 1);
END;

-- 3. Topología de Salón: 22 Mesas / 88 Comensales (Capacidad 4 por mesa)
DECLARE @m INT = 1;
WHILE @m <= 22
BEGIN
    IF NOT EXISTS (SELECT 1 FROM dbo.Mesa WHERE numero = @m)
    BEGIN
        INSERT INTO dbo.Mesa (numero, nombre, capacidad, estado, atendidoPor)
        VALUES (@m, CONCAT('Mesa ', @m), 4, 'LIBRE', NULL);
    END;
    SET @m = @m + 1;
END;

-- 4. Insumos de Cocina y Materia Prima Pesquera (≥ 16 insumos)
IF NOT EXISTS (SELECT 1 FROM dbo.Insumo)
BEGIN
    INSERT INTO dbo.Insumo (nombreInsumo, stockActual, stockMinimo, unidadMedida, costoUnitario) VALUES
    ('Filete de Corvina Fresco', 25000.000, 5000.000, 'g', 0.0420),        -- 25 kg
    ('Filete de Lenguado Fresco', 15000.000, 3000.000, 'g', 0.0650),       -- 15 kg
    ('Calamar Fresco Limpio', 20000.000, 4000.000, 'g', 0.0250),           -- 20 kg
    ('Langostinos Desvenados', 12000.000, 2500.000, 'g', 0.0480),          -- 12 kg
    ('Pulpo Precocido', 8000.000, 1500.000, 'g', 0.0550),                  -- 8 kg
    ('Conchas de Abanico', 100.000, 20.000, 'unidad', 1.8000),             -- 100 un
    ('Limon Sutil Seleccionado', 30000.000, 6000.000, 'g', 0.0060),        -- 30 kg
    ('Cebolla Roja Picada', 25000.000, 5000.000, 'g', 0.0035),            -- 25 kg
    ('Aji Limo Picado', 4000.000, 800.000, 'g', 0.0150),                   -- 4 kg
    ('Culantro Fresco Picado', 3000.000, 600.000, 'g', 0.0080),            -- 3 kg
    ('Camote Glaseado', 150.000, 30.000, 'unidad', 0.8000),                -- 150 porciones
    ('Choclo Desgranado Cocido', 18000.000, 3500.000, 'g', 0.0090),       -- 18 kg
    ('Maiz Cancha Serrana', 12000.000, 2000.000, 'g', 0.0075),            -- 12 kg
    ('Yuca Sancochada', 22000.000, 4000.000, 'g', 0.0045),                 -- 22 kg
    ('Arroz Cocido Especial', 35000.000, 7000.000, 'g', 0.0030),           -- 35 kg
    ('Maiz Morado Seco', 10000.000, 2000.000, 'g', 0.0085),               -- 10 kg
    ('Esencia de Chicha Morada', 50000.000, 8000.000, 'ml', 0.0040);       -- 50 litros
END;

-- 5. Catálogo Gastronómico de Productos (≥ 22 productos)
IF NOT EXISTS (SELECT 1 FROM dbo.Producto)
BEGIN
    INSERT INTO dbo.Producto (nombre, precio, disponible, categoria) VALUES
    ('Ceviche Clasico de Corvina', 32.00, 1, 'Ceviches'),
    ('Ceviche Mixto Tradicional', 36.00, 1, 'Ceviches'),
    ('Ceviche de Lenguado Exclusivo', 42.00, 1, 'Ceviches'),
    ('Leche de Tigre Marina', 18.00, 1, 'Entradas'),
    ('Chicharron de Calamar Crocante', 28.00, 1, 'Entradas'),
    ('Chicharron de Pescado', 26.00, 1, 'Entradas'),
    ('Causa Limena con Pulpa de Cangrejo', 24.00, 1, 'Entradas'),
    ('Tequenos Marinos con Salsa Guacamole (8 und)', 20.00, 1, 'Entradas'),
    ('Choritos a la Chalaca (6 und)', 19.00, 1, 'Entradas'),
    ('Arroz con Mariscos a la Portada', 34.00, 1, 'Platos de Fondo'),
    ('Chaufa Marino con Pescado y Mariscos', 32.00, 1, 'Platos de Fondo'),
    ('Jalea Mixta Familiar El Puerto', 45.00, 1, 'Platos de Fondo'),
    ('Parihuela Especial Concentrada', 38.00, 1, 'Platos de Fondo'),
    ('Sudado de Corvina al Vino Blanco', 39.00, 1, 'Platos de Fondo'),
    ('Tiradito Tradicional en Crema de Aji Amarillo', 34.00, 1, 'Ceviches'),
    ('Chicha Morada Artesanal - Jarra 1L', 14.00, 1, 'Bebidas'),
    ('Chicha Morada - Vaso 350ml', 5.00, 1, 'Bebidas'),
    ('Limonada Frozen Natural - Jarra 1L', 15.00, 1, 'Bebidas'),
    ('Cerveza Pilsen Callao 620ml', 11.00, 1, 'Bebidas'),
    ('Cerveza Cusquena Dorada 620ml', 12.00, 1, 'Bebidas'),
    ('Inca Kola Sabor Original 500ml', 6.00, 1, 'Bebidas'),
    ('Coca Cola Original 500ml', 6.00, 1, 'Bebidas'),
    ('Suspiro a la Limena Porteno', 12.00, 1, 'Postres'),
    ('Crema Volteada Casera', 10.00, 1, 'Postres');
END;

-- 6. Recetas Parametrizadas (Asociación Plato -> Insumo con descuento atómico)
IF NOT EXISTS (SELECT 1 FROM dbo.Receta)
BEGIN
    DECLARE @pCevClas INT = (SELECT idProducto FROM dbo.Producto WHERE nombre = 'Ceviche Clasico de Corvina');
    DECLARE @pCevMixt INT = (SELECT idProducto FROM dbo.Producto WHERE nombre = 'Ceviche Mixto Tradicional');
    DECLARE @pCevLeng INT = (SELECT idProducto FROM dbo.Producto WHERE nombre = 'Ceviche de Lenguado Exclusivo');
    DECLARE @pLecheTig INT = (SELECT idProducto FROM dbo.Producto WHERE nombre = 'Leche de Tigre Marina');
    DECLARE @pChichCal INT = (SELECT idProducto FROM dbo.Producto WHERE nombre = 'Chicharron de Calamar Crocante');
    DECLARE @pArrozMar INT = (SELECT idProducto FROM dbo.Producto WHERE nombre = 'Arroz con Mariscos a la Portada');
    DECLARE @pJaleaMix INT = (SELECT idProducto FROM dbo.Producto WHERE nombre = 'Jalea Mixta Familiar El Puerto');
    DECLARE @pChichaJar INT = (SELECT idProducto FROM dbo.Producto WHERE nombre = 'Chicha Morada Artesanal - Jarra 1L');

    DECLARE @iCorvina INT = (SELECT idInsumo FROM dbo.Insumo WHERE nombreInsumo = 'Filete de Corvina Fresco');
    DECLARE @iLenguado INT = (SELECT idInsumo FROM dbo.Insumo WHERE nombreInsumo = 'Filete de Lenguado Fresco');
    DECLARE @iCalamar INT = (SELECT idInsumo FROM dbo.Insumo WHERE nombreInsumo = 'Calamar Fresco Limpio');
    DECLARE @iLangostino INT = (SELECT idInsumo FROM dbo.Insumo WHERE nombreInsumo = 'Langostinos Desvenados');
    DECLARE @iPulpo INT = (SELECT idInsumo FROM dbo.Insumo WHERE nombreInsumo = 'Pulpo Precocido');
    DECLARE @iLimon INT = (SELECT idInsumo FROM dbo.Insumo WHERE nombreInsumo = 'Limon Sutil Seleccionado');
    DECLARE @iCebolla INT = (SELECT idInsumo FROM dbo.Insumo WHERE nombreInsumo = 'Cebolla Roja Picada');
    DECLARE @iAjiLimo INT = (SELECT idInsumo FROM dbo.Insumo WHERE nombreInsumo = 'Aji Limo Picado');
    DECLARE @iCamote INT = (SELECT idInsumo FROM dbo.Insumo WHERE nombreInsumo = 'Camote Glaseado');
    DECLARE @iChoclo INT = (SELECT idInsumo FROM dbo.Insumo WHERE nombreInsumo = 'Choclo Desgranado Cocido');
    DECLARE @iYuca INT = (SELECT idInsumo FROM dbo.Insumo WHERE nombreInsumo = 'Yuca Sancochada');
    DECLARE @iArroz INT = (SELECT idInsumo FROM dbo.Insumo WHERE nombreInsumo = 'Arroz Cocido Especial');
    DECLARE @iEsenciaChicha INT = (SELECT idInsumo FROM dbo.Insumo WHERE nombreInsumo = 'Esencia de Chicha Morada');

    -- Receta: Ceviche Clásico de Corvina
    INSERT INTO dbo.Receta (idProducto, idInsumo, cantidadRequerida) VALUES
    (@pCevClas, @iCorvina, 200.000),   -- 200 g corvina
    (@pCevClas, @iLimon, 120.000),     -- 120 g limón
    (@pCevClas, @iCebolla, 60.000),    -- 60 g cebolla
    (@pCevClas, @iAjiLimo, 15.000),    -- 15 g ají limo
    (@pCevClas, @iCamote, 1.000),      -- 1 porción camote
    (@pCevClas, @iChoclo, 50.000);     -- 50 g choclo

    -- Receta: Ceviche Mixto Tradicional
    INSERT INTO dbo.Receta (idProducto, idInsumo, cantidadRequerida) VALUES
    (@pCevMixt, @iCorvina, 120.000),   -- 120 g corvina
    (@pCevMixt, @iCalamar, 50.000),    -- 50 g calamar
    (@pCevMixt, @iLangostino, 40.000), -- 40 g langostinos
    (@pCevMixt, @iPulpo, 30.000),      -- 30 g pulpo
    (@pCevMixt, @iLimon, 130.000),
    (@pCevMixt, @iCebolla, 60.000),
    (@pCevMixt, @iAjiLimo, 15.000),
    (@pCevMixt, @iCamote, 1.000),
    (@pCevMixt, @iChoclo, 50.000);

    -- Receta: Ceviche de Lenguado
    INSERT INTO dbo.Receta (idProducto, idInsumo, cantidadRequerida) VALUES
    (@pCevLeng, @iLenguado, 220.000),
    (@pCevLeng, @iLimon, 120.000),
    (@pCevLeng, @iCebolla, 60.000),
    (@pCevLeng, @iAjiLimo, 15.000),
    (@pCevLeng, @iCamote, 1.000),
    (@pCevLeng, @iChoclo, 50.000);

    -- Receta: Leche de Tigre Marina
    INSERT INTO dbo.Receta (idProducto, idInsumo, cantidadRequerida) VALUES
    (@pLecheTig, @iCorvina, 80.000),
    (@pLecheTig, @iCalamar, 30.000),
    (@pLecheTig, @iLimon, 100.000),
    (@pLecheTig, @iCebolla, 30.000),
    (@pLecheTig, @iChoclo, 40.000);

    -- Receta: Chicharrón de Calamar
    INSERT INTO dbo.Receta (idProducto, idInsumo, cantidadRequerida) VALUES
    (@pChichCal, @iCalamar, 250.000),
    (@pChichCal, @iYuca, 120.000),
    (@pChichCal, @iCebolla, 40.000),
    (@pChichCal, @iLimon, 30.000);

    -- Receta: Arroz con Mariscos
    INSERT INTO dbo.Receta (idProducto, idInsumo, cantidadRequerida) VALUES
    (@pArrozMar, @iArroz, 280.000),
    (@pArrozMar, @iCalamar, 60.000),
    (@pArrozMar, @iLangostino, 50.000),
    (@pArrozMar, @iPulpo, 40.000),
    (@pArrozMar, @iCebolla, 30.000);

    -- Receta: Jalea Mixta Familiar
    INSERT INTO dbo.Receta (idProducto, idInsumo, cantidadRequerida) VALUES
    (@pJaleaMix, @iCorvina, 200.000),
    (@pJaleaMix, @iCalamar, 180.000),
    (@pJaleaMix, @iLangostino, 100.000),
    (@pJaleaMix, @iYuca, 250.000),
    (@pJaleaMix, @iCebolla, 80.000),
    (@pJaleaMix, @iLimon, 60.000);

    -- Receta: Chicha Morada Jarra 1L
    INSERT INTO dbo.Receta (idProducto, idInsumo, cantidadRequerida) VALUES
    (@pChichaJar, @iEsenciaChicha, 1000.000);
END;
