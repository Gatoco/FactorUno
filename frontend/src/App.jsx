import { useEffect, useRef, useState } from 'react'
import { api, getToken, guardarSesion, limpiarSesion } from './api.js'
import Auditoria from './components/Auditoria.jsx'
import Icon from './components/Icon.jsx'
import Login from './components/Login.jsx'
import Toast from './components/Toast.jsx'
import Calificaciones from './pages/Calificaciones.jsx'
import './styles/tokens.css'
import './styles/base.css'
import './styles/layout.css'
import './styles/components.css'

export default function App() {
  const [sesion, setSesion] = useState(null)
  const [verificando, setVerificando] = useState(true)
  const [vista, setVista] = useState('calificaciones') // calificaciones | auditoria
  const [total, setTotal] = useState(null)
  const [aviso, setAviso] = useState(null)
  const temporizador = useRef(null)

  function avisar(msg, error = false) {
    setAviso({ msg, error })
    clearTimeout(temporizador.current)
    temporizador.current = setTimeout(() => setAviso(null), 5000)
  }

  useEffect(() => {
    if (!getToken()) { setVerificando(false); return }
    api.me().then(setSesion).catch(() => setSesion(null)).finally(() => setVerificando(false))
  }, [])

  useEffect(() => {
    const expirar = () => setSesion(null)
    window.addEventListener('sesion-expirada', expirar)
    return () => window.removeEventListener('sesion-expirada', expirar)
  }, [])

  if (verificando) return <div className="pantalla-carga">Verificando sesión…</div>
  if (!sesion) return <Login onLogin={(data) => { guardarSesion(data); setSesion({ usuario: data.usuario, rol: data.rol }) }} />

  const puedeEscribir = sesion.rol === 'admin' || sesion.rol === 'analista'
  const salir = () => { limpiarSesion(); setSesion(null); setVista('calificaciones'); setTotal(null) }
  const nav = [['calificaciones', 'Calificaciones', 'lista'], ...(puedeEscribir ? [['auditoria', 'Auditoría', 'auditoria']] : [])]

  return (
    <div className="shell">
      <aside className="lateral">
        <div className="lateral-marca">
          <span className="marca">FactorUno</span>
          <span className="lateral-sub">Mantenedor nuam</span>
        </div>
        <nav className="lateral-nav" aria-label="Secciones">
          {nav.map(([id, texto, icono]) => (
            <button key={id} className={vista === id ? 'nav-item act' : 'nav-item'} aria-current={vista === id ? 'page' : undefined} onClick={() => setVista(id)}>
              <Icon nombre={icono} />{texto}
            </button>
          ))}
        </nav>
        <div className="usuario">
          <div className="usuario-datos">
            <span className="usuario-nombre">{sesion.usuario}</span>
            <span className="rol">{sesion.rol}</span>
          </div>
          <button className="btn-salir" onClick={salir}><Icon nombre="salir" />Salir</button>
        </div>
      </aside>

      <main className="contenido">
        <header className="pagina-cab">
          <h1>{vista === 'calificaciones' ? 'Calificaciones tributarias' : 'Log de auditoría'}</h1>
          <p className="sub">
            {vista === 'calificaciones'
              ? `Montos a factores · local por corredor${total !== null ? ` · ${total} ${total === 1 ? 'registro' : 'registros'}` : ''}`
              : 'Todo ingreso, cambio, eliminación y carga queda registrado con su usuario'}
          </p>
        </header>
        {vista === 'calificaciones'
          ? <Calificaciones puedeEscribir={puedeEscribir} avisar={avisar} onTotal={setTotal} />
          : <Auditoria />}
      </main>
      <Toast aviso={aviso} />
    </div>
  )
}
