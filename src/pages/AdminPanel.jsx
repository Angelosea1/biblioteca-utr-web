import { useState, useEffect } from 'react';
import Navbar from '../components/navbar';
import {
  getBooks,
  createBook,
  updateBook,
  getMyLoans,
  returnLoan,
  getUsers,
  updateUserRole
} from '../services/api';

const EMPTY_BOOK = { isbn: '', titulo: '', autor: '', categoria: '', stockTotal: 1 };

// Pantalla A4: Panel de Administrador con 3 pestañas (libros, prestamos, usuarios)
function AdminPanel() {
  const currentUser = JSON.parse(localStorage.getItem('user') || '{}');

  const [tab, setTab] = useState('libros');
  const [books, setBooks] = useState([]);
  const [loans, setLoans] = useState([]);
  const [users, setUsers] = useState([]);
  const [bookForm, setBookForm] = useState(EMPTY_BOOK);
  const [editingId, setEditingId] = useState(null);
  const [showModal, setShowModal] = useState(false); // Controla el modal de agregar/editar libro
  const [obs, setObs] = useState({});
  const [search, setSearch] = useState('');
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');
  const [reload, setReload] = useState(0);

  // Carga los datos de la pestaña activa
  useEffect(() => {
    const load = async () => {
      try {
        if (tab === 'libros') setBooks(await getBooks());
        if (tab === 'prestamos') setLoans(await getMyLoans());
        if (tab === 'usuarios') setUsers(await getUsers());
      } catch (err) {
        setError(err.message);
      }
    };
    load();
  }, [tab, reload]);

  // Abrir modal en modo crear libro
  const handleOpenAdd = () => {
    setEditingId(null);
    setBookForm(EMPTY_BOOK);
    setShowModal(true);
  };

  // Abrir modal en modo editar libro
  const handleOpenEdit = (b) => {
    setEditingId(b.id);
    setBookForm({
      isbn: b.isbn || '',
      titulo: b.titulo || '',
      autor: b.autor || '',
      categoria: b.categoria || '',
      stockTotal: b.stockTotal ?? b.stockDisponible ?? 1
    });
    setShowModal(true);
  };

  // Guardar o actualizar libro desde el modal
  const handleBookSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMsg('');
    try {
      if (editingId) {
        await updateBook(editingId, bookForm);
        setMsg('Libro actualizado');
      } else {
        await createBook(bookForm);
        setMsg('Libro registrado');
      }
      setShowModal(false);
      setBookForm(EMPTY_BOOK);
      setEditingId(null);
      setReload((r) => r + 1);
    } catch (err) {
      setError(err.message);
    }
  };

  // Registrar devolución de préstamo
  const handleReturn = async (loan) => {
    const id = loan.loanId ?? loan.id;
    setError('');
    try {
      await returnLoan(id, obs[id] || '');
      setMsg('Devolución registrada');
      setReload((r) => r + 1);
    } catch (err) {
      setError(err.message);
    }
  };

  // Cambiar rol entre USER y ADMIN
  const handleRole = async (id, rol) => {
    setError('');
    try {
      await updateUserRole(id, rol);
      setMsg(`Rol cambiado a ${rol}`);
      setReload((r) => r + 1);
    } catch (err) {
      setError(err.message);
    }
  };

  const filteredUsers = users.filter((u) =>
    `${u.nombre} ${u.matricula}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <>
      <Navbar />
      <main className="page-container">
        <h1 className="page-title">Panel de administración</h1>

        {/* Pestañas */}
        <div className="admin-tabs">
          {[
            ['libros', 'Registrar / Editar Libro'],
            ['prestamos', 'Control de Préstamos Activos'],
            ['usuarios', 'Gestión de Usuarios']
          ].map(([key, label]) => (
            <button
              key={key}
              type="button"
              className={`admin-tab${tab === key ? ' admin-tab--active' : ''}`}
              onClick={() => { setTab(key); setMsg(''); setError(''); }}
            >
              {label}
            </button>
          ))}
        </div>

        {msg && <div className="alert-success">{msg}</div>}
        {error && <div className="alert-error">{error}</div>}

        {/* 1. LIBROS (con botón para abrir modal de agregar y editar) */}
        {tab === 'libros' && (
          <div className="admin-card">
            <div className="admin-card-header">
              <h2 className="admin-card-title">Libros registrados</h2>
              <button type="button" className="btn btn--primary" onClick={handleOpenAdd}>
                + Agregar libro
              </button>
            </div>
            <table className="data-table">
              <thead>
                <tr><th>Libro</th><th>Categoría</th><th>Stock</th><th>Acción</th></tr>
              </thead>
              <tbody>
                {books.map((b) => (
                  <tr key={b.id}>
                    <td><strong>{b.titulo}</strong><div className="book-isbn">{b.autor} · ISBN {b.isbn}</div></td>
                    <td><span className="badge badge--category">{b.categoria}</span></td>
                    <td>{b.stockDisponible}</td>
                    <td>
                      <button type="button" className="btn btn--secondary btn--sm" onClick={() => handleOpenEdit(b)}>
                        Editar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* 2. PRÉSTAMOS */}
        {tab === 'prestamos' && (
          <div className="admin-card">
            <table className="data-table">
              <thead>
                <tr><th>Libro</th><th>Usuario</th><th>Estatus</th><th>Observaciones</th><th>Acción</th></tr>
              </thead>
              <tbody>
                {loans.map((l) => {
                  const id = l.loanId ?? l.id;
                  const devuelto = l.estatus === 'DEVUELTO';
                  return (
                    <tr key={id}>
                      <td><strong>{l.libro}</strong></td>
                      <td>{l.usuario}</td>
                      <td><span className={`badge ${devuelto ? 'badge--devuelto' : 'badge--prestado'}`}>{l.estatus}</span></td>
                      <td>
                        {devuelto ? (l.observaciones || '-') : (
                          <input value={obs[id] || ''} onChange={(e) => setObs({ ...obs, [id]: e.target.value })} placeholder="Observaciones..." className="form-input" />
                        )}
                      </td>
                      <td>
                        <button type="button" className="btn btn--navy btn--sm" disabled={devuelto} onClick={() => handleReturn(l)}>
                          Registrar Devolución
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* 3. USUARIOS */}
        {tab === 'usuarios' && (
          <div className="admin-card">
            <div className="admin-card-header">
              <h2 className="admin-card-title">Usuarios</h2>
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Buscar nombre o matrícula..." className="form-input" style={{ maxWidth: '250px' }} />
            </div>
            <table className="data-table">
              <thead>
                <tr><th>Usuario</th><th>Matrícula</th><th>Estatus</th><th>Rol</th></tr>
              </thead>
              <tbody>
                {filteredUsers.map((u) => (
                  <tr key={u.id}>
                    <td><strong>{u.nombre}</strong><div className="book-isbn">{u.email}</div></td>
                    <td>{u.matricula}</td>
                    <td><span className="badge badge--devuelto">{u.activo === false ? 'Inactivo' : 'Activo'}</span></td>
                    <td className="role-buttons">
                      <button type="button" className={`btn btn--sm ${u.rol === 'USER' ? 'btn--navy' : 'btn--secondary'}`} disabled={u.id === currentUser.id || u.rol === 'USER'} onClick={() => handleRole(u.id, 'USER')}>USER</button>
                      <button type="button" className={`btn btn--sm ${u.rol === 'ADMIN' ? 'btn--primary' : 'btn--secondary'}`} disabled={u.id === currentUser.id || u.rol === 'ADMIN'} onClick={() => handleRole(u.id, 'ADMIN')}>ADMIN</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>

      {/* Modal reutilizable para Agregar o Editar libro */}
      {showModal && (
        <div className="modal-backdrop" onClick={() => setShowModal(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editingId ? 'Editar libro' : 'Agregar libro'}</h2>
              <button type="button" className="modal-close" onClick={() => setShowModal(false)}>×</button>
            </div>

            <form onSubmit={handleBookSubmit}>
              <div className="form-group">
                <label className="form-label">ISBN</label>
                <input value={bookForm.isbn} onChange={(e) => setBookForm({ ...bookForm, isbn: e.target.value })} className="form-input" disabled={Boolean(editingId)} required />
              </div>
              <div className="form-group">
                <label className="form-label">Título</label>
                <input value={bookForm.titulo} onChange={(e) => setBookForm({ ...bookForm, titulo: e.target.value })} className="form-input" required />
              </div>
              <div className="form-group">
                <label className="form-label">Autor</label>
                <input value={bookForm.autor} onChange={(e) => setBookForm({ ...bookForm, autor: e.target.value })} className="form-input" required />
              </div>
              <div className="form-group">
                <label className="form-label">Categoría</label>
                <input value={bookForm.categoria} onChange={(e) => setBookForm({ ...bookForm, categoria: e.target.value })} className="form-input" required />
              </div>
              <div className="form-group">
                <label className="form-label">Stock total</label>
                <input type="number" min="1" value={bookForm.stockTotal} onChange={(e) => setBookForm({ ...bookForm, stockTotal: e.target.value })} className="form-input" required />
              </div>

              <div className="modal-actions">
                <button type="button" className="btn btn--secondary" onClick={() => setShowModal(false)}>Cancelar</button>
                <button type="submit" className="btn btn--primary">
                  {editingId ? 'Guardar cambios' : 'Guardar libro'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

export default AdminPanel;
