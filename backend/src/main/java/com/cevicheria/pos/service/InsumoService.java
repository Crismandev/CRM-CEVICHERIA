package com.cevicheria.pos.service;

import com.cevicheria.pos.domain.Insumo;
import com.cevicheria.pos.dto.InsumoDTO;
import com.cevicheria.pos.exception.ResourceNotFoundException;
import com.cevicheria.pos.repository.InsumoRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
public class InsumoService {

    private final InsumoRepository insumoRepository;

    public InsumoService(InsumoRepository insumoRepository) {
        this.insumoRepository = insumoRepository;
    }

    public List<InsumoDTO> listarTodos() {
        return insumoRepository.findAll().stream()
                .map(this::convertirADto)
                .toList();
    }

    public List<InsumoDTO> listarCriticos() {
        return insumoRepository.findInsumosCriticos().stream()
                .map(this::convertirADto)
                .toList();
    }

    public InsumoDTO obtenerPorId(Integer id) {
        Insumo insumo = insumoRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Insumo no encontrado con id: " + id));
        return convertirADto(insumo);
    }

    @Transactional
    public InsumoDTO crearInsumo(InsumoDTO dto) {
        Insumo insumo = new Insumo();
        insumo.setNombreInsumo(dto.nombreInsumo().trim());
        insumo.setStockActual(dto.stockActual());
        insumo.setStockMinimo(dto.stockMinimo());
        insumo.setUnidadMedida(dto.unidadMedida().toLowerCase());
        insumo.setCostoUnitario(dto.costoUnitario() != null ? dto.costoUnitario() : BigDecimal.ZERO);

        Insumo guardado = insumoRepository.save(insumo);
        return convertirADto(guardado);
    }

    @Transactional
    public InsumoDTO actualizarInsumo(Integer id, InsumoDTO dto) {
        Insumo insumo = insumoRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Insumo no encontrado"));

        insumo.setNombreInsumo(dto.nombreInsumo().trim());
        insumo.setStockActual(dto.stockActual());
        insumo.setStockMinimo(dto.stockMinimo());
        insumo.setUnidadMedida(dto.unidadMedida().toLowerCase());
        if (dto.costoUnitario() != null) {
            insumo.setCostoUnitario(dto.costoUnitario());
        }

        Insumo actualizado = insumoRepository.save(insumo);
        return convertirADto(actualizado);
    }

    @Transactional
    public void eliminarInsumo(Integer id) {
        Insumo insumo = insumoRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Insumo no encontrado"));
        insumoRepository.delete(insumo);
    }

    private InsumoDTO convertirADto(Insumo i) {
        return new InsumoDTO(
                i.getIdInsumo(),
                i.getNombreInsumo(),
                i.getStockActual(),
                i.getStockMinimo(),
                i.getUnidadMedida(),
                i.getCostoUnitario(),
                i.isCritico()
        );
    }
}
