package com.cevicheria.pos.service;

import com.cevicheria.pos.domain.Usuario;
import com.cevicheria.pos.dto.AuthRequest;
import com.cevicheria.pos.dto.AuthResponse;
import com.cevicheria.pos.dto.UsuarioDTO;
import com.cevicheria.pos.exception.BusinessRuleException;
import com.cevicheria.pos.exception.ResourceNotFoundException;
import com.cevicheria.pos.repository.UsuarioRepository;
import com.cevicheria.pos.security.JwtTokenProvider;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class UsuarioService {

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider tokenProvider;

    public UsuarioService(UsuarioRepository usuarioRepository, PasswordEncoder passwordEncoder, JwtTokenProvider tokenProvider) {
        this.usuarioRepository = usuarioRepository;
        this.passwordEncoder = passwordEncoder;
        this.tokenProvider = tokenProvider;
    }

    public AuthResponse autenticar(AuthRequest request) {
        Usuario usuario = usuarioRepository.findByEmail(request.email().trim().toLowerCase())
                .orElseThrow(() -> new BadCredentialsException("Credenciales inválidas"));

        if (!usuario.getActivo()) {
            throw new BusinessRuleException("El usuario se encuentra inactivo");
        }

        if (!passwordEncoder.matches(request.password(), usuario.getClave())) {
            throw new BadCredentialsException("Credenciales inválidas");
        }

        String token = tokenProvider.generarToken(usuario.getEmail(), usuario.getRol(), usuario.getNombre(), usuario.getIdUsuario());

        return new AuthResponse(token, usuario.getIdUsuario(), usuario.getNombre(), usuario.getEmail(), usuario.getRol());
    }

    public List<UsuarioDTO> listarUsuarios() {
        return usuarioRepository.findAll().stream()
                .map(u -> new UsuarioDTO(u.getIdUsuario(), u.getNombre(), u.getEmail(), null, u.getRol(), u.getActivo()))
                .toList();
    }

    @Transactional
    public UsuarioDTO crearUsuario(UsuarioDTO dto) {
        if (usuarioRepository.existsByEmail(dto.email().trim().toLowerCase())) {
            throw new BusinessRuleException("Ya existe un usuario registrado con el email: " + dto.email());
        }

        if (dto.password() == null || dto.password().length() < 6) {
            throw new BusinessRuleException("La contraseña debe contener al menos 6 caracteres");
        }

        Usuario usuario = new Usuario();
        usuario.setNombre(dto.nombre().trim());
        usuario.setEmail(dto.email().trim().toLowerCase());
        usuario.setClave(passwordEncoder.encode(dto.password()));
        usuario.setRol(dto.rol().toUpperCase());
        usuario.setActivo(dto.activo() != null ? dto.activo() : true);

        Usuario guardado = usuarioRepository.save(usuario);
        return new UsuarioDTO(guardado.getIdUsuario(), guardado.getNombre(), guardado.getEmail(), null, guardado.getRol(), guardado.getActivo());
    }

    @Transactional
    public UsuarioDTO actualizarRol(Integer idUsuario, String nuevoRol) {
        Usuario usuario = usuarioRepository.findById(idUsuario)
                .orElseThrow(() -> new ResourceNotFoundException("Usuario no encontrado"));

        if ("admin@elpuerto.com".equalsIgnoreCase(usuario.getEmail())) {
            throw new BusinessRuleException("No se permite modificar el rol del administrador principal");
        }

        usuario.setRol(nuevoRol.toUpperCase());
        Usuario actualizado = usuarioRepository.save(usuario);
        return new UsuarioDTO(actualizado.getIdUsuario(), actualizado.getNombre(), actualizado.getEmail(), null, actualizado.getRol(), actualizado.getActivo());
    }

    @Transactional
    public void eliminarUsuario(Integer idUsuario) {
        Usuario usuario = usuarioRepository.findById(idUsuario)
                .orElseThrow(() -> new ResourceNotFoundException("Usuario no encontrado"));

        if ("admin@elpuerto.com".equalsIgnoreCase(usuario.getEmail())) {
            throw new BusinessRuleException("No se puede eliminar al administrador principal");
        }

        usuarioRepository.delete(usuario);
    }
}
