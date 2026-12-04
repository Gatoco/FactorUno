export const vacia = () => ({
  ejercicio: new Date().getFullYear(),
  mercado: '',
  instrumento: '',
  fecha_pago: '',
  secuencia: '',
  numero_dividendo: '',
  tipo_sociedad: 'A',
  valor_historico: '',
  isfut: false,
  origen: 'corredor',
  montos: {},
  factores: {},
})

export function convertirForm(f) {
  return {
    ejercicio: f.ejercicio, mercado: f.mercado, instrumento: f.instrumento,
    fecha_pago: f.fecha_pago, secuencia: f.secuencia, numero_dividendo: f.numero_dividendo,
    tipo_sociedad: f.tipo_sociedad, valor_historico: f.valor_historico, isfut: !!f.isfut,
    origen: f.origen, montos: f.montos || {}, factores: f.factores || {},
  }
}
