package com.cevicheria.pos.service;

import com.cevicheria.pos.domain.ComprobantePago;
import com.cevicheria.pos.domain.TurnoCaja;
import com.cevicheria.pos.domain.Usuario;
import com.cevicheria.pos.dto.TurnoAperturaRequest;
import com.cevicheria.pos.dto.TurnoCierreRequest;
import com.cevicheria.pos.exception.BusinessRuleException;
import com.cevicheria.pos.exception.ResourceNotFoundException;
import com.cevicheria.pos.repository.ComprobantePagoRepository;
import com.cevicheria.pos.repository.TurnoCajaRepository;
import com.cevicheria.pos.repository.UsuarioRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class TurnoCajaService {

    private final TurnoCajaRepository turnoCajaRepository;
    private final UsuarioRepository usuarioRepository;
    private final ComprobantePagoRepository comprobanteRepository;

    public TurnoCajaService(
            TurnoCajaRepository turnoCajaRepository,
            UsuarioRepository usuarioRepository,
            ComprobantePagoRepository comprobanteRepository) {
        this.turnoCajaRepository = turnoCajaRepository;
        this.usuarioRepository = usuarioRepository;
        this.comprobanteRepository = comprobanteRepository;
    }

    public TurnoCaja obtenerTurnoActivo() {
        return turnoCajaRepository.findFirstByEstadoOrderByFechaAperturaDesc("ABIERTO").orElse(null);
    }

    @Transactional
    public TurnoCaja abrirTurno(TurnoAperturaRequest request, String emailUsuario) {
        if (obtenerTurnoActivo() != null) {
            throw new BusinessRuleException("Ya existe un turno de caja abierto en el establecimiento");
        }

        Usuario usuario = usuarioRepository.findByEmail(emailUsuario)
                .orElseThrow(() -> new ResourceNotFoundException("Usuario no encontrado"));

        TurnoCaja turno = new TurnoCaja();
        turno.setUsuario(usuario);
        turno.setFechaApertura(LocalDateTime.now());
        turno.setMontoApertura(request.montoApertura());
        turno.setEstado("ABIERTO");

        return turnoCajaRepository.save(turno);
    }

    @Transactional
    public TurnoCaja cerrarTurno(Integer idTurno, TurnoCierreRequest request) {
        TurnoCaja turno = turnoCajaRepository.findById(idTurno)
                .orElseThrow(() -> new ResourceNotFoundException("Turno de caja no encontrado"));

        if (!"ABIERTO".equalsIgnoreCase(turno.getEstado())) {
            throw new BusinessRuleException("El turno de caja ya se encuentra cerrado");
        }

        // Calcular efectivo recaudado en este turno
        List<ComprobantePago> comprobantes = comprobanteRepository.findByTurno_IdTurno(idTurno);

        BigDecimal ventasEfectivo = comprobantes.stream()
                .filter(c -> "EMITIDO".equalsIgnoreCase(c.getEstado()) && "EFECTIVO".equalsIgnoreCase(c.getMetodoPago()))
                .map(ComprobantePago::getMontoTotal)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal montoEsperado = turno.getMontoApertura().add(ventasEfectivo);
        BigDecimal diferencia = request.montoContado().subtract(montoEsperado);

        turno.setFechaCierre(LocalDateTime.now());
        turno.setMontoEsperado(montoEsperado);
        turno.setMontoContado(request.montoContado());
        turno.setDiferencia(diferencia);
        turno.setEstado("CERRADO");

        return turnoCajaRepository.save(turno);
    }
}
