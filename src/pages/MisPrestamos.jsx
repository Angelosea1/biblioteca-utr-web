import { useState, useEffect } from 'react';
import Navbar from '../components/navbar';
import { getMyLoans } from '../services/api';

function MisPrestamos() {
  const [loans, setLoans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadLoans = async () => {
      setLoading(true);
      setError('');
      try {
        const data = await getMyLoans();
        setLoans(data);
      } catch (err) {
        setError(err.message || 'Error al cargar tus préstamos.');
      } finally {
        setLoading(false);
      }
    };

    loadLoans();
  }, []);

  return (
    <>
      <Navbar />

      <main className="page-container">
        <h1 className="page-title">Mis préstamos</h1>

        {error && <div className="alert-error">{error}</div>}

        <div className="table-card">
          {loading ? (
            <p className="empty-state">Cargando préstamos...</p>
          ) : loans.length === 0 ? (
            <p className="empty-state">Aún no tienes préstamos registrados.</p>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th>Libro</th>
                  <th>Fecha de préstamo</th>
                  <th>Fecha límite</th>
                  <th>Estatus</th>
                </tr>
              </thead>
              <tbody>
                {loans.map((loan) => (
                  <tr key={loan.loanId}>
                    <td>
                      <strong>{loan.libro}</strong>
                      {loan.isbn && <div className="book-isbn">ISBN {loan.isbn}</div>}
                    </td>
                    <td>{loan.fechaPrestamo || '-'}</td>
                    <td>{loan.fechaDevolucionEstimada}</td>
                    <td>
                      <span
                        className={`badge ${
                          loan.estatus === 'DEVUELTO' ? 'badge--devuelto' : 'badge--prestado'
                        }`}
                      >
                        {loan.estatus}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </main>
    </>
  );
}

export default MisPrestamos;
