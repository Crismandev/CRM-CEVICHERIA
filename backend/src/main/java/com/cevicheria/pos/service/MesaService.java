package com.cevicheria.pos.service;

import com.cevicheria.pos.domain.Mesa;
import com.cevicheria.pos.domain.Usuario;
import com.cevicheria.pos.dto.MesaDTO;
import com.cevicheria.pos.exception.BusinessRuleException;
import com.cevicheria.pos.exception.ResourceNotFoundException;
import com.cevicheria.pos.repository.MesaRepository;
import com.cevicheria.pos.repository.UsuarioRepository;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class MesaService {

    private final MesaRepository mesaRepository;
    private final UsuarioRepository usuarioRepository;
    private final SimpMessagingTemplate messagingTemplate;

    public MesaService(MesaRepository mesaRepository, UsuarioRepository usuarioRepository, SimpMessagingTemplate messagingTemplate) {
        this.mesaRepository = mesaRepository;
        this.usuarioRepository = usuarioRepository;
        this.messagingTemplate = messagingTemplate;
    }

    public List<MesaDTO> listarMesas() {
        return mesaRepository.findAllByOrderByNumeroAsc().stream()
                .map(this::convertirADto)
                .toList();
    }

    public MesaDTO obtenerPorId(Integer idMesa) {
        Mesa mesa = mesaRepository.findById(idMesa)
                .orElseThrow(() -> new ResourceNotFoundException("Mesa no encontrada con id: " + idMesa));
        return convertirADto(mesa);
    }

    @Transactional
    public MesaDTO crearMesa(MesaDTO dto) {
        if (mesaRepository.findByNumero(dto.numero()).isPresent()) {
            throw new BusinessRuleException("Ya existe una mesa con el número: " + dto.numero());
        }

        Mesa mesa = new Mesa();
        mesa.setNumero(dto.numero());
        mesa.setNombre(dto.nombre());
        mesa.setCapacidad(dto.capacidad());
        mesa.setEstado("LIBRE");

        Mesa guardada = mesaRepository.save(mesa);
        notificarCambioMesas();
        return convertirADto(guardada);
    }

    @Transactional
    public MesaDTO actualizarEstado(Integer idMesa, String nuevoEstado, Integer idUsuarioMozo) {
        Mesa mesa = mesaRepository.findById(idMesa)
                .orElseThrow(() -> new ResourceNotFoundException("Mesa no encontrada con id: " + idMesa));

        mesa.setEstado(nuevoEstado.toUpperCase());
        if ("LIBRE".equalsIgnoreCase(nuevoEstado)) {
            mesa.setAtendidoPor(null);
        } else if (idUsuarioMozo != null) {
            Usuario mozo = usuarioRepository.findById(idUsuarioMozo).orElse(null);
            mesa.setAtendidoPor(mozo);
        }

        Mesa actualizada = mesaRepository.save(mesa);
        notificarCambioMesas();
        return convertirADto(actualizada);
    }

    @Transactional
    public void eliminarMesa(Integer idMesa) {
        Mesa mesa = mesaRepository.findById(idMesa)
                .orElseThrow(() -> new ResourceNotFoundException("Mesa no encontrada"));

        if (!"LIBRE".equalsIgnoreCase(mesa.getEstado())) {
            throw new BusinessRuleException("No se puede eliminar una mesa que no está LIBRE");
        }

        mesaRepository.delete(mesa);
        notificarCambioMesas();
    }

    public void notificarCambioMesas() {
        try {
            messagingTemplate.convertAndSend("/topic/mesas", listarMesas());
        } catch (Exception ignored) {}
    }

    private MesaDTO convertirADto(Mesa m) {
        return new MesaDTO(
                m.getIdMesa(),
                m.getNumero(),
                m.getNombre(),
                m.getCapacidad(),
                m.getEstado(),
                m.getAtendidoPor() != null ? m.getAtendidoPor().getIdUsuario() : null,
                m.getAtendidoPor() != null ? m.getAtendidoPor().getNombre() : null
        );
    }
}
