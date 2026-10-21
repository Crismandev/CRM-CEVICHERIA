package com.cevicheria.pos.domain;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Objects;

@Entity
@Table(name = "ComprobantePago", schema = "dbo")
public class ComprobantePago {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "idComprobante")
    private Integer idComprobante;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "idPedido", nullable = false)
    private Pedido pedido;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "idTurno")
    private TurnoCaja turno;

    @Column(name = "tipoComprobante", nullable = false, length = 20)
    private String tipoComprobante; // 'TICKET', 'BOLETA', 'FACTURA'

    @Column(name = "serieCorrelativo", nullable = false, unique = true, length = 30)
    private String serieCorrelativo;

    @Column(name = "documentoCliente", length = 11)
    private String documentoCliente;

    @Column(name = "montoTotal", nullable = false, precision = 10, scale = 2)
    private BigDecimal montoTotal;

    @Column(name = "igv", nullable = false, precision = 10, scale = 2)
    private BigDecimal igv;

    @Column(name = "subtotal", nullable = false, precision = 10, scale = 2)
    private BigDecimal subtotal;

    @Column(name = "metodoPago", nullable = false, length = 20)
    private String metodoPago; // 'EFECTIVO', 'YAPE', 'PLIN', 'TARJETA'

    @Column(name = "montoRecibido", nullable = false, precision = 10, scale = 2)
    private BigDecimal montoRecibido;

    @Column(name = "vuelto", nullable = false, precision = 10, scale = 2)
    private BigDecimal vuelto = BigDecimal.ZERO;

    @Column(name = "xmlUbl", columnDefinition = "NVARCHAR(MAX)")
    private String xmlUbl;

    @Column(name = "estado", nullable = false, length = 20)
    private String estado = "EMITIDO"; // 'EMITIDO', 'ANULADO'

    @Column(name = "fechaEmision", nullable = false)
    private LocalDateTime fechaEmision = LocalDateTime.now();

    public ComprobantePago() {}

    public Integer getIdComprobante() { return idComprobante; }
    public void setIdComprobante(Integer idComprobante) { this.idComprobante = idComprobante; }

    public Pedido getPedido() { return pedido; }
    public void setPedido(Pedido pedido) { this.pedido = pedido; }

    public TurnoCaja getTurno() { return turno; }
    public void setTurno(TurnoCaja turno) { this.turno = turno; }

    public String getTipoComprobante() { return tipoComprobante; }
    public void setTipoComprobante(String tipoComprobante) { this.tipoComprobante = tipoComprobante; }

    public String getSerieCorrelativo() { return serieCorrelativo; }
    public void setSerieCorrelativo(String serieCorrelativo) { this.serieCorrelativo = serieCorrelativo; }

    public String getDocumentoCliente() { return documentoCliente; }
    public void setDocumentoCliente(String documentoCliente) { this.documentoCliente = documentoCliente; }

    public BigDecimal getMontoTotal() { return montoTotal; }
    public void setMontoTotal(BigDecimal montoTotal) { this.montoTotal = montoTotal; }

    public BigDecimal getIgv() { return igv; }
    public void setIgv(BigDecimal igv) { this.igv = igv; }

    public BigDecimal getSubtotal() { return subtotal; }
    public void setSubtotal(BigDecimal subtotal) { this.subtotal = subtotal; }

    public String getMetodoPago() { return metodoPago; }
    public void setMetodoPago(String metodoPago) { this.metodoPago = metodoPago; }

    public BigDecimal getMontoRecibido() { return montoRecibido; }
    public void setMontoRecibido(BigDecimal montoRecibido) { this.montoRecibido = montoRecibido; }

    public BigDecimal getVuelto() { return vuelto; }
    public void setVuelto(BigDecimal vuelto) { this.vuelto = vuelto; }

    public String getXmlUbl() { return xmlUbl; }
    public void setXmlUbl(String xmlUbl) { this.xmlUbl = xmlUbl; }

    public String getEstado() { return estado; }
    public void setEstado(String estado) { this.estado = estado; }

    public LocalDateTime getFechaEmision() { return fechaEmision; }
    public void setFechaEmision(LocalDateTime fechaEmision) { this.fechaEmision = fechaEmision; }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof ComprobantePago that)) return false;
        return Objects.equals(idComprobante, that.idComprobante);
    }

    @Override
    public int hashCode() { return Objects.hash(idComprobante); }
}
