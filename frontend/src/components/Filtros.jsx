export default function Filtros({ filtros, setFiltros, onBuscar, onLimpiar }) {
  return (
    <form className="filtros" onSubmit={(e) => { e.preventDefault(); onBuscar() }}>
      <label>Mercado
        <select value={filtros.mercado} onChange={(e) => setFiltros({ ...filtros, mercado: e.target.value })}>
          <option value="">Todos</option><option>ACN</option><option>CFI</option><option>FM</option>
        </select>
      </label>
      <label>Origen
        <select value={filtros.origen} onChange={(e) => setFiltros({ ...filtros, origen: e.target.value })}>
          <option value="">Todos</option><option>corredor</option><option>entidad</option>
        </select>
      </label>
      <label>Período comercial
        <input type="number" value={filtros.periodo} onChange={(e) => setFiltros({ ...filtros, periodo: e.target.value })} placeholder="2025" />
      </label>
      <button type="submit" className="btn prim">Buscar</button>
      <button type="button" className="btn" onClick={onLimpiar}>Limpiar</button>
    </form>
  )
}
