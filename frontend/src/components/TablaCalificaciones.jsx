import { formatFecha } from '../columnas.js'

export default function TablaCalificaciones({ filas, cargando, puedeEscribir, onVer, onModificar, onEliminar }) {
  return (
    <div className="tabla-marco">
      <table className="grilla">
        <thead>
          <tr>
            <th>Ejercicio</th><th>Mercado</th><th>Instrumento</th><th>Fecha pago</th>
            <th>Secuencia</th><th>N° dividendo</th><th>Tipo soc.</th><th>ISFUT</th>
            <th>Origen</th><th>Fuente</th><th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {cargando && <tr><td colSpan={11} className="centro"><span className="spinner" aria-hidden="true"></span>Cargando…</td></tr>}
          {!cargando && filas.length === 0 && <tr><td colSpan={11} className="centro">Sin calificaciones. Usa «Ingresar» o carga un CSV.</td></tr>}
          {filas.map((f) => (
            <tr key={f.id}>
              <td data-l="Ejercicio" className="num">{f.ejercicio}</td>
              <td data-l="Mercado">{f.mercado}</td>
              <td data-l="Instrumento" className="instrumento">{f.instrumento}</td>
              <td data-l="Fecha pago" className="num">{formatFecha(f.fecha_pago)}</td>
              <td data-l="Secuencia" className="num">{f.secuencia}</td>
              <td data-l="N° dividendo" className="num">{f.numero_dividendo}</td>
              <td data-l="Tipo soc."><span className={f.tipo_sociedad === 'A' ? 'tag tag-a' : 'tag tag-c'} title={f.tipo_sociedad === 'A' ? 'Sociedad abierta' : 'Sociedad cerrada'}>{f.tipo_sociedad}</span></td>
              <td data-l="ISFUT">{f.isfut ? <span className="tag tag-ok">Sí</span> : <span className="vacio">—</span>}</td>
              <td data-l="Origen" className="dim">{f.origen}</td>
              <td data-l="Fuente" className="dim">{f.fuente}</td>
              <td data-l="Acciones" className="acciones">
                <button onClick={() => onVer(f)}>Ver</button>
                {puedeEscribir && <button onClick={() => onModificar(f)}>Modificar</button>}
                {puedeEscribir && <button className="peligro" onClick={() => onEliminar(f)}>Eliminar</button>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
