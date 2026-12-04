import { useState } from 'react'
import { LABELS, MONTOS_COLS, formatFecha, grupoDe } from '../columnas.js'
import Ayuda from './Ayuda.jsx'
import Modal from './Modal.jsx'
import SumaMedidor from './SumaMedidor.jsx'

function CamposPorColumna({ valores, onCambio, paso }) {
  return (
    <div className="scroll-cols">
      {MONTOS_COLS.map((c) => (
        <label key={c} className="col-campo" title={`${c}. ${LABELS[c]}`}>
          <span>{c}. {LABELS[c]} <Ayuda ancla={`c${c}`} texto={`${c}. ${LABELS[c]}`} /><em className="grupo">{grupoDe(c)}</em></span>
          <input type="number" step={paso} value={valores[c] ?? ''} onChange={(e) => onCambio(c, e.target.value)} />
        </label>
      ))}
    </div>
  )
}

export default function ModalCalificacion({ modal, onClose, onGuardado }) {
  const [form, setForm] = useState(modal.form)
  const [pestana, setPestana] = useState('basicos')
  const [error, setError] = useState('')
  const set = (k, v) => setForm({ ...form, [k]: v })
  const setMonto = (c, v) => setForm({ ...form, montos: { ...form.montos, [c]: v === '' ? 0 : Number(v) } })
  const setFactor = (c, v) => setForm({ ...form, factores: { ...form.factores, [c]: v === '' ? 0 : Number(v) } })

  function guardar() {
    setError('')
    if (!form.mercado || !form.instrumento || !form.fecha_pago) { setError('Mercado, instrumento y fecha pago son obligatorios'); return }
    onGuardado({
      ...form,
      secuencia: Number(form.secuencia) || 0,
      numero_dividendo: Number(form.numero_dividendo) || 0,
      valor_historico: Number(form.valor_historico) || 0,
      montos: form.montos, factores: form.factores,
    })
  }

  const titulo = modal.modo === 'crear' ? 'Ingresar Calificación' : `Modificar Calificación #${modal.id}`
  const pestanas = [['basicos', 'Datos básicos'], ['montos', 'Montos (8-37)'], ['factores', 'Factores']]

  return (
    <Modal titulo={titulo} ancho onClose={onClose}
      pie={<>
        <button className="btn" onClick={onClose}>Cancelar</button>
        <button className="btn prim" onClick={guardar}>Guardar</button>
      </>}>
      <div className="pestanas" role="tablist">
        {pestanas.map(([id, texto]) => (
          <button key={id} role="tab" aria-selected={pestana === id} className={pestana === id ? 'tab act' : 'tab'} onClick={() => setPestana(id)}>{texto}</button>
        ))}
      </div>

      {pestana === 'basicos' && (
        <div className="form-grid">
          <label>Mercado <Ayuda ancla="mercado" texto="Mercado" /> <select value={form.mercado} onChange={(e) => set('mercado', e.target.value)}><option value="">—</option><option>ACN</option><option>CFI</option><option>FM</option></select></label>
          <label>Instrumento <Ayuda ancla="instrumento" texto="Instrumento" /> <input value={form.instrumento} onChange={(e) => set('instrumento', e.target.value)} /></label>
          <label>Ejercicio <Ayuda ancla="ejercicio" texto="Ejercicio" /> <input type="number" value={form.ejercicio} onChange={(e) => set('ejercicio', Number(e.target.value))} /></label>
          <label>Fecha pago <Ayuda ancla="fecha-pago" texto="Fecha pago" /> <input type="date" value={formatFecha(form.fecha_pago)} onChange={(e) => set('fecha_pago', e.target.value)} /></label>
          <label>Secuencia evento <Ayuda ancla="secuencia" texto="Secuencia evento" /> <input type="number" value={form.secuencia} onChange={(e) => set('secuencia', e.target.value)} /></label>
          <label>N° dividendo <Ayuda ancla="numero-dividendo" texto="N° dividendo" /> <input type="number" value={form.numero_dividendo} onChange={(e) => set('numero_dividendo', e.target.value)} /></label>
          <label>Tipo sociedad <Ayuda ancla="tipo-sociedad" texto="Tipo sociedad" />
            <select value={form.tipo_sociedad} onChange={(e) => set('tipo_sociedad', e.target.value)}>
              <option value="A">Abierta (A)</option><option value="C">Cerrada (C)</option>
            </select>
          </label>
          <label>Valor histórico <Ayuda ancla="valor-historico" texto="Valor histórico" /> <input type="number" step="any" value={form.valor_historico} onChange={(e) => set('valor_historico', e.target.value)} /></label>
          <label>Origen <Ayuda ancla="origen" texto="Origen" />
            <select value={form.origen} onChange={(e) => set('origen', e.target.value)}>
              <option>corredor</option><option>entidad</option>
            </select>
          </label>
          <label className="chk"><input type="checkbox" checked={form.isfut} onChange={(e) => set('isfut', e.target.checked)} /> ISFUT <Ayuda ancla="isfut" texto="ISFUT" /></label>
        </div>
      )}

      {pestana === 'montos' && (
        <>
          <p className="nota">Montos por columna del certificado del SII. Cada grupo corresponde a una categoría de la hoja de homologación del HDU.</p>
          <CamposPorColumna valores={form.montos} onCambio={setMonto} paso="any" />
        </>
      )}

      {pestana === 'factores' && (
        <>
          <SumaMedidor factores={form.factores} />
          <CamposPorColumna valores={form.factores} onCambio={setFactor} paso="0.00000001" />
        </>
      )}

      {error && <p className="aviso err" role="alert">{error}</p>}
    </Modal>
  )
}
