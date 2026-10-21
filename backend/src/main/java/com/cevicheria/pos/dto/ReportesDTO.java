package com.cevicheria.pos.dto;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

public record ReportesDTO(
        BigDecimal totalVentasHoy,
        Integer totalPedidosCobradosHoy,
        BigDecimal totalEfectivoHoy,
        BigDecimal totalYapePlinHoy,
        BigDecimal totalTarjetaHoy,
        BigDecimal totalAnuladoHoy,
        Integer insumosCriticosCount,
        List<Map<String, Object>> topPlatosVendidos
) {}
