import { useState, useEffect } from 'react';
import Navbar from '../components/navbar';
import LoanModal from '../components/LoanModal';
import { getBooks, getCategories } from '../services/api';

function Catalogo() {
  const [books, setBooks] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [search, setSearch] = useState('');
  const [categoria, setCategoria] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedBook, setSelectedBook] = useState(null);
  const [successMsg, setSuccessMsg] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    getCategories()
      .then((data) => setCategorias(data))
      .catch(() => {});
  }, []);

  useEffect(() => {
    let active = true;
    getBooks(search, categoria)
      .then((data) => {
        if (active) {
          setBooks(data);
          setError('');
        }
      })
      .catch((err) => {
        if (active) {
          setError(err.message || 'Error al cargar el catálogo.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [search, categoria, refreshKey]);

  const handleSearchChange = (e) => {
    setSearch(e.target.value);
  };

  const handleCategoryChange = (e) => {
    setCategoria(e.target.value);
  };

  const handleSelectBook = (book) => {
    setSelectedBook(book);
    setSuccessMsg('');
  };

  const handleCloseModal = () => {
    setSelectedBook(null);
  };

  const handleLoanSuccess = (titulo) => {
    setSelectedBook(null);
    setSuccessMsg(`Préstamo confirmado para "${titulo}".`);
    setRefreshKey((k) => k + 1);
  };

  return (
    <>
      <Navbar />

      <main className="page-container">
        <h1 className="page-title">Catálogo de libros</h1>

        {successMsg && <div className="alert-success">{successMsg}</div>}
        {error && <div className="alert-error">{error}</div>}

        <div className="filters-bar">
          <div className="filter-search">
            <label htmlFor="search" className="form-label">Buscar</label>
            <input
              id="search"
              type="text"
              value={search}
              onChange={handleSearchChange}
              placeholder="Buscar por título o autor..."
              className="form-input"
            />
          </div>

          <div className="filter-category">
            <label htmlFor="categoria" className="form-label">Categoría</label>
            <select
              id="categoria"
              value={categoria}
              onChange={handleCategoryChange}
              className="form-select"
            >
              <option value="">Todas las categorías</option>
              {categorias.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>
        </div>

        {loading ? (
          <p className="empty-state">Cargando catálogo...</p>
        ) : books.length === 0 ? (
          <p className="empty-state">No se encontraron libros con los filtros actuales.</p>
        ) : (
          <div className="books-grid">
            {books.map((book) => {
              const disponible = book.stockDisponible > 0;
              return (
                <article key={book.id} className="book-card">
                  <div>
                    <div className="book-isbn">ISBN {book.isbn}</div>
                    <h2 className="book-title">{book.titulo}</h2>
                    <p className="book-author">{book.autor}</p>
                  </div>

                  <div className="book-badges">
                    <span className="badge badge--category">{book.categoria}</span>
                    <span className={`badge ${disponible ? 'badge--stock' : 'badge--empty'}`}>
                      {disponible ? `STOCK: ${book.stockDisponible}` : 'AGOTADO'}
                    </span>
                  </div>

                  <button
                    type="button"
                    className="btn btn--primary btn--full"
                    disabled={!disponible}
                    onClick={() => handleSelectBook(book)}
                  >
                    Solicitar Préstamo
                  </button>
                </article>
              );
            })}
          </div>
        )}
      </main>

      <LoanModal
        book={selectedBook}
        onClose={handleCloseModal}
        onSuccess={handleLoanSuccess}
      />
    </>
  );
}

export default Catalogo;
