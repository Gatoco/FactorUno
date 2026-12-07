import { useState } from 'react'
import { api } from '../api.js'

export default function Login({ onLogin }) {
  const [usuario, setUsuario] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [enviando, setEnviando] = useState(false)

  async function entrar(e) {
    e.preventDefault()
    setError('')
    setEnviando(true)
    try {
      onLogin(await api.login(usuario, password))
    } catch (err) {
      setError(err.message)
    } finally {
      setEnviando(false)
    }
  }

  return (
    <div className="login">
      <aside className="login-marca">
        <svg className="login-marca-arte" viewBox="0 0 760 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
          <g fill="none" stroke="rgba(255,255,255,.9)" strokeWidth="1.25">
            <path d="M-40 250 C 200 120, 520 400, 800 210" />
            <path d="M-40 470 C 220 350, 540 640, 800 430" />
            <path d="M-40 700 C 180 590, 560 860, 800 640" />
          </g>
        </svg>
        <p className="marca">FactorUno</p>
        <div>
          <h1>Calificaciones tributarias</h1>
          <p>Mantenedor para corredores de nuam. Convierte los montos del certificado en factores y valida que su suma no supere 1.</p>
        </div>
        <p className="login-pie">Proyecto Integrado · INACAP</p>
      </aside>
      <main className="login-form-wrap">
        <form className="login-form" onSubmit={entrar}>
          <h2>Acceso restringido</h2>
          <label>Usuario
            <input value={usuario} onChange={(e) => setUsuario(e.target.value)} autoFocus autoComplete="username" />
          </label>
          <label>Contraseña
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />
          </label>
          {error && <p className="aviso err" role="alert">{error}</p>}
          <button className="btn prim ancho-total" disabled={enviando}>{enviando ? 'Ingresando…' : 'Ingresar'}</button>
        </form>
      </main>
    </div>
  )
}
