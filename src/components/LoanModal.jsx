import { useState } from 'react';
import { createLoan } from '../services/api';

function getDefaultReturnDate() {
  const date = new Date();
  date.setDate(date.getDate() + 7);
  return date.toISOString().split('T')[0];
}

const TODAY = new Date().toISOString().split('T')[0];

function LoanModal({ book, onClose, onSuccess }) {
  const [fechaDevolucionEstimada, setFechaDevolucionEstimada] = useState(getDefaultReturnDate);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!book) return null;

  const handleChange = (e) => {
    setFechaDevolucionEstimada(e.target.value);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!fechaDevolucionEstimada) {
      setError('Selecciona una fecha de devolución estimada.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      await createLoan({
        bookId: book.id,
        userId: user.id || 1,
        fechaDevolucionEstimada
      });
      onSuccess(book.titulo);
    } catch (err) {
      setError(err.message || 'No se pudo confirmar el préstamo.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Solicitar préstamo</h2>
          <button type="button" className="modal-close" onClick={onClose} aria-label="Cerrar">
            ×
          </button>
        </div>

        <div className="modal-book-summary">
          <div className="book-isbn">ISBN {book.isbn}</div>
          <div className="book-title">{book.titulo}</div>
          <div className="book-author">{book.autor}</div>
          <div className="book-badges" style={{ marginTop: '0.5rem' }}>
            <span className="badge badge--category">{book.categoria}</span>
            <span className="badge badge--stock">STOCK: {book.stockDisponible}</span>
          </div>
        </div>

        {error && <div className="alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="fechaDevolucion" className="form-label">
              Fecha de devolución estimada
            </label>
            <input
              id="fechaDevolucion"
              type="date"
              name="fechaDevolucionEstimada"
              min={TODAY}
              value={fechaDevolucionEstimada}
              onChange={handleChange}
              className="form-input"
              required
            />
          </div>

          <div className="modal-actions">
            <button type="button" onClick={onClose} className="btn btn--secondary" disabled={loading}>
              Cancelar
            </button>
            <button type="submit" className="btn btn--primary" disabled={loading}>
              {loading ? 'Confirmando...' : 'Confirmar préstamo'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default LoanModal;
