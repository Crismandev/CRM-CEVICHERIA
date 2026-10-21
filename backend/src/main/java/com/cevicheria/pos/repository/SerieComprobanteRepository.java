package com.cevicheria.pos.repository;

import com.cevicheria.pos.domain.SerieComprobante;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface SerieComprobanteRepository extends JpaRepository<SerieComprobante, String> {

    @Query(value = "SELECT tipo, serie, ultimoCorrelativo FROM dbo.SerieComprobante WITH (UPDLOCK, HOLDLOCK) WHERE tipo = :tipo", nativeQuery = true)
    Optional<SerieComprobante> findByTipoConBloqueo(@Param("tipo") String tipo);
}
