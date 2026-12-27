import { useEffect, useRef } from 'react'
// Lightweight particle network. Pauses when tab hidden; static if reduced motion.
export default function Background() {
  const ref = useRef(null)
  useEffect(() => {
    const c = ref.current, ctx = c.getContext('2d')
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    let w, h, raf, pts = [], mouse = { x: -999, y: -999 }
    const resize = () => {
      w = c.width = c.offsetWidth; h = c.height = c.offsetHeight
      pts = Array.from({ length: Math.min(70, Math.floor(w / 18)) }, () => ({ x: Math.random() * w, y: Math.random() * h, vx: (Math.random() - .5) * .3, vy: (Math.random() - .5) * .3 }))
    }
    const draw = () => {
      ctx.clearRect(0, 0, w, h)
      for (const p of pts) {
        if (!still) { p.x += p.vx; p.y += p.vy }
        if (p.x < 0 || p.x > w) p.vx *= -1
        if (p.y < 0 || p.y > h) p.vy *= -1
        ctx.fillStyle = '#8b8bff66'; ctx.beginPath(); ctx.arc(p.x, p.y, 1.4, 0, 7); ctx.fill()
      }
      for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) {
        const d = Math.hypot(pts[i].x - pts[j].x, pts[i].y - pts[j].y)
        if (d < 120) { ctx.strokeStyle = `rgba(110,130,255,${(1 - d / 120) * .25})`; ctx.beginPath(); ctx.moveTo(pts[i].x, pts[i].y); ctx.lineTo(pts[j].x, pts[j].y); ctx.stroke() }
      }
      const g = ctx.createRadialGradient(mouse.x, mouse.y, 0, mouse.x, mouse.y, 220)
      g.addColorStop(0, 'rgba(79,124,255,.14)'); g.addColorStop(1, 'transparent'); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h)
      if (!still && !document.hidden) raf = requestAnimationFrame(draw)
      else if (!still) raf = setTimeout(() => requestAnimationFrame(draw), 300)
    }
    const move = e => { const r = c.getBoundingClientRect(); mouse = { x: e.clientX - r.left, y: e.clientY - r.top } }
    resize(); draw()
    addEventListener('resize', resize); addEventListener('pointermove', move)
    return () => { cancelAnimationFrame(raf); removeEventListener('resize', resize); removeEventListener('pointermove', move) }
  }, [])
  return <canvas ref={ref} aria-hidden className="absolute inset-0 h-full w-full" />
}
