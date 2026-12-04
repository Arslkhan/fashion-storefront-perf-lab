/** Neutral placeholder artwork. No external images, no branding. */

const shade = (hex: string, amount: number) => {
  const n = Number.parseInt(hex.slice(1), 16)
  const channel = (shift: number) =>
    Math.max(0, Math.min(255, ((n >> shift) & 255) + amount))
      .toString(16)
      .padStart(2, '0')
  return `#${channel(16)}${channel(8)}${channel(0)}`
}

export function placeholderSvg(opts: {
  hex: string
  label: string
  variant: number
  width: number
  height: number
}): string {
  const { hex, label, variant, width, height } = opts
  const top = shade(hex, 28)
  const bottom = shade(hex, -22)
  const cx = width * (0.3 + (variant % 3) * 0.2)
  const r = Math.min(width, height) * 0.28
  const safe = label.replace(/[<>&"]/g, '')
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${safe}">
<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bottom}"/></linearGradient></defs>
<rect width="100%" height="100%" fill="url(#g)"/>
<circle cx="${cx}" cy="${height * 0.42}" r="${r}" fill="#ffffff" fill-opacity="0.14"/>
<rect x="${width * 0.2}" y="${height * 0.62}" width="${width * 0.6}" height="${height * 0.04}" rx="${height * 0.02}" fill="#ffffff" fill-opacity="0.22"/>
<text x="50%" y="${height * 0.9}" text-anchor="middle" font-family="system-ui, sans-serif" font-size="${Math.round(width * 0.04)}" fill="#ffffff" fill-opacity="0.8">${safe}</text>
</svg>`
}
