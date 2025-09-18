import React, { useState, useEffect } from 'react';

function App() {
  const [notas, setNotas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [titulo, setTitulo] = useState('');
  const [contenido, setContenido] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [editId, setEditId] = useState(null);
  const [editTitulo, setEditTitulo] = useState('');
  const [editContenido, setEditContenido] = useState('');

  useEffect(() => {
    fetchNotas();
  }, []);

  const fetchNotas = () => {
    fetch('http://localhost:3001')
      .then(res => res.json())
      .then(data => {
        setNotas(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  const handleAgregar = () => {
    fetch('http://localhost:3001', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ titulo, contenido }),
    })
      .then(res => res.json())
      .then(newNota => {
        setNotas(prev => [...prev, newNota]);
        setMensaje('¡Nota agregada!');
        setTitulo('');
        setContenido('');
      })
      .catch(() => setMensaje('Error al agregar'));
  };

  const handleEliminar = (id) => {
    fetch(`http://localhost:3001/${id}`, { method: 'DELETE' })
      .then(() => {
        setNotas(prev => prev.filter(nota => nota.id !== id));
        setMensaje('Nota eliminada');
      })
      .catch(() => setMensaje('Error al eliminar'));
  };

  const iniciarEdicion = (nota) => {
    setEditId(nota.id);
    setEditTitulo(nota.titulo);
    setEditContenido(nota.contenido);
  };

  const cancelarEdicion = () => {
    setEditId(null);
    setEditTitulo('');
    setEditContenido('');
  };

  const guardarEdicion = (id) => {
    fetch(`http://localhost:3001/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ titulo: editTitulo, contenido: editContenido }),
    })
      .then(res => res.json())
      .then(updatedNota => {
        setNotas(prev => prev.map(n => n.id === updatedNota.id ? updatedNota : n));
        setMensaje('Nota editada');
        cancelarEdicion();
      })
      .catch(() => setMensaje('Error al editar'));
  };

  if (loading) return <div style={{ padding: '20px' }}>Cargando...</div>;

  return (
    <div style={{ fontFamily: 'Arial, sans-serif', padding: '20px', minHeight: '100vh', background: '#f4f4f4', display: 'flex', flexDirection: 'column' }}>

      
      <div style={{
        marginBottom: '40px',
        background: '#fff',
        padding: '20px',
        borderRadius: '8px',
        maxWidth: '600px',
        margin: '0 auto',
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
      }}>
        <h2 style={{ textAlign: 'center' }}>Agregar nueva nota</h2>
        <input
          type="text"
          placeholder="Título"
          value={titulo}
          onChange={(e) => setTitulo(e.target.value)}
          style={{
            width: '100%',
            padding: '10px',
            marginBottom: '10px',
            borderRadius: '4px',
            border: '1px solid #ccc',
          }}
        />
        <textarea
          placeholder="Contenido"
          value={contenido}
          onChange={(e) => setContenido(e.target.value)}
          style={{
            width: '100%',
            padding: '10px',
            marginBottom: '10px',
            borderRadius: '4px',
            border: '1px solid #ccc',
            height: '80px',
            resize: 'vertical',
          }}
        />
        <button
          onClick={handleAgregar}
          style={{
            width: '100%',
            padding: '10px',
            backgroundColor: '#007bff',
            color: '#fff',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
          }}
        >
          Agregar nueva nota
        </button>
        {mensaje && <p style={{ marginTop: '10px', color: 'green' }}>{mensaje}</p>}
      </div>

      
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, max-content))',
        gap: '20px',
        maxWidth: '1000px',
        margin: '40px auto 0',
        justifyContent: 'start',
      }}>
        {notas.filter(n => n.titulo && n.contenido).map(nota => (
          <div
            key={nota.id}
            style={{
              background: '#fff',
              padding: '15px',
              borderRadius: '8px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
              display: 'flex',
              flexDirection: 'column',
              maxWidth: '300px',
              width: '100%',
              boxSizing: 'border-box',
              position: 'relative',
              wordBreak: 'break-word',
            }}
          >
            
            {editId !== nota.id && (
              <div style={{ position: 'absolute', top: '10px', right: '10px', display: 'flex', gap: '10px' }}>
                <button onClick={() => iniciarEdicion(nota)}
                  style={{ cursor: 'pointer', border: 'none', background: 'transparent', fontSize: '16px' }}
                  title="Editar nota"
                  aria-label={`Editar nota ${nota.titulo}`}>
                  ✏️
                </button>
                <button onClick={() => handleEliminar(nota.id)}
                  style={{ cursor: 'pointer', border: 'none', background: 'transparent', fontSize: '16px' }}
                  title="Eliminar nota"
                  aria-label={`Eliminar nota ${nota.titulo}`}>
                  🗑️
                </button>
              </div>
            )}

            {editId === nota.id ? (
              <>
                <input
                  type="text"
                  value={editTitulo}
                  onChange={(e) => setEditTitulo(e.target.value)}
                  style={{ marginBottom: '8px', padding: '8px', fontSize: '16px', borderRadius: '4px', border: '1px solid #ccc' }}
                />
                <textarea
                  value={editContenido}
                  onChange={(e) => setEditContenido(e.target.value)}
                  style={{ marginBottom: '8px', padding: '8px', fontSize: '14px', borderRadius: '4px', border: '1px solid #ccc', resize: 'vertical', minHeight: '60px' }}
                />
                <div>
                  <button onClick={() => guardarEdicion(nota.id)} style={{ marginRight: '10px' }}>Guardar</button>
                  <button onClick={cancelarEdicion}>Cancelar</button>
                </div>
              </>
            ) : (
              <>
                <h3 style={{ margin: '0 0 10px' }}>{nota.titulo}</h3>
                <p style={{ margin: 0 }}>{nota.contenido}</p>
              </>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export default App;
