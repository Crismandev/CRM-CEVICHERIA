package com.cevicheria.pos.repository;

import com.cevicheria.pos.domain.ComprobantePago;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface ComprobantePagoRepository extends JpaRepository<ComprobantePago, Integer> {

    Optional<ComprobantePago> findBySerieCorrelativo(String serieCorrelativo);

    Optional<ComprobantePago> findByPedido_IdPedido(Integer idPedido);

    @Query("SELECT c FROM ComprobantePago c WHERE " +
           "(:desde IS NULL OR c.fechaEmision >= :desde) AND " +
           "(:hasta IS NULL OR c.fechaEmision <= :hasta) AND " +
           "(:tipo IS NULL OR c.tipoComprobante = :tipo) AND " +
           "(:metodo IS NULL OR c.metodoPago = :metodo) AND " +
           "(:estado IS NULL OR c.estado = :estado) " +
           "ORDER BY c.fechaEmision DESC")
    List<ComprobantePago> filtrarComprobantes(
            @Param("desde") LocalDateTime desde,
            @Param("hasta") LocalDateTime hasta,
            @Param("tipo") String tipo,
            @Param("metodo") String metodo,
            @Param("estado") String estado
    );

    List<ComprobantePago> findByTurno_IdTurno(Integer idTurno);
}
