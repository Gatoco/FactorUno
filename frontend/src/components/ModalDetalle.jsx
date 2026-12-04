import { LABELS, MONTOS_COLS } from '../columnas.js'
import Icon from './Icon.jsx'
import Modal from './Modal.jsx'
import SumaMedidor from './SumaMedidor.jsx'

export default function ModalDetalle({ detalle, onClose, onCalcular, puedeEscribir }) {
  const titulo = `${detalle.instrumento} — ej. ${detalle.ejercicio} (${detalle.mercado})`
  return (
    <Modal titulo={titulo} ancho onClose={onClose}
      pie={<>
        <button className="btn" onClick={onClose}>Cerrar</button>
        {puedeEscribir && <button className="btn prim" onClick={onCalcular}><Icon nombre="calcular" />Calcular factores</button>}
      </>}>
      <p className="sub">Secuencia {detalle.secuencia} · N° div. {detalle.numero_dividendo} · {detalle.tipo_sociedad === 'A' ? 'Abierta' : 'Cerrada'} · ISFUT {detalle.isfut ? 'Sí' : 'No'} · Origen {detalle.origen} · Fuente {detalle.fuente}</p>
      <SumaMedidor factores={detalle.factores || {}} />
      <div className="tabla-detalle">
        <table>
          <thead><tr><th>Col.</th><th>Categoría</th><th className="der">Monto</th><th className="der">Factor</th></tr></thead>
          <tbody>
            {MONTOS_COLS.map((c) => {
              const monto = detalle.montos?.[c] ?? 0
              const factor = detalle.factores?.[c]
              return (
                <tr key={c} className={monto || factor ? '' : 'en-cero'}>
                  <td className="col-num">{c}</td>
                  <td>{LABELS[c]}</td>
                  <td className="der num">M: {monto.toLocaleString('es-CL')}</td>
                  <td className="der num fuerte">F: {factor ?? '—'}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </Modal>
  )
}
