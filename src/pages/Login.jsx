import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { loginRequest } from '../services/api';
import logoUtr from '../assets/logo-utr.png';

function Login() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (localStorage.getItem('token')) {
      const savedUser = JSON.parse(localStorage.getItem('user') || '{}');
      navigate(savedUser.rol === 'ADMIN' ? '/admin' : '/catalogo');
    }
  }, [navigate]);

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
    if (!formData.email.trim()) newErrors.email = 'Este campo es obligatorio';
    if (!formData.password.trim()) newErrors.password = 'Este campo es obligatorio';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setLoading(true);
    setApiError('');

    try {
      const data = await loginRequest(formData);
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      navigate(data.user?.rol === 'ADMIN' ? '/admin' : '/catalogo');
    } catch (err) {
      setApiError(err.message || 'Error al iniciar sesión.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-split">
      <div className="auth-form-side">
        <form onSubmit={handleSubmit} className="auth-card" noValidate>
          <h1>Iniciar sesión</h1>

          {apiError && <div className="alert-error">{apiError}</div>}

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

          <button type="submit" className="btn btn--primary btn--full" disabled={loading}>
            {loading ? 'Ingresando...' : 'Iniciar sesión'}
          </button>

          <p className="auth-footer">
            ¿No tienes cuenta?{' '}
            <Link to="/registro" className="auth-link">Regístrate</Link>
          </p>
        </form>
      </div>

      <div className="auth-brand-side">
        <div className="brand-lockup">
          <img src={logoUtr} alt="Logo UTR" className="brand-logo" />
          <span className="brand-title">BIBLIOTECA UTR</span>
        </div>
      </div>
    </div>
  );
}

export default Login;
