<img src="icon.png" width="128" align="right" alt="" />

# Beautiful WordArt

> ❤️一键生成随机精美海报❤️

在浏览器里随机生成「土味审丑」海报，包括彩虹渐变艺术字、Win98 弹窗、满屏 emoji 和乱换的字体。同一段文字配同一个 seed，出来的永远是同一张。

在线试玩：<https://pages.epb.wiki/beautiful-wordart/>

## 用法

零依赖的 ES 模块，直接在浏览器里 import：

```js
import { render } from 'wordart'

const { seed, width, height, element } = await render(document.querySelector('#poster'), {
  text: '我 已经 完全 学会了 设计', // 空格分块；不带空格时每 1–3 个字随机切一块
  seed: 'abc', // 省略则随机
})
```

- `render()` 会清空容器并插入一张固定像素尺寸的海报，尺寸为 1600×900、1200×1200 或 1080×1350 之一。需要缩放时请对 `element` 加 `transform`。
- 返回的 Promise 在字体加载完成并且标题排版收敛后才 resolve，最多等 10 秒。截图前请先 await 它。
- 样式会自动注入一次，全部收在 `.wordart` 之下。
- `fonts` 可以换掉整套字体，每项写成 `{ family, weight, css? }`。带 `css` 的字体被随机选中时才去加载那份 CSS；不带的视为页面上已经声明过。默认字体表导出为 `FONTS`，比如换 CDN：

  ```js
  import { render, FONTS } from 'wordart'

  render(el, {
    fonts: FONTS.map((f) => ({
      ...f,
      // registry.npmmirror.com/@chinese-fonts/<pkg>/<ver>/files/dist/… → cdn.jsdelivr.net/npm/@chinese-fonts/<pkg>@<ver>/dist/…
      css: f.css.replace(/^https:\/\/registry\.npmmirror\.com\/(@chinese-fonts\/[^/]+)\/([^/]+)\/files\//, 'https://cdn.jsdelivr.net/npm/$1@$2/'),
    })),
  })
  ```

## 字体

全部来自[中文网字计划](https://chinese-font.netlify.app/)的切片包，都是可商用的开源字体，通过 npmmirror 按需加载，只下载页面上实际用到的字形。`src/fonts.js` 里说明了不用本地字体和换 CDN 的原因。

## 导出 PNG

演示页用的是 [modern-screenshot](https://github.com/qq15725/modern-screenshot) 4.7.0（MIT），网页版从 jsDelivr 加载，因为 npmmirror 的白名单里没有它。小红书版从 devDependency 打包。

## 开发

不需要构建步骤，起一个静态服务器即可：

```sh
bun install
bun run dev
```

## 小红书小工具

`xhs/` 是同一套渲染逻辑的小红书小工具版本。小工具容器是离线的，所以字体改为打包进 zip 的 4 款开源字体子集，通过 `render()` 的 `fonts` 选项传入。另外截图库删掉了需要联网的部分，渐变字在导出前会先画到 canvas 上。

```sh
bun run build:xhs   # 产出 xhs/dist/ 和 xhs/wordart-xhs.zip
```

`xhs/check.py` 会在 Chromium 和 WebKit 中模拟容器的 CSP 与 `window.xhs` 做冒烟测试，用法写在文件头部。`xhs/fonts/subset.py` 用于重新生成字体子集。

## 来源

源自 [SILI 机器人](https://github.com/project-epb/SILI-agent)的 `wordart` 贴纸。

## License

MIT
