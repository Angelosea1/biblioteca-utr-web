import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import Navbar from '../components/navbar';
import logoUtr from '../assets/logo-utr.png';
import './NotFound.css';

const BOOKS = [
  { id: 'sw', title: 'Clean Code', code: 'SW-01', color: 'navy', size: 'tall' },
  { id: 'alg', title: 'Algoritmos', code: 'AL-02', color: 'red', size: 'md' },
  { id: 'db', title: 'Bases de Datos', code: 'BD-03', color: 'navy-soft', size: 'short' },
  { id: 'missing', title: 'Ruta no encontrada en el catálogo', code: '404', missing: true },
  { id: 'net', title: 'Redes de Datos', code: 'RD-04', color: 'navy', size: 'lean' },
  { id: 'ref', title: 'Refactoring', code: 'SW-05', color: 'red', size: 'tall' },
  { id: 'calc', title: 'Cálculo', code: 'MT-06', color: 'navy-soft', size: 'md' }
];

function NotFound() {
  const location = useLocation();
  const navigate = useNavigate();
  const [selected, setSelected] = useState(null);
  const isLoggedIn = Boolean(localStorage.getItem('token'));
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const homePath = !isLoggedIn ? '/' : user.rol === 'ADMIN' ? '/admin' : '/catalogo';

  const handleGoBack = () => {
    if (window.history.length > 1) navigate(-1);
    else navigate(homePath);
  };

  return (
    <div className="nf-wrapper">
      {/* Usa la misma barra superior azul marino del resto de la aplicación */}
      {isLoggedIn ? (
        <Navbar />
      ) : (
        <header className="navbar">
          <div className="brand-lockup">
            <img src={logoUtr} alt="Logo UTR" className="brand-logo brand-logo--sm" />
            <span className="brand-title">BIBLIOTECA UTR</span>
          </div>
          <Link to="/" className="btn-logout" style={{ textDecoration: 'none' }}>
            Iniciar sesión
          </Link>
        </header>
      )}

      <main className="page-container nf-main">
        <section className="nf-card">
          {/* Columna izquierda: información 404 con el estilo limpio UTR */}
          <div className="nf-info">
            <span className="badge badge--empty">ERROR 404 · NO ENCONTRADO</span>
            <div className="nf-code">404</div>
            <h1 className="nf-title">Esta página no está en el catálogo</h1>
            <p className="nf-text">
              La ruta que intentas abrir no existe, fue movida o está fuera de estantería.
            </p>

            <div className="nf-path-box">
              <span className="nf-path-label">Ruta solicitada:</span>
              <code className="nf-path-value">{location.pathname}</code>
            </div>

            <div className="nf-actions">
              <Link
                to={homePath}
                className="btn btn--primary"
                style={{ textDecoration: 'none' }}
              >
                {!isLoggedIn
                  ? 'Ir a Iniciar sesión'
                  : user.rol === 'ADMIN'
                    ? 'Volver al Panel Admin'
                    : 'Volver al Catálogo'}
              </Link>
              <button type="button" onClick={handleGoBack} className="btn btn--secondary">
                Regresar atrás
              </button>
            </div>
          </div>

          {/* Columna derecha: estantería interactiva llamativa con colores UTR */}
          <div className="nf-visual">
            <div className="nf-floating-book" aria-hidden="true">
              <div className="nf-book-cover">
                <div className="nf-book-pages">
                  <div className="nf-page-half" />
                  <div className="nf-page-half" />
                  <div className="nf-flip-page" />
                </div>
              </div>
              <div className="nf-bookmark" />
            </div>

            <div className="nf-shelf">
              <div className="nf-books-row">
                {BOOKS.map((item) =>
                  item.missing ? (
                    <button
                      key={item.id}
                      type="button"
                      className={`nf-slot${selected?.id === item.id ? ' nf-slot--active' : ''}`}
                      onClick={() => setSelected(selected?.id === item.id ? null : item)}
                      title="Espacio 404"
                    >
                      <span className="nf-slot-tag">404</span>
                      <span className="nf-slot-q">?</span>
                    </button>
                  ) : (
                    <button
                      key={item.id}
                      type="button"
                      className={`nf-book nf-book--${item.color} nf-book--${item.size}${
                        selected?.id === item.id ? ' nf-book--active' : ''
                      }`}
                      onClick={() => setSelected(selected?.id === item.id ? null : item)}
                      title={`${item.code} · ${item.title}`}
                    >
                      <span className="nf-book-code">{item.code}</span>
                    </button>
                  )
                )}
              </div>
              <div className="nf-plank" />
            </div>

            <div className="nf-caption">
              {selected ? (
                <>
                  <strong>{selected.code}</strong> · {selected.title}
                </>
              ) : (
                'Haz clic en un libro o en el espacio 404'
              )}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

export default NotFound;
