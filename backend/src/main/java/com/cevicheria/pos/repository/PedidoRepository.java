package com.cevicheria.pos.repository;

import com.cevicheria.pos.domain.Pedido;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface PedidoRepository extends JpaRepository<Pedido, Integer> {

    Optional<Pedido> findFirstByMesa_IdMesaAndEstadoInOrderByFechaHoraDesc(Integer idMesa, List<String> estados);

    List<Pedido> findByEstadoInOrderByFechaHoraDesc(List<String> estados);

    @Query("SELECT p FROM Pedido p WHERE p.fechaHora >= :desde AND p.fechaHora <= :hasta ORDER BY p.fechaHora DESC")
    List<Pedido> findPedidosPorRango(@Param("desde") LocalDateTime desde, @Param("hasta") LocalDateTime hasta);
}
