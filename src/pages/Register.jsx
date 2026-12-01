import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { registerRequest } from '../services/api';
import logoUtr from '../assets/logo-utr.png';

function Register() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    nombre: '',
    matricula: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
    setApiError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const newErrors = {};
    if (!formData.nombre.trim()) newErrors.nombre = 'Campo obligatorio';
    if (!formData.matricula.trim()) newErrors.matricula = 'Campo obligatorio';
    if (!formData.email.trim()) newErrors.email = 'Campo obligatorio';
    if (!formData.password.trim()) {
      newErrors.password = 'Campo obligatorio';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Mínimo 6 caracteres';
    }
    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Las contraseñas no coinciden';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setLoading(true);
    setApiError('');

    try {
      await registerRequest({
        nombre: formData.nombre,
        matricula: formData.matricula,
        email: formData.email,
        password: formData.password
      });
      navigate('/');
    } catch (err) {
      setApiError(err.message || 'No se pudo completar el registro.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-split">
      <div className="auth-brand-side">
        <div className="brand-lockup">
          <img src={logoUtr} alt="Logo UTR" className="brand-logo" />
          <span className="brand-title">BIBLIOTECA UTR</span>
        </div>
      </div>

      <div className="auth-form-side">
        <form onSubmit={handleSubmit} className="auth-card" noValidate>
          <h1>Crear cuenta</h1>

          {apiError && <div className="alert-error">{apiError}</div>}

          <div className="form-group">
            <label htmlFor="nombre" className="form-label">Nombre completo</label>
            <input
              id="nombre"
              type="text"
              name="nombre"
              value={formData.nombre}
              onChange={handleChange}
              placeholder="Ana Pérez López"
              className={`form-input${errors.nombre ? ' form-input--error' : ''}`}
            />
            {errors.nombre && <span className="field-error">{errors.nombre}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="matricula" className="form-label">Matrícula</label>
            <input
              id="matricula"
              type="text"
              name="matricula"
              value={formData.matricula}
              onChange={handleChange}
              placeholder="UTR-2026-001"
              className={`form-input${errors.matricula ? ' form-input--error' : ''}`}
            />
            {errors.matricula && <span className="field-error">{errors.matricula}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="email" className="form-label">Correo electrónico</label>
            <input
              id="email"
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="ejemplo@utr.edu.mx"
              className={`form-input${errors.email ? ' form-input--error' : ''}`}
            />
            {errors.email && <span className="field-error">{errors.email}</span>}
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="password" className="form-label">Contraseña</label>
              <input
                id="password"
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="••••••••"
                className={`form-input${errors.password ? ' form-input--error' : ''}`}
              />
              {errors.password && <span className="field-error">{errors.password}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="confirmPassword" className="form-label">Confirmar contraseña</label>
              <input
                id="confirmPassword"
                type="password"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="••••••••"
                className={`form-input${errors.confirmPassword ? ' form-input--error' : ''}`}
              />
              {errors.confirmPassword && <span className="field-error">{errors.confirmPassword}</span>}
            </div>
          </div>

          <button type="submit" className="btn btn--primary btn--full" disabled={loading}>
            {loading ? 'Creando cuenta...' : 'Crear cuenta'}
          </button>

          <p className="auth-footer">
            ¿Ya tienes cuenta?{' '}
            <Link to="/" className="auth-link">Inicia sesión</Link>
          </p>
        </form>
      </div>
    </div>
  );
}

export default Register;
