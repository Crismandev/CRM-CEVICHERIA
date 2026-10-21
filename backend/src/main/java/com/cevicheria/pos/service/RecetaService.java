package com.cevicheria.pos.service;

import com.cevicheria.pos.domain.Insumo;
import com.cevicheria.pos.domain.Producto;
import com.cevicheria.pos.domain.Receta;
import com.cevicheria.pos.dto.RecetaDTO;
import com.cevicheria.pos.exception.ResourceNotFoundException;
import com.cevicheria.pos.repository.InsumoRepository;
import com.cevicheria.pos.repository.ProductoRepository;
import com.cevicheria.pos.repository.RecetaRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class RecetaService {

    private final RecetaRepository recetaRepository;
    private final ProductoRepository productoRepository;
    private final InsumoRepository insumoRepository;

    public RecetaService(RecetaRepository recetaRepository, ProductoRepository productoRepository, InsumoRepository insumoRepository) {
        this.recetaRepository = recetaRepository;
        this.productoRepository = productoRepository;
        this.insumoRepository = insumoRepository;
    }

    public List<RecetaDTO> listarPorProducto(Integer idProducto) {
        return recetaRepository.findByProducto_IdProducto(idProducto).stream()
                .map(this::convertirADto)
                .toList();
    }

    public List<RecetaDTO> listarTodas() {
        return recetaRepository.findAll().stream()
                .map(this::convertirADto)
                .toList();
    }

    @Transactional
    public RecetaDTO crearReceta(RecetaDTO dto) {
        Producto producto = productoRepository.findById(dto.idProducto())
                .orElseThrow(() -> new ResourceNotFoundException("Producto no encontrado"));
        Insumo insumo = insumoRepository.findById(dto.idInsumo())
                .orElseThrow(() -> new ResourceNotFoundException("Insumo no encontrado"));

        Receta receta = new Receta();
        receta.setProducto(producto);
        receta.setInsumo(insumo);
        receta.setCantidadRequerida(dto.cantidadRequerida());

        Receta guardada = recetaRepository.save(receta);
        return convertirADto(guardada);
    }

    @Transactional
    public void eliminarReceta(Integer id) {
        Receta receta = recetaRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Receta no encontrada"));
        recetaRepository.delete(receta);
    }

    private RecetaDTO convertirADto(Receta r) {
        return new RecetaDTO(
                r.getIdReceta(),
                r.getProducto().getIdProducto(),
                r.getProducto().getNombre(),
                r.getInsumo().getIdInsumo(),
                r.getInsumo().getNombreInsumo(),
                r.getInsumo().getUnidadMedida(),
                r.getCantidadRequerida()
        );
    }
}
