package com.cevicheria.pos.repository;

import com.cevicheria.pos.domain.Mesa;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface MesaRepository extends JpaRepository<Mesa, Integer> {
    Optional<Mesa> findByNumero(Integer numero);
    List<Mesa> findAllByOrderByNumeroAsc();
}
