import { sumaBase } from '../columnas.js'

// Regla del cliente hecha visible: la suma de los factores 8-19 no puede superar 1.
export default function SumaMedidor({ factores }) {
  const suma = sumaBase(factores)
  const excede = suma > 1 + 1e-8
  const pct = Math.min(suma, 1) * 100
  return (
    <div className={excede ? 'medidor mal' : 'medidor'}>
      <div className="medidor-texto">
        <strong>Suma factores 8–19: {suma.toFixed(8)}</strong>
        {excede ? <span className="peligro-texto">¡supera 1!</span> : <span className="dim medidor-ok">(≤ 1 ✓)</span>}
      </div>
      <div className="medidor-pista" role="meter" aria-valuemin={0} aria-valuemax={1} aria-valuenow={Math.min(suma, 1)} aria-label="Suma de factores 8 a 19">
        <div className="medidor-barra" style={{ width: `${pct}%` }} />
      </div>
    </div>
  )
}
