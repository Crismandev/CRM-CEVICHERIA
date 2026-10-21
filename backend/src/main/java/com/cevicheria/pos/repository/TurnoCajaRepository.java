package com.cevicheria.pos.repository;

import com.cevicheria.pos.domain.TurnoCaja;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface TurnoCajaRepository extends JpaRepository<TurnoCaja, Integer> {
    Optional<TurnoCaja> findFirstByUsuario_IdUsuarioAndEstadoOrderByFechaAperturaDesc(Integer idUsuario, String estado);
    Optional<TurnoCaja> findFirstByEstadoOrderByFechaAperturaDesc(String estado);
}
