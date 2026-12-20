/**
 * Devuelve el `id` del único elemento de la lista cuando hay exactamente uno,
 * para preseleccionarlo por defecto en un combo/Select. Si hay cero o varios
 * elementos devuelve "" (cadena vacía) para forzar que el usuario elija.
 */
export function defaultUnico<T extends { id: string }>(lista?: T[]): string {
  return lista && lista.length === 1 ? lista[0].id : "";
}
