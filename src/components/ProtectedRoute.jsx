import { Link, Navigate } from 'react-router-dom';
import Navbar from './navbar';

/**
 * Componente Guardián de Rutas (ProtectedRoute)
 *
 * Estructura y funcionamiento:
 * 1. Revisa si existe el JWT ('token') en localStorage.
 *    - Si NO existe, redirige automáticamente al Login ('/') (equivale a 401).
 * 2. Si la ruta exige un rol específico (ej. requiredRole="ADMIN"),
 *    compara contra el rol guardado en localStorage ('user').
 *    - Si el usuario no tiene permiso, muestra una pantalla 403 Acceso Restringido.
 * 3. Si cumple ambas validaciones, renderiza la página hija (children).
 */
function ProtectedRoute({ children, requiredRole }) {
  const token = localStorage.getItem('token');
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  // Sin sesión activa -> redirigir al Login
  if (!token) {
    return <Navigate to="/" replace />;
  }

  // Sesión activa pero sin rol suficiente -> pantalla 403 Acceso Restringido
  if (requiredRole && user.rol !== requiredRole) {
    return (
      <>
        <Navbar />
        <main className="page-container">
          <div className="forbidden-box">
            <div className="forbidden-code">403</div>
            <h1>Acceso restringido</h1>
            <p>
              Esta sección es exclusiva para usuarios con rol{' '}
              <strong>{requiredRole}</strong>. Tu cuenta actual tiene rol{' '}
              <strong>{user.rol || 'USER'}</strong>.
            </p>
            <Link to="/catalogo" className="btn btn--primary" style={{ textDecoration: 'none' }}>
              Volver al Catálogo
            </Link>
          </div>
        </main>
      </>
    );
  }

  return children;
}

export default ProtectedRoute;
