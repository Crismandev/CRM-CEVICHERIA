package com.cevicheria.pos.domain;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Objects;

@Entity
@Table(name = "MovimientoInventario", schema = "dbo")
public class MovimientoInventario {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "idMov")
    private Integer idMov;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "idInsumo", nullable = false)
    private Insumo insumo;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "idPedido")
    private Pedido pedido;

    @Column(name = "tipo", nullable = false, length = 20)
    private String tipo; // 'VENTA', 'ANULACION', 'AJUSTE', 'COMPRA'

    @Column(name = "cantidad", nullable = false, precision = 12, scale = 3)
    private BigDecimal cantidad;

    @Column(name = "fecha", nullable = false)
    private LocalDateTime fecha = LocalDateTime.now();

    @Column(name = "motivo", length = 200)
    private String motivo;

    public MovimientoInventario() {}

    public MovimientoInventario(Integer idMov, Insumo insumo, Pedido pedido, String tipo, BigDecimal cantidad, LocalDateTime fecha, String motivo) {
        this.idMov = idMov;
        this.insumo = insumo;
        this.pedido = pedido;
        this.tipo = tipo;
        this.cantidad = cantidad;
        this.fecha = fecha;
        this.motivo = motivo;
    }

    public Integer getIdMov() { return idMov; }
    public void setIdMov(Integer idMov) { this.idMov = idMov; }

    public Insumo getInsumo() { return insumo; }
    public void setInsumo(Insumo insumo) { this.insumo = insumo; }

    public Pedido getPedido() { return pedido; }
    public void setPedido(Pedido pedido) { this.pedido = pedido; }

    public String getTipo() { return tipo; }
    public void setTipo(String tipo) { this.tipo = tipo; }

    public BigDecimal getCantidad() { return cantidad; }
    public void setCantidad(BigDecimal cantidad) { this.cantidad = cantidad; }

    public LocalDateTime getFecha() { return fecha; }
    public void setFecha(LocalDateTime fecha) { this.fecha = fecha; }

    public String getMotivo() { return motivo; }
    public void setMotivo(String motivo) { this.motivo = motivo; }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof MovimientoInventario that)) return false;
        return Objects.equals(idMov, that.idMov);
    }

    @Override
    public int hashCode() { return Objects.hash(idMov); }
}
