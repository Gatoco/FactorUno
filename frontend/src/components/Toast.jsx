export default function Toast({ aviso }) {
  if (!aviso) return null
  return <div className={aviso.error ? 'toast err' : 'toast'} role={aviso.error ? 'alert' : 'status'}>{aviso.msg}</div>
}
