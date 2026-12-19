export const formatoPrecio = (precio: number) => {
  return new Intl.NumberFormat("es-PY", {
    style: "currency",
    currency: "PYG",
  }).format(precio);
};

// Formatea un número con separador de miles (ej: 4000000 -> "4.000.000")
export const formatMiles = (value?: number | null): string => {
  if (value === null || value === undefined || Number.isNaN(value)) return "";
  return new Intl.NumberFormat("es-PY").format(value);
};

// Convierte un texto con separadores de miles a número (ej: "4.000.000" -> 4000000)
export const parseMiles = (value: string): number => {
  const digits = value.replace(/\D/g, "");
  return digits ? Number(digits) : 0;
};
