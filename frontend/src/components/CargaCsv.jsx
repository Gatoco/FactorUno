import { useState } from 'react'
import { api } from '../api.js'
import { analizarCsv } from '../lib/csv.js'
import Icon from './Icon.jsx'
import Modal from './Modal.jsx'

export default function CargaCsv({ onResultado }) {
  const [tipo, setTipo] = useState('montos')
  const [abierto, setAbierto] = useState(false)
  const [archivo, setArchivo] = useState(null)
  const [analisis, setAnalisis] = useState(null)
  const [msg, setMsg] = useState('')

  function elegir(e) {
    const f = e.target.files?.[0] || null
    setArchivo(f); setAnalisis(null); setMsg('')
    if (!f) return
    const lector = new FileReader()
    lector.onload = () => setAnalisis(analizarCsv(String(lector.result || '')))
    lector.onerror = () => setMsg('No se pudo leer el archivo.')
    lector.readAsText(f)
  }

  function cerrar() { setAbierto(false); setArchivo(null); setAnalisis(null); setMsg(''); setTipo('montos') }

  async function grabar() {
    if (!archivo) { setMsg('Selecciona un archivo CSV'); return }
    try {
      const r = await api.cargar(archivo, tipo)
      onResultado(r); cerrar()
    } catch (e) { setMsg(e.message) }
  }

  const columnas = analisis ? analisis.encabezado.slice(0, 7) : []
  return (
    <>
      <button className="btn" onClick={() => setAbierto(true)}><Icon nombre="subir" />Carga de calificaciones</button>
      {abierto && (
        <Modal titulo="Cargar archivo (CSV)" ancho onClose={cerrar}
          pie={<>
            <button className="btn" onClick={cerrar}>Cancelar</button>
            <button className="btn prim" disabled={!archivo} onClick={grabar}>
              {analisis ? `Confirmar carga (${analisis.filas.length})` : 'Grabar'}
            </button>
          </>}>
          <div className="form-grid">
            <label>Tipo de carga
              <select value={tipo} onChange={(e) => setTipo(e.target.value)}>
                <option value="montos">Montos (DJ 1948)</option>
                <option value="factores">Factores (8-37)</option>
              </select>
            </label>
            <label>Archivo
              <input type="file" accept=".csv" onChange={elegir} />
            </label>
          </div>

          {analisis && (
            <div className="previa-caja">
              <p className="nota">
                <strong>{analisis.filas.length}</strong> registros detectados · {analisis.encabezado.length} columnas ·{' '}
                {analisis.problemas.length === 0
                  ? 'sin problemas de formato'
                  : `${analisis.problemas.length} ${analisis.problemas.length === 1 ? 'aviso' : 'avisos'} de formato`}
              </p>
              {analisis.filas.length > 0 && (
                <div className="previa">
                  <table>
                    <thead><tr>{columnas.map((c) => <th key={c}>{c}</th>)}</tr></thead>
                    <tbody>
                      {analisis.filas.slice(0, 5).map((f, i) => (
                        <tr key={i}>{columnas.map((_, j) => <td key={j}>{f[j]}</td>)}</tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
              {analisis.filas.length > 5 && <p className="nota">Vista previa de las primeras 5 filas de {analisis.filas.length}.</p>}
              {analisis.problemas.length > 0 && (
                <ul className="errores-csv">
                  {analisis.problemas.slice(0, 5).map((p, i) => <li key={i}>{p}</li>)}
                  {analisis.problemas.length > 5 && <li>… y {analisis.problemas.length - 5} más.</li>}
                </ul>
              )}
            </div>
          )}

          <p className="nota">Columnas: ejercicio, mercado, instrumento, fecha (YYYY-MM-DD), secuencia, numero_dividendo, tipo_sociedad (A/C), valor_historico, monto_8…monto_19 / factor_8…factor_37. Actualiza por llave si existe.</p>
          {msg && <p className="aviso err">{msg}</p>}
        </Modal>
      )}
    </>
  )
}
