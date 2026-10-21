package com.cevicheria.pos.domain;

import jakarta.persistence.*;
import java.util.Objects;

@Entity
@Table(name = "SerieComprobante", schema = "dbo")
public class SerieComprobante {

    @Id
    @Column(name = "tipo", length = 20, nullable = false)
    private String tipo; // 'TICKET', 'BOLETA', 'FACTURA'

    @Column(name = "serie", length = 10, nullable = false)
    private String serie; // 'T001', 'B001', 'F001'

    @Column(name = "ultimoCorrelativo", nullable = false)
    private Integer ultimoCorrelativo = 0;

    public SerieComprobante() {}

    public SerieComprobante(String tipo, String serie, Integer ultimoCorrelativo) {
        this.tipo = tipo;
        this.serie = serie;
        this.ultimoCorrelativo = ultimoCorrelativo;
    }

    public String getTipo() { return tipo; }
    public void setTipo(String tipo) { this.tipo = tipo; }

    public String getSerie() { return serie; }
    public void setSerie(String serie) { this.serie = serie; }

    public Integer getUltimoCorrelativo() { return ultimoCorrelativo; }
    public void setUltimoCorrelativo(Integer ultimoCorrelativo) { this.ultimoCorrelativo = ultimoCorrelativo; }

    public String generarSiguienteNumeroFormateado() {
        this.ultimoCorrelativo++;
        return String.format("%s-%08d", this.serie, this.ultimoCorrelativo);
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof SerieComprobante that)) return false;
        return Objects.equals(tipo, that.tipo);
    }

    @Override
    public int hashCode() { return Objects.hash(tipo); }
}
