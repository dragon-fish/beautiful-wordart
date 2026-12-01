/**
 * Font catalog.
 *
 * Every face is a sliced CSS package from 中文网字计划 (@chinese-fonts/* on npm),
 * which only accepts fonts free for commercial use: posters get exported and
 * shared. Do not add local() faces (e.g. HYWenHei, personal use only) — a
 * visitor who has one installed would bake it into their export.
 *
 * Loaded from npmmirror, which sends CORS headers (needed for PNG export with
 * modern-screenshot / html-to-image). Do not switch to
 * cn-font.claude-code-best.win: it 403s requests without an http(s) Referer,
 * which breaks pages opened from file:// (headless screenshots).
 *
 * `LOCAL` is the base face, loaded on every render; text falls back to it
 * while other fonts load or if they fail.
 */
const NPM = 'https://registry.npmmirror.com/@chinese-fonts'

const cssUrl = (pkg, dir) => {
  const at = pkg.lastIndexOf('@')
  return `${NPM}/${pkg.slice(0, at)}/${pkg.slice(at + 1)}/files/dist/${encodeURIComponent(dir)}/result.css`
}

// [package@version, dist dir, family, weight]
export const WEB = [
  ['syst@3.0.0', 'SourceHanSerifCN', 'Source Han Serif CN VF', 900],
  ['fhst@3.0.0', '飞花宋体', 'FlyFlowerSong', 400],
  ['zjmc@3.0.0', '装甲明朝体', 'SoukouMincho', 400],
  ['lxgwwenkai@3.0.0', 'LXGWWenKai-Medium', 'LXGW WenKai Medium', 500],
  ['ysyrxk@3.0.0', 'slideyouran-Regular2_0', 'slideyouran', 400],
  ['hlxsjt@3.0.0', '鸿雷行书简体', 'hongleixingshu', 400],
  ['dyh@3.0.0', 'SmileySans-Oblique', 'Smiley Sans Oblique', 400],
  ['zkxw@3.0.0', '站酷小薇LOGO体_猫啃网', 'xiaowei', 400],
  ['ysbth@3.0.0', '优设标题黑', 'YouSheBiaoTiHei', 400],
  ['dyzgt@3.0.0', '斗鱼追光体', 'DOUYU Font', 400],
  ['cezkzdbs@3.0.0', '仓耳周珂正大榜书', 'TsangerZhoukeZhengdabangshu', 400],
  ['hyqzp@3.0.0', '黄引齐招牌体', 'huangyinqi zhaopai', 400],
  ['pfmmd@3.0.0', '平方萌萌哒', 'PING FANG MENG MNEG DA', 400],
  ['zhbtt@3.0.0', '字魂扁桃体', 'zihunbiantaoti', 400],
  ['cqscbbt@2.0.0', 'YunFengZiKuZhongQingShanChengBangBangTi-2', 'YunFengchongqingbangbangti', 400],
  ['bxzlzt@3.0.0', '标小智龙珠体', 'LogoSC LongZhuTi', 400],
  ['mkzyt@3.0.0', '猫啃珠圆体', 'MaokenZhuyuanTi', 400],
  ['kksjt@3.0.0', 'kuaikanshijieti20231213', '快看世界体', 400],
  ['maple-mono-cn@2.0.0', 'MapleMono-CN-ExtraBold', 'Maple Mono CN ExtraBold', 800],
  ['mzxst@3.0.0', 'MZPXflat', 'MuzaiPixel', 400],
  ['qxs@3.0.0', 'quan', 'QuanPixel 8px', 400],
  ['zqzmxs@3.0.0', '钟齐志莽行书', 'Zhi Mang Xing', 400],
  ['yzklct@3.0.0', '有字库龙藏体', 'Long Cang', 400],
  ['pfljhfyt@3.0.0', 'PingFangLaiJiangHuFeiYangTi-2', '平方赖江湖飞扬体', 400],
  ['blbbsxt@2.0.0', '白路棒棒手写体', 'bailubangbangshouxieti', 400],
  ['qtbfsxt@3.0.0', '千图笔锋手写体', 'qiantubifengshouxieti', 400],
  ['ysbzt@3.0.0', '峄山碑篆体', '峄山碑篆体', 400],
  ['tjl@3.0.0', 'Tiejili_Regular', 'Tiejili', 400],
  ['scjssh@3.0.0', '素材集市社会体', 'SuCaiJiShi-SheHuiTi', 400],
  ['jyhpws@2.0.0', '极影毁片文宋', '极影毁片文宋 Medium', 500],
  ['syftjkt@3.0.0', '优设鲨鱼菲特健康体', 'YouSheShaYuFeiTeJianKangTi', 400],
  ['jnjj@3.0.0', 'JUNJUN', '荆南俊俊体', 700],
  ['pmzdxxt@3.0.0', '庞门正道细线体', 'PangMenZhengDao-XiXian', 400],
  ['mksjh@3.0.0', 'MaokenAssortedSans', 'MaokenAssortedSans', 400],
  ['lxgwmanhei@3.0.0', 'LXGWMarkerGothic', 'LXGW Marker Gothic', 400],
  ['zlmyz@3.0.0', '逐浪萌芽字', 'ZoomlaMengyas-A080', 400],
  ['yzgcxst@3.0.0', '也字工厂小石头', 'YEFONTXiaoShiTou', 400],
  ['zzqxmxht@3.0.0', '字制区喜脉喜欢体', 'FontQu Smile 常规', 400],
  ['xiaolai@3.0.0', 'Xiaolai', 'Xiaolai SC', 400],
  ['fbdzt@3.0.0', '飞波正点体V2_1', 'Feibo Zheng Dots', 400],
].map(([pkg, dir, family, weight]) => ({ family, weight, css: cssUrl(pkg, dir) }))

export const LOCAL = [{ family: 'Douyin Sans', weight: 700, css: cssUrl('dymh@3.0.0', 'DouyinSansBold') }]

export const style = (f) => ({
  fontFamily: `'${f.family}', 'Douyin Sans', var(--emoji)`,
  fontWeight: f.weight,
})

const loadCss = (f) =>
  new Promise((done) => {
    if ([...document.querySelectorAll('link[data-wordart-font]')].some((l) => l.dataset.wordartFont === f.family)) return done()
    const link = document.createElement('link')
    link.rel = 'stylesheet'
    link.crossOrigin = 'anonymous'
    link.href = f.css
    link.dataset.wordartFont = f.family
    link.onload = link.onerror = done
    document.head.append(link)
  })

/**
 * Load the given fonts. `onCss` runs once the stylesheets are in: render there
 * so the browser requests the glyph slices before `document.fonts.ready`.
 * Resolves after the fonts are ready, or after `ms` regardless.
 */
export const load = (fonts, onCss, ms = 10000) =>
  Promise.race([
    Promise.all(fonts.map(loadCss)).then(() => {
      onCss?.()
      return document.fonts.ready
    }),
    new Promise((done) => setTimeout(done, ms)),
  ])
