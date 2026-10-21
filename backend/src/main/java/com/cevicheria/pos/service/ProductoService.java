package com.cevicheria.pos.service;

import com.cevicheria.pos.domain.Producto;
import com.cevicheria.pos.dto.ProductoDTO;
import com.cevicheria.pos.exception.ResourceNotFoundException;
import com.cevicheria.pos.repository.ProductoRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ProductoService {

    private final ProductoRepository productoRepository;

    public ProductoService(ProductoRepository productoRepository) {
        this.productoRepository = productoRepository;
    }

    public List<ProductoDTO> listarTodos() {
        return productoRepository.findAll().stream()
                .map(this::convertirADto)
                .toList();
    }

    public List<ProductoDTO> listarDisponibles() {
        return productoRepository.findByDisponibleTrue().stream()
                .map(this::convertirADto)
                .toList();
    }

    public ProductoDTO obtenerPorId(Integer id) {
        Producto producto = productoRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Producto no encontrado con id: " + id));
        return convertirADto(producto);
    }

    @Transactional
    public ProductoDTO crearProducto(ProductoDTO dto) {
        Producto producto = new Producto();
        producto.setNombre(dto.nombre().trim());
        producto.setPrecio(dto.precio());
        producto.setCategoria(dto.categoria());
        producto.setDisponible(dto.disponible() != null ? dto.disponible() : true);

        Producto guardado = productoRepository.save(producto);
        return convertirADto(guardado);
    }

    @Transactional
    public ProductoDTO actualizarProducto(Integer id, ProductoDTO dto) {
        Producto producto = productoRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Producto no encontrado"));

        producto.setNombre(dto.nombre().trim());
        producto.setPrecio(dto.precio());
        producto.setCategoria(dto.categoria());
        if (dto.disponible() != null) {
            producto.setDisponible(dto.disponible());
        }

        Producto actualizado = productoRepository.save(producto);
        return convertirADto(actualizado);
    }

    @Transactional
    public void eliminarProducto(Integer id) {
        Producto producto = productoRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Producto no encontrado"));
        productoRepository.delete(producto);
    }

    private ProductoDTO convertirADto(Producto p) {
        return new ProductoDTO(p.getIdProducto(), p.getNombre(), p.getPrecio(), p.getDisponible(), p.getCategoria());
    }
}
