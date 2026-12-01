<img src="icon.png" width="128" align="right" alt="" />

# Beautiful WordArt

> ❤️一键生成随机精美海报❤️

互联网这块，怎么抽象怎么来。彩虹渐变艺术字、Win98 弹窗、满屏 emoji、乱换字体，一张海报全都要。同一段文字配同一个 seed，出来的永远是同一张。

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

## 字体

全部来自[中文网字计划](https://chinese-font.netlify.app/)的切片包，都是可商用的开源字体，通过 npmmirror 按需加载，只下载页面上实际用到的字形。`src/fonts.js` 里说明了不用本地字体和换 CDN 的原因。

## 导出 PNG

演示页用的是 [modern-screenshot](https://github.com/qq15725/modern-screenshot)。`vendor/` 下放的是 4.7.0 版未经修改的 `dist/index.mjs`，MIT 许可证。

## 开发

不需要构建步骤，起一个静态服务器即可：

```sh
bun install
bun run dev
```

## 来源

源自 [SILI 机器人](https://github.com/project-epb/SILI-agent)的 `wordart` 贴纸。

## License

MIT
