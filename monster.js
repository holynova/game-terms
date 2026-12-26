function monster(x, y, scale = 1, t = 0, hitAge = -1, floor = y) {
  const hit = hitAge >= 0 && hitAge < 0.43
  const recoil = hit ? Math.sin((Math.PI * hitAge) / 0.43) : 0
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(scale, scale)
  Frames.shadow(ctx, 36, (floor - y) / scale, 45, 5, 0.75 / (1 + (floor - y) * 0.07))
  const index = hit && hitAge > 0.066 ? 2 : !hit && t < -0.18 ? 1 : 0
  const h = index === 2 ? 64 : 54
  Frames.sprite(ctx, 'cast', index, 4 * recoil, 0, h + Math.sin(t * 4) * 1.04, 0)
  ctx.restore()
}
