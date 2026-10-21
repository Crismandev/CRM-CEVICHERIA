package com.cevicheria.pos.domain;

import jakarta.persistence.*;
import java.util.Objects;

@Entity
@Table(name = "Usuario", schema = "dbo")
public class Usuario {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "idUsuario")
    private Integer idUsuario;

    @Column(name = "nombre", nullable = false, length = 100)
    private String nombre;

    @Column(name = "email", nullable = false, unique = true, length = 150)
    private String email;

    @Column(name = "clave", nullable = false, length = 255)
    private String clave;

    @Column(name = "rol", nullable = false, length = 20)
    private String rol; // 'ADMINISTRADOR', 'CAJERO', 'MOZO'

    @Column(name = "activo", nullable = false)
    private Boolean activo = true;

    public Usuario() {}

    public Usuario(Integer idUsuario, String nombre, String email, String clave, String rol, Boolean activo) {
        this.idUsuario = idUsuario;
        this.nombre = nombre;
        this.email = email;
        this.clave = clave;
        this.rol = rol;
        this.activo = activo;
    }

    public Integer getIdUsuario() { return idUsuario; }
    public void setIdUsuario(Integer idUsuario) { this.idUsuario = idUsuario; }

    public String getNombre() { return nombre; }
    public void setNombre(String nombre) { this.nombre = nombre; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getClave() { return clave; }
    public void setClave(String clave) { this.clave = clave; }

    public String getRol() { return rol; }
    public void setRol(String rol) { this.rol = rol; }

    public Boolean getActivo() { return activo; }
    public void setActivo(Boolean activo) { this.activo = activo; }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof Usuario that)) return false;
        return Objects.equals(idUsuario, that.idUsuario);
    }

    @Override
    public int hashCode() { return Objects.hash(idUsuario); }
}
