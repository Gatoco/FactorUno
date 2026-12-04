import { useEffect, useState } from 'react'
import { api } from '../api.js'
import { convertirForm, vacia } from '../lib/formulario.js'
import CargaCsv from '../components/CargaCsv.jsx'
import ConfirmDialog from '../components/ConfirmDialog.jsx'
import Exportar from '../components/Exportar.jsx'
import Filtros from '../components/Filtros.jsx'
import Icon from '../components/Icon.jsx'
import ModalCalificacion from '../components/ModalCalificacion.jsx'
import ModalDetalle from '../components/ModalDetalle.jsx'
import TablaCalificaciones from '../components/TablaCalificaciones.jsx'

const SIN_FILTROS = { mercado: '', origen: '', periodo: '' }

export default function Calificaciones({ puedeEscribir, avisar, onTotal }) {
  const [filtros, setFiltros] = useState(SIN_FILTROS)
  const [filas, setFilas] = useState([])
  const [cargando, setCargando] = useState(false)
  const [modal, setModal] = useState(null) // { modo: 'crear'|'editar', id?, form }
  const [detalle, setDetalle] = useState(null)
  const [porEliminar, setPorEliminar] = useState(null)

  async function cargar(f = filtros) {
    setCargando(true)
    try {
      const r = await api.listar(f)
      setFilas(r); onTotal(r.length)
    } catch (e) {
      avisar(e.message, true)
    } finally {
      setCargando(false)
    }
  }

  useEffect(() => { cargar() }, [])

  async function guardar(data) {
    try {
      if (modal.modo === 'crear') await api.crear(data)
      else await api.modificar(modal.id, data)
      setModal(null); cargar(); avisar(modal.modo === 'crear' ? 'Calificación creada' : 'Calificación modificada')
    } catch (e) { avisar(e.message, true) }
  }

  async function eliminar() {
    const f = porEliminar
    setPorEliminar(null)
    try { await api.eliminar(f.id); cargar(); avisar('Eliminada') } catch (e) { avisar(e.message, true) }
  }

  async function calcular() {
    try { setDetalle(await api.calcular(detalle.id)); cargar(); avisar('Factores recalculados') }
    catch (e) { avisar(e.message, true) }
  }

  return (
    <>
      <Filtros filtros={filtros} setFiltros={setFiltros} onBuscar={() => cargar()}
        onLimpiar={() => { setFiltros(SIN_FILTROS); cargar(SIN_FILTROS) }} />
      {puedeEscribir && (
        <div className="toolbar">
          <button className="btn prim" onClick={() => setModal({ modo: 'crear', form: vacia() })}><Icon nombre="mas" />Ingresar</button>
          <CargaCsv onResultado={(r) => { cargar(); avisar(`Carga OK: ${r.insertados} insertados, ${r.actualizados} actualizados${r.errores?.length ? `, ${r.errores.length} errores` : ''}`) }} />
          <Exportar onAviso={avisar} />
        </div>
      )}
      <TablaCalificaciones filas={filas} cargando={cargando} puedeEscribir={puedeEscribir}
        onVer={async (f) => setDetalle(await api.obtener(f.id))}
        onModificar={async (f) => setModal({ modo: 'editar', id: f.id, form: convertirForm(await api.obtener(f.id)) })}
        onEliminar={setPorEliminar} />

      {modal && <ModalCalificacion modal={modal} onClose={() => setModal(null)} onGuardado={guardar} />}
      {detalle && <ModalDetalle detalle={detalle} puedeEscribir={puedeEscribir} onClose={() => setDetalle(null)} onCalcular={calcular} />}
      {porEliminar && (
        <ConfirmDialog titulo="Eliminar calificación"
          mensaje={`¿Eliminar ${porEliminar.instrumento} ej.${porEliminar.ejercicio}? Se borran también sus montos y factores.`}
          onConfirmar={eliminar} onCancelar={() => setPorEliminar(null)} />
      )}
    </>
  )
}
