/** Offline placeholder artwork for stories: a gradient SVG as a data URI. */
export function placeholder(width: number, height: number, hex = '#8e9aaf'): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${hex}"/><stop offset="1" stop-color="#3d4452"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#g)"/></svg>`
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`
}

export const productImage = (n = 0, hex?: string) => ({
  src: placeholder(800, 1000, hex),
  alt: `Placeholder product, view ${n + 1}`,
  width: 800,
  height: 1000,
})
