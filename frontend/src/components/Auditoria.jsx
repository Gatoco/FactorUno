import { useEffect, useState } from 'react'
import { api } from '../api.js'

export default function Auditoria() {
  const [rows, setRows] = useState([])
  useEffect(() => { api.auditoria().then(setRows).catch(() => {}) }, [])
  return (
    <div className="tabla-marco">
      <table className="grilla">
        <thead><tr><th>#</th><th>Fecha</th><th>Acción</th><th>Registro</th><th>Detalle</th><th>Usuario</th></tr></thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id}>
              <td data-l="#" className="num">{r.id}</td>
              <td data-l="Fecha" className="num">{r.fecha}</td>
              <td data-l="Acción"><span className={`tag accion-${String(r.accion || '').toLowerCase()}`}>{r.accion}</span></td>
              <td data-l="Registro" className="num">{r.registro_id ?? ''}</td>
              <td data-l="Detalle">{r.detalle}</td>
              <td data-l="Usuario" className="dim">{r.usuario}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
