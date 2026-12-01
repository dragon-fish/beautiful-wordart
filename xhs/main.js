import { render, randomSeed } from '../src/index.js'
import { domToCanvas } from '../vendor/modern-screenshot.js'
import { paintHeadlineForSnapshot } from './paint-headline.js'
import { toolbarInsets } from './toolbar-layout.js'

const byId = (id) => document.getElementById(id)
const poster = byId('poster')
// Faces declared in fonts/fonts.css; the container cannot reach web fonts.
const FONTS = ['WordArt Zhi Mang Xing', 'WordArt Ma Shan Zheng', 'WordArt Maoken Round', 'WordArt Serif Black']
  .map((family) => ({ family, weight: 400 }))
const frame = byId('frame')
const input = byId('text')
const generateButton = byId('generate')
const reroll = byId('reroll')
const save = byId('download')
const share = byId('share')
let seed = randomSeed()
let posterReady
let toastTimer

function toast(message) {
  const status = byId('toast')
  status.textContent = message
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => { status.textContent = '' }, 3500)
}

function fitView() {
  const sticker = poster.firstElementChild
  const width = sticker.offsetWidth
  const height = sticker.offsetHeight
  const viewport = byId('viewport')
  const style = getComputedStyle(viewport)
  const availableWidth = viewport.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight)
  const heightOnScreen = window.visualViewport ? window.visualViewport.height : window.innerHeight
  const availableHeight = heightOnScreen - byId('toolbar').offsetHeight - byId('source-credit').offsetHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom)
  const scale = Math.min(1, availableWidth / width, Math.max(availableHeight, 240) / height)
  sticker.style.transform = `scale(${scale})`
  frame.style.width = width * scale + 'px'
  frame.style.height = height * scale + 'px'
}

function generate() {
  const text = input.value.trim() || input.placeholder
  posterReady = render(poster, { text, seed, fonts: FONTS })
  fitView()
}

generateButton.addEventListener('click', generate)
input.addEventListener('keydown', (event) => {
  if (event.key === 'Enter' && !event.isComposing && event.keyCode !== 229) {
    event.preventDefault()
    generateButton.click()
  }
})

reroll.addEventListener('click', () => {
  seed = randomSeed()
  generate()
})

window.addEventListener('resize', fitView)
if (window.visualViewport) window.visualViewport.addEventListener('resize', fitView)
generate()

function readBuildVersion(options) {
  const env = options && options.miniToolEnv
  const value = env && env.buildVersion
  if (!/^[1-9]\d{6,}$/.test(String(value))) return null
  const version = Number(value)
  return Number.isSafeInteger(version) ? Math.floor(version / 1000) : null
}

async function getClientVersion(miniTool) {
  const version = readBuildVersion(window.xhs && window.xhs.launchOptions)
  if (version !== null) return version
  if (typeof miniTool.getLaunchOptions !== 'function') return null
  try {
    return readBuildVersion(await miniTool.getLaunchOptions())
  } catch (error) {
    return null
  }
}

const miniTool = window.xhs && window.xhs.miniTool
let canSave = false

function reserveToolbarSpace(info) {
  if (!info) return
  const root = document.documentElement
  const insets = toolbarInsets(info, root.clientWidth, root.clientHeight)
  if (!insets) return
  for (const [side, value] of Object.entries(insets)) {
    root.style.setProperty('--poster-inset-' + side, value + 'px')
  }
  fitView()
}

async function configureContainer() {
  const root = document.documentElement
  root.style.setProperty('--poster-inset-top', '38px')
  fitView()
  const options = window.xhs.launchOptions
  reserveToolbarSpace(options && options.miniToolEnv && options.miniToolEnv.windowInfo)
  const version = await getClientVersion(miniTool)
  share.hidden = !(version >= 9530 && typeof miniTool.share === 'function')
  canSave = version >= 9420 && typeof miniTool.saveImageToPhotosAlbum === 'function'

  if (!(version >= 9490) || typeof miniTool.getWindowInfo !== 'function') return
  let requestId = 0
  async function refreshWindowInfo() {
    const id = ++requestId
    try {
      const info = await miniTool.getWindowInfo()
      if (id === requestId) reserveToolbarSpace(info)
    } catch (error) {
      // CSS safe areas remain available before the container reports its layout.
    }
  }
  let resizeTimer
  window.addEventListener('resize', () => {
    ++requestId
    clearTimeout(resizeTimer)
    resizeTimer = setTimeout(refreshWindowInfo, 150)
  })
  refreshWindowInfo()
}

if (miniTool) configureContainer()

save.addEventListener('click', async () => {
  if (!canSave) {
    toast('请在支持保存相册的小红书 App 中打开')
    return
  }

  save.disabled = generateButton.disabled = reroll.disabled = true
  toast('正在出图…')
  try {
    await posterReady
    const sticker = poster.firstElementChild
    const canvas = await domToCanvas(sticker, {
      width: sticker.offsetWidth,
      height: sticker.offsetHeight,
      style: { transform: 'none' },
      font: false,
      onCloneNode: (clone) => paintHeadlineForSnapshot(sticker, clone),
    })
    const context = canvas.getContext('2d')
    if (!context || context.getImageData(0, 0, 1, 1).data[3] === 0) {
      throw new Error('海报未能完整渲染')
    }
    const data = canvas.toDataURL('image/png')
    const file = data.length > 1024 * 1024 && typeof miniTool.writeTempFile === 'function'
      ? await miniTool.writeTempFile({ data })
      : { filePath: data }
    await miniTool.saveImageToPhotosAlbum({ filePath: file.filePath })
    toast('已保存到相册')
  } catch (error) {
    toast('保存失败，请检查相册权限或重试')
  } finally {
    save.disabled = generateButton.disabled = reroll.disabled = false
  }
})

share.addEventListener('click', async () => {
  try {
    await miniTool.share({ type: 'card' })
  } catch (error) {
    toast('分享失败，请重试')
  }
})
