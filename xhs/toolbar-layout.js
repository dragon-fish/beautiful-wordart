const controlGap = 10
const maximumStatusInset = 72

function visible(rect) {
  return rect && Number.isFinite(rect.left) && Number.isFinite(rect.right) &&
    Number.isFinite(rect.top) && Number.isFinite(rect.bottom) &&
    rect.right > rect.left && rect.bottom > rect.top
}

function inset(value, limit) {
  return Number.isFinite(value) ? Math.max(0, Math.min(value, limit)) : 0
}

export function toolbarInsets(info, viewportWidth, viewportHeight) {
  const menu = info.menuButtons || {}
  const buttons = visible(menu.capsule) ? [menu.capsule] :
    [menu.back, menu.me, menu.share].filter(visible)
  const safe = info.safeArea || {}
  const width = Number.isFinite(info.windowWidth) && info.windowWidth > 0 ? info.windowWidth : viewportWidth
  const height = Number.isFinite(info.windowHeight) && info.windowHeight > 0 ? info.windowHeight : viewportHeight

  // The viewport can resize before the native bridge reports the new orientation.
  if (Math.abs(width - viewportWidth) > 12) return null

  const statusTop = inset(info.statusBarHeight, maximumStatusInset)
  const horizontalInsetLimit = Math.min(width * 0.33, Math.max(0, width - 220))
  const result = {
    top: safe.top <= maximumStatusInset ? inset(safe.top, maximumStatusInset) : statusTop,
    left: inset(safe.left, horizontalInsetLimit),
    right: inset(width - safe.right, horizontalInsetLimit),
    posterLeft: 0,
    posterRight: 0,
  }
  for (const button of buttons) {
    if (button.top >= height || button.bottom <= 0 || button.right <= 0 || button.left >= width) continue
    const isTall = button.bottom - button.top > button.right - button.left
    const extendsBelowHeader = button.bottom > result.top + 64
    if (isTall || extendsBelowHeader) {
      if (button.left >= width * 0.67) {
        const space = inset(width - button.left + controlGap, horizontalInsetLimit)
        result.right = Math.max(result.right, space)
        result.posterRight = Math.max(result.posterRight, space)
        continue
      }
      if (button.right <= width * 0.33) {
        const space = inset(button.right + controlGap, horizontalInsetLimit)
        result.left = Math.max(result.left, space)
        result.posterLeft = Math.max(result.posterLeft, space)
        continue
      }
    }
    // Ordinary horizontal controls are just above the toolbar.
    if (button.bottom <= maximumStatusInset + 24) result.top = Math.max(result.top, button.bottom)
  }
  return result
}
