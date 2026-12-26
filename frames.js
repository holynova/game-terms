// Atlas coordinates are source pixels. Sprite origins are normalized.
const Frames = (() => {
  const sheets = new Map(),
    pending = []
  function add(name, cells, data) {
    const image = new Image()
    sheets.set(name, { image, cells })
    pending.push(
      new Promise((resolve, reject) => {
        image.onload = resolve
        image.onerror = () => reject(new Error(name))
        image.src = 'data:image/webp;base64,' + data
      }),
    )
  }
  function sprite(c, key, index, x, y, height, ax = 0.5, ay = 1, width) {
    const { image, cells } = sheets.get(key),
      [sx, sy, sw, sh] = cells[index]
    const w = width ?? (height * sw) / sh
    c.drawImage(image, sx, sy, sw, sh, x - ax * w, y - ay * height, w, height)
  }
  function cover(c, key, index, w, h, zoom = 1, x = 0.5, y = 0.5) {
    const { image, cells } = sheets.get(key),
      [sx, sy, sw, sh] = cells[index]
    const k = Math.max(w / sw, h / sh) * zoom
    c.drawImage(image, sx + (sw - w / k) * x, sy + (sh - h / k) * y, w / k, h / k, 0, 0, w, h)
  }
  function shadow(c, x, y, rx, ry, opacity = 0.55) {
    c.save()
    c.translate(x, y)
    c.scale(rx, ry)
    const g = c.createRadialGradient(0, 0, 0, 0, 0, 1)
    g.addColorStop(0, 'rgba(18,12,21,' + opacity + ')')
    g.addColorStop(1, 'rgba(18,12,21,0)')
    c.fillStyle = g
    c.fillRect(-1, -1, 2, 2)
    c.restore()
  }
  function ready(start) {
    Promise.all(pending).then(start, () => {
      document.getElementById('app').textContent = '画面载入失败，请刷新或重新解压完整离线包。'
    })
  }
  return { add, sprite, cover, shadow, ready }
})()
