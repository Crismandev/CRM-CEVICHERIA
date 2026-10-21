package com.cevicheria.pos.domain;

import jakarta.persistence.*;
import java.util.Objects;

@Entity
@Table(name = "Mesa", schema = "dbo")
public class Mesa {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "idMesa")
    private Integer idMesa;

    @Column(name = "numero", nullable = false, unique = true)
    private Integer numero;

    @Column(name = "nombre", nullable = false, length = 50)
    private String nombre;

    @Column(name = "capacidad", nullable = false)
    private Integer capacidad;

    @Column(name = "estado", nullable = false, length = 20)
    private String estado = "LIBRE"; // 'LIBRE', 'OCUPADA', 'EN_COBRANZA'

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "atendidoPor")
    private Usuario atendidoPor;

    public Mesa() {}

    public Mesa(Integer idMesa, Integer numero, String nombre, Integer capacidad, String estado, Usuario atendidoPor) {
        this.idMesa = idMesa;
        this.numero = numero;
        this.nombre = nombre;
        this.capacidad = capacidad;
        this.estado = estado;
        this.atendidoPor = atendidoPor;
    }

    public Integer getIdMesa() { return idMesa; }
    public void setIdMesa(Integer idMesa) { this.idMesa = idMesa; }

    public Integer getNumero() { return numero; }
    public void setNumero(Integer numero) { this.numero = numero; }

    public String getNombre() { return nombre; }
    public void setNombre(String nombre) { this.nombre = nombre; }

    public Integer getCapacidad() { return capacidad; }
    public void setCapacidad(Integer capacidad) { this.capacidad = capacidad; }

    public String getEstado() { return estado; }
    public void setEstado(String estado) { this.estado = estado; }

    public Usuario getAtendidoPor() { return atendidoPor; }
    public void setAtendidoPor(Usuario atendidoPor) { this.atendidoPor = atendidoPor; }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof Mesa that)) return false;
        return Objects.equals(idMesa, that.idMesa);
    }

    @Override
    public int hashCode() { return Objects.hash(idMesa); }
}
