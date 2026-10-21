package com.cevicheria.pos.repository;

import com.cevicheria.pos.domain.DetallePedido;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface DetallePedidoRepository extends JpaRepository<DetallePedido, Integer> {

    List<DetallePedido> findByPedido_IdPedido(Integer idPedido);

    @Query("SELECT d FROM DetallePedido d JOIN FETCH d.producto JOIN FETCH d.pedido p JOIN FETCH p.mesa " +
           "WHERE d.estadoCocina IN ('PENDIENTE', 'EN_PREPARACION') " +
           "AND p.estado IN ('ENVIADO_COCINA', 'ABIERTO') " +
           "ORDER BY d.idDetalle ASC")
    List<DetallePedido> findComandasActivasParaCocina();
}
