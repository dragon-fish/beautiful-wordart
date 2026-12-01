// Poster styles, injected once by render(). Everything is scoped under .wordart.
export default `
  .wordart, .wordart * { margin: 0; padding: 0; box-sizing: border-box; }
  .wordart {
    --emoji: 'Segoe UI Emoji', 'Apple Color Emoji', 'Noto Color Emoji', sans-serif;
    position: relative;
    overflow: hidden;
    background: #000;
    font-family: 'Douyin Sans', sans-serif;
  }
  .wordart .layer { position: absolute; top: 0; right: 0; bottom: 0; left: 0; }

  /* ── WordArt text ───────────────────────────────────────── */
  .wordart .stage {
    position: absolute;
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    align-content: center;
    align-items: center;
    z-index: 20;
  }
  .wordart .chunk {
    display: inline-block;
    white-space: nowrap;
    line-height: 1.05;
    font-family: Douyin Sans, sans-serif;
    padding: 0.06em 0.08em;
  }
  .wordart .fill-clip {
    -webkit-background-clip: text;
    background-clip: text;
    color: transparent;
  }

  /* ── Win98 chrome ───────────────────────────────────────── */
  .wordart .win {
    position: absolute;
    background: #c0c0c0;
    border: 3px outset #fff;
    box-shadow: 6px 6px 0 #000;
    font-family: Douyin Sans, sans-serif;
    color: #000;
  }
  .wordart .win .title {
    height: 1.9em;
    background: linear-gradient(90deg, #000080, #1084d0);
    color: #fff;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 0.4em;
    font-family: Douyin Sans, sans-serif;
    white-space: nowrap;
    overflow: hidden;
  }
  .wordart .win .btns { display: flex; flex: none; }
  .wordart .win .btns span {
    margin-left: 3px;
    width: 1.3em; height: 1.15em;
    background: #c0c0c0;
    border: 2px outset #fff;
    color: #000;
    font: bold 0.8em/0.95 'JetBrains Mono', monospace;
    text-align: center;
  }
  .wordart .win .menu { padding: 0.25em 0.6em; white-space: nowrap; overflow: hidden; }
  .wordart .win .menu span { margin-right: 1.4em; }
  .wordart .win .canvas { position: absolute; border: 3px inset #fff; overflow: hidden; }
  .wordart .win .palette { position: absolute; display: flex; }
  .wordart .win .palette i { margin-right: 2px; width: 1.4em; height: 1.4em; border: 2px inset #fff; display: block; }
  .wordart .btn98 {
    display: inline-block;
    border: 2px outset #fff;
    background: #c0c0c0;
    padding: 0.15em 2em;
    margin-top: 0.6em;
  }

  .wordart .deco { position: absolute; z-index: 30; }
  .wordart .emoji { font-family: var(--emoji); line-height: 1; }
  .wordart .burst {
    display: flex; align-items: center; justify-content: center;
    clip-path: polygon(50% 0, 58% 30%, 85% 8%, 70% 38%, 100% 35%, 74% 55%, 98% 78%, 66% 70%, 64% 100%, 50% 75%, 34% 100%, 32% 70%, 0 80%, 26% 55%, 0 33%, 30% 38%, 14% 8%, 42% 30%);
  }
  .wordart .sparkle {
    position: absolute; background: #fff; z-index: 40;
    clip-path: polygon(50% 0, 56% 44%, 100% 50%, 56% 56%, 50% 100%, 44% 56%, 0 50%, 44% 44%);
    filter: drop-shadow(0 0 8px #fff);
  }
  .wordart .star { position: absolute; z-index: 40; line-height: 1; text-shadow: 2px 2px 0 #000; font-family: Douyin Sans, sans-serif; }
  .wordart .watermark {
    position: absolute; white-space: nowrap; opacity: 0.18; color: #fff;
    font-family: Douyin Sans, sans-serif;
  }

  
`
