package com.cevicheria.pos.domain;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.util.Objects;

@Entity
@Table(name = "Receta", schema = "dbo", uniqueConstraints = {
    @UniqueConstraint(name = "UQ_Receta_Prod_Ins", columnNames = {"idProducto", "idInsumo"})
})
public class Receta {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "idReceta")
    private Integer idReceta;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "idProducto", nullable = false)
    private Producto producto;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "idInsumo", nullable = false)
    private Insumo insumo;

    @Column(name = "cantidadRequerida", nullable = false, precision = 12, scale = 3)
    private BigDecimal cantidadRequerida;

    public Receta() {}

    public Receta(Integer idReceta, Producto producto, Insumo insumo, BigDecimal cantidadRequerida) {
        this.idReceta = idReceta;
        this.producto = producto;
        this.insumo = insumo;
        this.cantidadRequerida = cantidadRequerida;
    }

    public Integer getIdReceta() { return idReceta; }
    public void setIdReceta(Integer idReceta) { this.idReceta = idReceta; }

    public Producto getProducto() { return producto; }
    public void setProducto(Producto producto) { this.producto = producto; }

    public Insumo getInsumo() { return insumo; }
    public void setInsumo(Insumo insumo) { this.insumo = insumo; }

    public BigDecimal getCantidadRequerida() { return cantidadRequerida; }
    public void setCantidadRequerida(BigDecimal cantidadRequerida) { this.cantidadRequerida = cantidadRequerida; }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof Receta that)) return false;
        return Objects.equals(idReceta, that.idReceta);
    }

    @Override
    public int hashCode() { return Objects.hash(idReceta); }
}
