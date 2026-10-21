-- ==============================================================================
-- SISTEMA POS CEVICHERÍA EL PUERTO - MIGRACIÓN V1: ESQUEMA RELACIONAL
-- Motor: Microsoft SQL Server 2022
-- ==============================================================================

-- 1. Tabla: Usuario
IF OBJECT_ID('dbo.Usuario', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.Usuario (
        idUsuario INT IDENTITY(1,1) NOT NULL,
        nombre NVARCHAR(100) NOT NULL,
        email NVARCHAR(150) NOT NULL,
        clave NVARCHAR(255) NOT NULL,
        rol NVARCHAR(20) NOT NULL,
        activo BIT NOT NULL DEFAULT 1,
        CONSTRAINT PK_Usuario PRIMARY KEY CLUSTERED (idUsuario),
        CONSTRAINT UQ_Usuario_Email UNIQUE (email),
        CONSTRAINT CK_Usuario_Rol CHECK (rol IN ('ADMINISTRADOR', 'CAJERO', 'MOZO'))
    );
END;

-- 2. Tabla: Mesa
IF OBJECT_ID('dbo.Mesa', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.Mesa (
        idMesa INT IDENTITY(1,1) NOT NULL,
        numero INT NOT NULL,
        nombre NVARCHAR(50) NOT NULL,
        capacidad INT NOT NULL,
        estado NVARCHAR(20) NOT NULL DEFAULT 'LIBRE',
        atendidoPor INT NULL,
        CONSTRAINT PK_Mesa PRIMARY KEY CLUSTERED (idMesa),
        CONSTRAINT UQ_Mesa_Numero UNIQUE (numero),
        CONSTRAINT CK_Mesa_Estado CHECK (estado IN ('LIBRE', 'OCUPADA', 'EN_COBRANZA')),
        CONSTRAINT FK_Mesa_Usuario FOREIGN KEY (atendidoPor) REFERENCES dbo.Usuario(idUsuario)
    );
END;

-- 3. Tabla: Producto
IF OBJECT_ID('dbo.Producto', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.Producto (
        idProducto INT IDENTITY(1,1) NOT NULL,
        nombre NVARCHAR(120) NOT NULL,
        precio DECIMAL(10,2) NOT NULL,
        disponible BIT NOT NULL DEFAULT 1,
        categoria NVARCHAR(50) NOT NULL,
        CONSTRAINT PK_Producto PRIMARY KEY CLUSTERED (idProducto),
        CONSTRAINT CK_Producto_Precio CHECK (precio >= 0)
    );
END;

-- 4. Tabla: Insumo
IF OBJECT_ID('dbo.Insumo', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.Insumo (
        idInsumo INT IDENTITY(1,1) NOT NULL,
        nombreInsumo NVARCHAR(120) NOT NULL,
        stockActual DECIMAL(12,3) NOT NULL,
        stockMinimo DECIMAL(12,3) NOT NULL,
        unidadMedida NVARCHAR(20) NOT NULL,
        costoUnitario DECIMAL(10,4) NOT NULL DEFAULT 0.0000,
        CONSTRAINT PK_Insumo PRIMARY KEY CLUSTERED (idInsumo),
        CONSTRAINT CK_Insumo_StockActual CHECK (stockActual >= 0),
        CONSTRAINT CK_Insumo_StockMinimo CHECK (stockMinimo >= 0),
        CONSTRAINT CK_Insumo_Unidad CHECK (unidadMedida IN ('g', 'kg', 'unidad', 'ml', 'l'))
    );
END;

-- 5. Tabla: Receta
IF OBJECT_ID('dbo.Receta', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.Receta (
        idReceta INT IDENTITY(1,1) NOT NULL,
        idProducto INT NOT NULL,
        idInsumo INT NOT NULL,
        cantidadRequerida DECIMAL(12,3) NOT NULL,
        CONSTRAINT PK_Receta PRIMARY KEY CLUSTERED (idReceta),
        CONSTRAINT UQ_Receta_Prod_Ins UNIQUE (idProducto, idInsumo),
        CONSTRAINT CK_Receta_Cantidad CHECK (cantidadRequerida > 0),
        CONSTRAINT FK_Receta_Producto FOREIGN KEY (idProducto) REFERENCES dbo.Producto(idProducto) ON DELETE CASCADE,
        CONSTRAINT FK_Receta_Insumo FOREIGN KEY (idInsumo) REFERENCES dbo.Insumo(idInsumo)
    );
END;

-- 6. Tabla: TurnoCaja
IF OBJECT_ID('dbo.TurnoCaja', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.TurnoCaja (
        idTurno INT IDENTITY(1,1) NOT NULL,
        idUsuario INT NOT NULL,
        fechaApertura DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
        montoApertura DECIMAL(10,2) NOT NULL DEFAULT 0.00,
        fechaCierre DATETIME2 NULL,
        montoEsperado DECIMAL(10,2) NULL,
        montoContado DECIMAL(10,2) NULL,
        diferencia DECIMAL(10,2) NULL,
        estado NVARCHAR(20) NOT NULL DEFAULT 'ABIERTO',
        CONSTRAINT PK_TurnoCaja PRIMARY KEY CLUSTERED (idTurno),
        CONSTRAINT CK_TurnoCaja_Estado CHECK (estado IN ('ABIERTO', 'CERRADO')),
        CONSTRAINT FK_TurnoCaja_Usuario FOREIGN KEY (idUsuario) REFERENCES dbo.Usuario(idUsuario)
    );
END;

-- 7. Tabla: Pedido
IF OBJECT_ID('dbo.Pedido', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.Pedido (
        idPedido INT IDENTITY(1,1) NOT NULL,
        idMesa INT NOT NULL,
        idUsuario INT NOT NULL,
        fechaHora DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
        estado NVARCHAR(20) NOT NULL DEFAULT 'ABIERTO',
        total DECIMAL(10,2) NOT NULL DEFAULT 0.00,
        CONSTRAINT PK_Pedido PRIMARY KEY CLUSTERED (idPedido),
        CONSTRAINT CK_Pedido_Estado CHECK (estado IN ('ABIERTO', 'ENVIADO_COCINA', 'EN_COBRANZA', 'PAGADO', 'ANULADO')),
        CONSTRAINT FK_Pedido_Mesa FOREIGN KEY (idMesa) REFERENCES dbo.Mesa(idMesa),
        CONSTRAINT FK_Pedido_Usuario FOREIGN KEY (idUsuario) REFERENCES dbo.Usuario(idUsuario)
    );
END;

-- 8. Tabla: DetallePedido
IF OBJECT_ID('dbo.DetallePedido', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.DetallePedido (
        idDetalle INT IDENTITY(1,1) NOT NULL,
        idPedido INT NOT NULL,
        idProducto INT NOT NULL,
        cantidad INT NOT NULL,
        precioUnitario DECIMAL(10,2) NOT NULL,
        notasEspeciales NVARCHAR(250) NULL,
        estadoCocina NVARCHAR(20) NOT NULL DEFAULT 'PENDIENTE',
        CONSTRAINT PK_DetallePedido PRIMARY KEY CLUSTERED (idDetalle),
        CONSTRAINT CK_Detalle_Cantidad CHECK (cantidad > 0),
        CONSTRAINT CK_Detalle_EstadoCocina CHECK (estadoCocina IN ('PENDIENTE', 'EN_PREPARACION', 'LISTO', 'ENTREGADO')),
        CONSTRAINT FK_Detalle_Pedido FOREIGN KEY (idPedido) REFERENCES dbo.Pedido(idPedido) ON DELETE CASCADE,
        CONSTRAINT FK_Detalle_Producto FOREIGN KEY (idProducto) REFERENCES dbo.Producto(idProducto)
    );
END;

-- 9. Tabla: SerieComprobante (Control Atómico de Correlativos)
IF OBJECT_ID('dbo.SerieComprobante', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.SerieComprobante (
        tipo NVARCHAR(20) NOT NULL,
        serie NVARCHAR(10) NOT NULL,
        ultimoCorrelativo INT NOT NULL DEFAULT 0,
        CONSTRAINT PK_SerieComprobante PRIMARY KEY CLUSTERED (tipo)
    );
END;

-- 10. Tabla: ComprobantePago
IF OBJECT_ID('dbo.ComprobantePago', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.ComprobantePago (
        idComprobante INT IDENTITY(1,1) NOT NULL,
        idPedido INT NOT NULL,
        idTurno INT NULL,
        tipoComprobante NVARCHAR(20) NOT NULL,
        serieCorrelativo NVARCHAR(30) NOT NULL,
        documentoCliente NVARCHAR(11) NULL,
        montoTotal DECIMAL(10,2) NOT NULL,
        igv DECIMAL(10,2) NOT NULL,
        subtotal DECIMAL(10,2) NOT NULL,
        metodoPago NVARCHAR(20) NOT NULL,
        montoRecibido DECIMAL(10,2) NOT NULL,
        vuelto DECIMAL(10,2) NOT NULL DEFAULT 0.00,
        xmlUbl NVARCHAR(MAX) NULL,
        estado NVARCHAR(20) NOT NULL DEFAULT 'EMITIDO',
        fechaEmision DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
        CONSTRAINT PK_ComprobantePago PRIMARY KEY CLUSTERED (idComprobante),
        CONSTRAINT UQ_Comprobante_SerieCorrelativo UNIQUE (serieCorrelativo),
        CONSTRAINT CK_Comprobante_Tipo CHECK (tipoComprobante IN ('TICKET', 'BOLETA', 'FACTURA')),
        CONSTRAINT CK_Comprobante_Metodo CHECK (metodoPago IN ('EFECTIVO', 'YAPE', 'PLIN', 'TARJETA')),
        CONSTRAINT CK_Comprobante_Estado CHECK (estado IN ('EMITIDO', 'ANULADO')),
        CONSTRAINT FK_Comprobante_Pedido FOREIGN KEY (idPedido) REFERENCES dbo.Pedido(idPedido),
        CONSTRAINT FK_Comprobante_Turno FOREIGN KEY (idTurno) REFERENCES dbo.TurnoCaja(idTurno)
    );
END;

-- 11. Tabla: MovimientoInventario (Auditoría de Descuentos/Reposiciones)
IF OBJECT_ID('dbo.MovimientoInventario', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.MovimientoInventario (
        idMov INT IDENTITY(1,1) NOT NULL,
        idInsumo INT NOT NULL,
        idPedido INT NULL,
        tipo NVARCHAR(20) NOT NULL,
        cantidad DECIMAL(12,3) NOT NULL,
        fecha DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
        motivo NVARCHAR(200) NULL,
        CONSTRAINT PK_MovimientoInventario PRIMARY KEY CLUSTERED (idMov),
        CONSTRAINT CK_Movimiento_Tipo CHECK (tipo IN ('VENTA', 'ANULACION', 'AJUSTE', 'COMPRA')),
        CONSTRAINT FK_Movimiento_Insumo FOREIGN KEY (idInsumo) REFERENCES dbo.Insumo(idInsumo),
        CONSTRAINT FK_Movimiento_Pedido FOREIGN KEY (idPedido) REFERENCES dbo.Pedido(idPedido)
    );
END;

-- Índices para optimización de consultas frecuentes
CREATE NONCLUSTERED INDEX IX_Pedido_Fecha_Estado ON dbo.Pedido(fechaHora, estado);
CREATE NONCLUSTERED INDEX IX_Comprobante_Fecha_Metodo ON dbo.ComprobantePago(fechaEmision, metodoPago);
CREATE NONCLUSTERED INDEX IX_Detalle_Pedido_Cocina ON dbo.DetallePedido(idPedido, estadoCocina);
CREATE NONCLUSTERED INDEX IX_Insumo_StockCritico ON dbo.Insumo(stockActual, stockMinimo);
