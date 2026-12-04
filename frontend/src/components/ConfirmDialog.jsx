import Modal from './Modal.jsx'

export default function ConfirmDialog({ titulo, mensaje, etiqueta = 'Eliminar', onConfirmar, onCancelar }) {
  return (
    <Modal titulo={titulo} onClose={onCancelar}
      pie={<>
        <button className="btn" onClick={onCancelar}>Cancelar</button>
        <button className="btn peligro-solido" onClick={onConfirmar}>{etiqueta}</button>
      </>}>
      <p>{mensaje}</p>
    </Modal>
  )
}
