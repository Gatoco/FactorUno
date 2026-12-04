import { useEffect, useRef } from 'react'
import Icon from './Icon.jsx'

// Diálogo accesible: Esc cierra, el foco entra al abrir y vuelve al disparador al cerrar.
export default function Modal({ titulo, onClose, ancho = false, children, pie }) {
  const caja = useRef(null)
  const cerrar = useRef(onClose)
  cerrar.current = onClose

  useEffect(() => {
    const previo = document.activeElement
    const tecla = (e) => { if (e.key === 'Escape') cerrar.current() }
    document.addEventListener('keydown', tecla)
    caja.current?.focus()
    return () => { document.removeEventListener('keydown', tecla); previo?.focus?.() }
  }, [])

  return (
    <div className="modal" role="dialog" aria-modal="true" aria-label={titulo}>
      <div className={ancho ? 'modal-caja ancha' : 'modal-caja'} ref={caja} tabIndex={-1}>
        <header className="modal-cab">
          <h2>{titulo}</h2>
          <button className="modal-x" aria-label="Cerrar" onClick={onClose}><Icon nombre="cerrar" /></button>
        </header>
        <div className="modal-cuerpo">{children}</div>
        {pie && <footer className="modal-botones">{pie}</footer>}
      </div>
    </div>
  )
}
