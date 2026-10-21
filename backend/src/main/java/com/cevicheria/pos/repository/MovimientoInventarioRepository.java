package com.cevicheria.pos.repository;

import com.cevicheria.pos.domain.MovimientoInventario;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MovimientoInventarioRepository extends JpaRepository<MovimientoInventario, Integer> {
    List<MovimientoInventario> findByInsumo_IdInsumoOrderByFechaDesc(Integer idInsumo);
    List<MovimientoInventario> findByPedido_IdPedido(Integer idPedido);
}
