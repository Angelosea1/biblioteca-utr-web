import { NavLink, useNavigate } from 'react-router-dom';
import logoUtr from '../assets/logo-utr.png';

function Navbar() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/');
  };

  return (
    <header className="navbar">
      <div className="navbar-left">
        <div className="brand-lockup">
          <img src={logoUtr} alt="Logo UTR" className="brand-logo brand-logo--sm" />
          <span className="brand-title">BIBLIOTECA UTR</span>
        </div>

        <nav className="navbar-links">
          {/* Si es ADMIN solo ve Panel Admin; si es USER ve Catálogo y Mis Préstamos */}
          {user.rol === 'ADMIN' ? (
            <NavLink
              to="/admin"
              className={({ isActive }) => `nav-link${isActive ? ' nav-link--active' : ''}`}
            >
              Panel Admin
            </NavLink>
          ) : (
            <>
              <NavLink
                to="/catalogo"
                className={({ isActive }) => `nav-link${isActive ? ' nav-link--active' : ''}`}
              >
                Catálogo
              </NavLink>
              <NavLink
                to="/mis-prestamos"
                className={({ isActive }) => `nav-link${isActive ? ' nav-link--active' : ''}`}
              >
                Mis Préstamos
              </NavLink>
            </>
          )}
        </nav>
      </div>

      <div className="navbar-right">
        <div className="navbar-user">
          <span className="navbar-user-name">{user.nombre || 'Usuario'}</span>
          <span className="navbar-user-role">
            {user.rol === 'ADMIN' ? 'Administrador' : 'Estudiante'}
          </span>
        </div>
        <button type="button" onClick={handleLogout} className="btn-logout">
          Salir
        </button>
      </div>
    </header>
  );
}

export default Navbar;
