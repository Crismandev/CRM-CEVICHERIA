package com.cevicheria.pos.domain;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.util.Objects;

@Entity
@Table(name = "Insumo", schema = "dbo")
public class Insumo {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "idInsumo")
    private Integer idInsumo;

    @Column(name = "nombreInsumo", nullable = false, length = 120)
    private String nombreInsumo;

    @Column(name = "stockActual", nullable = false, precision = 12, scale = 3)
    private BigDecimal stockActual;

    @Column(name = "stockMinimo", nullable = false, precision = 12, scale = 3)
    private BigDecimal stockMinimo;

    @Column(name = "unidadMedida", nullable = false, length = 20)
    private String unidadMedida; // 'g', 'kg', 'unidad', 'ml', 'l'

    @Column(name = "costoUnitario", nullable = false, precision = 10, scale = 4)
    private BigDecimal costoUnitario = BigDecimal.ZERO;

    public Insumo() {}

    public Insumo(Integer idInsumo, String nombreInsumo, BigDecimal stockActual, BigDecimal stockMinimo, String unidadMedida, BigDecimal costoUnitario) {
        this.idInsumo = idInsumo;
        this.nombreInsumo = nombreInsumo;
        this.stockActual = stockActual;
        this.stockMinimo = stockMinimo;
        this.unidadMedida = unidadMedida;
        this.costoUnitario = costoUnitario;
    }

    public Integer getIdInsumo() { return idInsumo; }
    public void setIdInsumo(Integer idInsumo) { this.idInsumo = idInsumo; }

    public String getNombreInsumo() { return nombreInsumo; }
    public void setNombreInsumo(String nombreInsumo) { this.nombreInsumo = nombreInsumo; }

    public BigDecimal getStockActual() { return stockActual; }
    public void setStockActual(BigDecimal stockActual) { this.stockActual = stockActual; }

    public BigDecimal getStockMinimo() { return stockMinimo; }
    public void setStockMinimo(BigDecimal stockMinimo) { this.stockMinimo = stockMinimo; }

    public String getUnidadMedida() { return unidadMedida; }
    public void setUnidadMedida(String unidadMedida) { this.unidadMedida = unidadMedida; }

    public BigDecimal getCostoUnitario() { return costoUnitario; }
    public void setCostoUnitario(BigDecimal costoUnitario) { this.costoUnitario = costoUnitario; }

    public boolean isCritico() {
        return stockActual != null && stockMinimo != null && stockActual.compareTo(stockMinimo) <= 0;
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof Insumo that)) return false;
        return Objects.equals(idInsumo, that.idInsumo);
    }

    @Override
    public int hashCode() { return Objects.hash(idInsumo); }
}
