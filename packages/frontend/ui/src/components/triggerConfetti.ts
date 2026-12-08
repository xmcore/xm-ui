export function triggerConfetti() {
  const canvas = document.createElement('canvas')
  canvas.style.position = 'fixed'
  canvas.style.top = '0'
  canvas.style.left = '0'
  canvas.style.width = '100vw'
  canvas.style.height = '100vh'
  canvas.style.pointerEvents = 'none'
  canvas.style.zIndex = '99999'
  document.body.appendChild(canvas)

  const ctx = canvas.getContext('2d')
  if (!ctx) return

  let width = (canvas.width = window.innerWidth)
  let height = (canvas.height = window.innerHeight)

  const colors = ['#2f7ef6', '#fbbf24', '#ef4444', '#10b981', '#8b5cf6', '#ff007f']
  const particles = Array.from({ length: 120 }, () => ({
    x: width / 2,
    y: height * 0.65,
    vx: (Math.random() - 0.5) * 22,
    vy: (Math.random() - 0.7) * 22 - 7,
    size: Math.random() * 6 + 3,
    color: colors[Math.floor(Math.random() * colors.length)],
    alpha: 1,
    gravity: 0.38,
    resistance: 0.975
  }))

  function animate() {
    if (particles.every(p => p.alpha <= 0)) {
      canvas.remove()
      return
    }
    ctx!.clearRect(0, 0, width, height)
    particles.forEach(p => {
      p.vx *= p.resistance
      p.vy = p.vy * p.resistance + p.gravity
      p.x += p.vx
      p.y += p.vy
      p.alpha -= 0.015

      if (p.alpha > 0) {
        ctx!.fillStyle = p.color
        ctx!.globalAlpha = p.alpha
        ctx!.beginPath()
        ctx!.arc(p.x, p.y, p.size, 0, Math.PI * 2)
        ctx!.fill()
      }
    })
    requestAnimationFrame(animate)
  }
  animate()
}
