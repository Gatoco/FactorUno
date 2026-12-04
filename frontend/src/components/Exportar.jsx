import { useState } from 'react'
import { api } from '../api.js'
import Icon from './Icon.jsx'
import Modal from './Modal.jsx'

export default function Exportar({ onAviso }) {
  const [abierto, setAbierto] = useState(false)
  const [enviando, setEnviando] = useState('')
  const [resultado, setResultado] = useState(null)

  async function exportar(formato) {
    setEnviando(formato); setResultado(null)
    try {
      const r = await api.exportar(formato)
      setResultado(r)
      onAviso(`Respaldo ${r.clave} publicado en S3`)
      if (r.url_firmada) window.open(r.url_firmada, '_blank', 'noopener')
    } catch (e) { onAviso(e.message, true) } finally { setEnviando('') }
  }

  return (
    <>
      <button className="btn" onClick={() => { setAbierto(true); setResultado(null) }}><Icon nombre="bajar" />Exportar</button>
      {abierto && (
        <Modal titulo="Exportar respaldo" onClose={() => setAbierto(false)}
          pie={<>
            <button className="btn" onClick={() => setAbierto(false)}>Cerrar</button>
            <button className="btn" disabled={!!enviando} onClick={() => exportar('csv')}>{enviando === 'csv' ? 'Generando…' : 'CSV'}</button>
            <button className="btn prim" disabled={!!enviando} onClick={() => exportar('json')}>{enviando === 'json' ? 'Generando…' : 'JSON'}</button>
          </>}>
          <p className="nota">Genera el respaldo completo de las calificaciones, lo publica en el bucket S3 del proyecto y devuelve una URL firmada válida por 1 hora. La descarga se abre en una pestaña nueva.</p>
          {resultado && (
            <p className="aviso">
              <strong>{resultado.clave}</strong> en el bucket <code>{resultado.bucket}</code>.{' '}
              {resultado.url_firmada ? <a href={resultado.url_firmada} target="_blank" rel="noreferrer">Abrir URL firmada</a> : 'Sin URL firmada.'}
            </p>
          )}
        </Modal>
      )}
    </>
  )
}
