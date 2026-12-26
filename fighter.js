// Phase 0 = guard, 1 = anticipation, 2 = contact, 3 = ready.
// Anchors correspond to the pelvis; weapon tips meet the logical contact point.
function fighter(x, y, scale, phase, weapon = 'hammer') {
  const p = clamp(phase / 3) * 3
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(scale, scale)
  Frames.shadow(ctx, 0, 0, 39, 4, 0.74)
  if (weapon === 'dash') {
    Frames.sprite(ctx, 'knight', 1, 0, 0, 62, 0.55)
  } else if (weapon === 'cast') {
    const u = Math.sin((p * Math.PI) / 3)
    Frames.sprite(ctx, 'guild', 0, 4 + 5 * u, 0, 57, 0.43)
    shine(34, -45, 12 + u * 7, '#74d4ff')
  } else if (weapon === 'spear') {
    const index = p < 0.27 || p >= 2.84 ? 6 : p < 1.87 || p > 2.35 ? 7 : 8
    const reach = index === 8
    Frames.sprite(ctx, 'cast', index, reach ? 63 : -p * 2, 0, reach ? 55 : 64, reach ? 1 : 0.54)
  } else {
    const index =
      p < 0.22 || p >= 2.91
        ? 0
        : p < 0.49
          ? 2
          : p < 0.77
            ? 3
            : p < 1.31
              ? 4
              : p < 1.83
                ? 5
                : p < 2.13
                  ? 6
                  : p < 2.58
                    ? 7
                    : 8
    const height = [71, 63, 56, 77, 73, 83, 59, 58, 71][index]
    const pivot = [0.55, 0.52, 0.46, 0.55, 0.62, 0.59, 0.39, 0.42, 0.5][index]
    const thrust = p < 1 ? -5 * p : p < 2 ? -5 + 13 * (p - 1) : 8 * (3 - p)
    if (p > 1.35 && p < 2.16) {
      const start = -2.26,
        end = Math.max(start, Math.min(0.05, (p - 2) * 3.55))
      const alpha = clamp((2.16 - p) * 5)
      ctx.save()
      ctx.globalAlpha *= alpha
      for (const [r, l, col] of [
        [62, 9, '#ef77174a'],
        [63, 3, '#fff0a4cc'],
        [68, 1, '#fffada'],
      ]) {
        ctx.beginPath()
        ctx.arc(4, -42, r, start, end)
        ctx.strokeStyle = col
        ctx.lineWidth = l
        ctx.stroke()
      }
      ctx.restore()
    }
    if (index === 6) Frames.sprite(ctx, 'knight', 6, 66, 0, height, 1)
    else Frames.sprite(ctx, 'knight', index, thrust, 0, height, pivot)
  }
  ctx.restore()
}
