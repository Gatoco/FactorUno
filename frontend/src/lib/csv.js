// Campos base obligatorios del archivo de carga (hoja 3.1 Archivo de carga del HDU)
const CAMPOS_BASE = ['ejercicio', 'mercado', 'instrumento', 'fecha', 'secuencia', 'numero_dividendo', 'tipo_sociedad']

export function analizarCsv(texto) {
  const lineas = texto.split(/\r?\n/).filter((l) => l.trim() !== '')
  if (!lineas.length) return { encabezado: [], filas: [], problemas: ['El archivo está vacío.'] }
  const sep = (lineas[0].match(/;/g) || []).length > (lineas[0].match(/,/g) || []).length ? ';' : ','
  const partir = (l) => l.split(sep).map((c) => c.trim().replace(/^"|"$/g, ''))
  const encabezado = partir(lineas[0])
  const filas = lineas.slice(1).map(partir)
  const planas = encabezado.map((c) => c.toLowerCase())
  const problemas = []
  const faltantes = CAMPOS_BASE.filter((c) => !planas.some((h) => h.startsWith(c)))
  if (faltantes.length) problemas.push(`Faltan columnas obligatorias: ${faltantes.join(', ')}.`)
  const idxFecha = planas.findIndex((c) => c.startsWith('fecha'))
  const idxTipo = planas.findIndex((c) => c.startsWith('tipo_sociedad'))
  filas.forEach((f, i) => {
    const linea = i + 2
    if (f.length !== encabezado.length) { problemas.push(`Línea ${linea}: ${f.length} columnas contra ${encabezado.length} de la cabecera.`); return }
    if (idxFecha >= 0 && !/^\d{4}-\d{2}-\d{2}/.test(f[idxFecha])) problemas.push(`Línea ${linea}: fecha «${f[idxFecha]}» no está en formato AAAA-MM-DD.`)
    if (idxTipo >= 0 && !['A', 'C'].includes((f[idxTipo] || '').toUpperCase())) problemas.push(`Línea ${linea}: tipo de sociedad «${f[idxTipo]}» debe ser A o C.`)
  })
  return { encabezado, filas, problemas }
}
