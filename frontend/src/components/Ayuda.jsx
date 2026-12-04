export default function Ayuda({ ancla, texto }) {
  return (
    <a className="ayuda" href={`/ayuda#${ancla}`} target="_blank" rel="noreferrer"
      title={`Ayuda: ${texto}`} aria-label={`Ayuda: ${texto}`} onClick={(e) => e.stopPropagation()}>?</a>
  )
}
