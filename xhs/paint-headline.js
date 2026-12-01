// Canvas paints the already-loaded package fonts before the poster snapshot is created.
const splitCssList = (value) => value.split(/,(?![^()]*\))/).map((part) => part.trim())

function makeGradient(context, value, x, y, width, height) {
  // computed style drops the angle when it is the default 180deg
  const match = /^linear-gradient\((?:([-\d.]+)deg, )?(.+)\)$/.exec(value)
  if (!match) return null
  const radians = Number(match[1] || 180) * Math.PI / 180
  const dx = Math.sin(radians)
  const dy = -Math.cos(radians)
  const radius = (Math.abs(dx) * width + Math.abs(dy) * height) / 2
  const centerX = x + width / 2
  const centerY = y + height / 2
  const gradient = context.createLinearGradient(
    centerX - dx * radius, centerY - dy * radius,
    centerX + dx * radius, centerY + dy * radius,
  )
  const stops = splitCssList(match[2])
  stops.forEach((part, index) => {
    const stop = /^(.*) ([-\d.]+)%$/.exec(part)
    gradient.addColorStop(stop ? Number(stop[2]) / 100 : index / (stops.length - 1), stop ? stop[1] : part)
  })
  return gradient
}

function textBaseline(chunk) {
  const marker = document.createElement('span')
  marker.style.cssText = 'display:inline-block;width:0;height:0;padding:0;margin:0;vertical-align:baseline'
  const position = chunk.style.position
  chunk.style.position = 'relative'
  chunk.appendChild(marker)
  const baseline = marker.offsetTop
  marker.remove()
  chunk.style.position = position
  return baseline
}

function paintText(chunk) {
  const style = getComputedStyle(chunk)
  const padding = Math.ceil(parseFloat(style.fontSize) * 0.45) + 4
  const width = chunk.offsetWidth
  const height = chunk.offsetHeight
  const canvas = document.createElement('canvas')
  canvas.width = width + padding * 2
  canvas.height = height + padding * 2
  const context = canvas.getContext('2d')
  if (!context) throw new Error('Canvas 2D 不可用')
  context.textBaseline = 'alphabetic'
  const baseline = padding + textBaseline(chunk)
  const children = Array.from(chunk.children)
  let left = padding + parseFloat(style.paddingLeft)
  const runs = (children.length ? children : [chunk]).map((span) => {
    const computed = getComputedStyle(span)
    const font = `${computed.fontStyle} ${computed.fontWeight} ${computed.fontSize} ${computed.fontFamily}`
    context.font = font
    const run = { text: span.textContent, font, left }
    left += context.measureText(run.text).width
    return run
  })
  const gradient = makeGradient(context, style.backgroundImage, padding, padding, width, height)
  const fill = gradient || style.color
  if (style.textShadow !== 'none') {
    const shadows = splitCssList(style.textShadow).reverse()
    for (const shadow of shadows) {
      const match = /^(rgba?\([^)]+\)) ([-\d.]+)px ([-\d.]+)px ([-\d.]+)px$/.exec(shadow)
      if (!match) continue
      const [, color, x, y, blur] = match
      const radius = Number(blur)
      context.fillStyle = color
      for (const run of runs) {
        context.font = run.font
        if (radius) {
          // Draw the glow only by moving the solid glyph outside the canvas.
          const distance = canvas.width + padding
          context.shadowColor = color
          context.shadowBlur = radius
          context.shadowOffsetX = distance + Number(x)
          context.shadowOffsetY = Number(y)
          context.fillText(run.text, run.left - distance, baseline)
          context.shadowColor = 'transparent'
          context.shadowBlur = context.shadowOffsetX = context.shadowOffsetY = 0
        } else {
          context.fillText(run.text, run.left + Number(x), baseline + Number(y))
        }
      }
    }
  }
  context.fillStyle = fill
  const outline = parseFloat(style.getPropertyValue('-webkit-text-stroke-width'))
  context.lineJoin = 'round'
  for (const run of runs) {
    context.font = run.font
    context.fillText(run.text, run.left, baseline)
    if (outline) {
      context.lineWidth = outline
      context.strokeStyle = style.getPropertyValue('-webkit-text-stroke-color')
      context.strokeText(run.text, run.left, baseline)
    }
  }
  const image = document.createElement('img')
  image.setAttribute('data-poster-glyphs', '')
  image.alt = ''
  image.src = canvas.toDataURL('image/png')
  Object.assign(image.style, {
    position: 'absolute',
    top: -padding + 'px',
    left: -padding + 'px',
    width: canvas.width + 'px',
    height: canvas.height + 'px',
    maxWidth: 'none',
  })
  return image
}

export function paintHeadlineForSnapshot(original, clone) {
  const chunks = Array.from(original.querySelectorAll('.chunk'))
  const copies = Array.from(clone.querySelectorAll('.chunk'))
  for (let index = 0; index < chunks.length; index++) {
    const chunk = chunks[index]
    const copy = copies[index]
    const fontStack = chunk.style.fontFamily + Array.from(chunk.children).map((span) => span.style.fontFamily).join()
    if (!fontStack.includes('WordArt ')) continue
    const image = paintText(chunk)
    copy.textContent = ''
    copy.style.position = 'relative'
    copy.style.backgroundImage = 'none'
    copy.style.textShadow = 'none'
    copy.appendChild(image)
  }
}
