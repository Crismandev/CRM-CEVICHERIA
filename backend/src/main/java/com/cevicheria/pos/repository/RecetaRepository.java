package com.cevicheria.pos.repository;

import com.cevicheria.pos.domain.Receta;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface RecetaRepository extends JpaRepository<Receta, Integer> {
    List<Receta> findByProducto_IdProducto(Integer idProducto);
}
