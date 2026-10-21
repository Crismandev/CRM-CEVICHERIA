package com.cevicheria.pos.domain;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Objects;

@Entity
@Table(name = "TurnoCaja", schema = "dbo")
public class TurnoCaja {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "idTurno")
    private Integer idTurno;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "idUsuario", nullable = false)
    private Usuario usuario;

    @Column(name = "fechaApertura", nullable = false)
    private LocalDateTime fechaApertura = LocalDateTime.now();

    @Column(name = "montoApertura", nullable = false, precision = 10, scale = 2)
    private BigDecimal montoApertura = BigDecimal.ZERO;

    @Column(name = "fechaCierre")
    private LocalDateTime fechaCierre;

    @Column(name = "montoEsperado", precision = 10, scale = 2)
    private BigDecimal montoEsperado;

    @Column(name = "montoContado", precision = 10, scale = 2)
    private BigDecimal montoContado;

    @Column(name = "diferencia", precision = 10, scale = 2)
    private BigDecimal diferencia;

    @Column(name = "estado", nullable = false, length = 20)
    private String estado = "ABIERTO"; // 'ABIERTO', 'CERRADO'

    public TurnoCaja() {}

    public TurnoCaja(Integer idTurno, Usuario usuario, LocalDateTime fechaApertura, BigDecimal montoApertura, String estado) {
        this.idTurno = idTurno;
        this.usuario = usuario;
        this.fechaApertura = fechaApertura;
        this.montoApertura = montoApertura;
        this.estado = estado;
    }

    public Integer getIdTurno() { return idTurno; }
    public void setIdTurno(Integer idTurno) { this.idTurno = idTurno; }

    public Usuario getUsuario() { return usuario; }
    public void setUsuario(Usuario usuario) { this.usuario = usuario; }

    public LocalDateTime getFechaApertura() { return fechaApertura; }
    public void setFechaApertura(LocalDateTime fechaApertura) { this.fechaApertura = fechaApertura; }

    public BigDecimal getMontoApertura() { return montoApertura; }
    public void setMontoApertura(BigDecimal montoApertura) { this.montoApertura = montoApertura; }

    public LocalDateTime getFechaCierre() { return fechaCierre; }
    public void setFechaCierre(LocalDateTime fechaCierre) { this.fechaCierre = fechaCierre; }

    public BigDecimal getMontoEsperado() { return montoEsperado; }
    public void setMontoEsperado(BigDecimal montoEsperado) { this.montoEsperado = montoEsperado; }

    public BigDecimal getMontoContado() { return montoContado; }
    public void setMontoContado(BigDecimal montoContado) { this.montoContado = montoContado; }

    public BigDecimal getDiferencia() { return diferencia; }
    public void setDiferencia(BigDecimal diferencia) { this.diferencia = diferencia; }

    public String getEstado() { return estado; }
    public void setEstado(String estado) { this.estado = estado; }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof TurnoCaja that)) return false;
        return Objects.equals(idTurno, that.idTurno);
    }

    @Override
    public int hashCode() { return Objects.hash(idTurno); }
}
