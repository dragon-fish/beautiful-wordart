export declare const DEFAULT_TEXT: string

export interface Font {
  family: string
  weight: number
  /** Stylesheet declaring the face, loaded when the font is picked. Omit for faces already on the page. */
  css?: string
}

/** The default font set: 抖音美好体 first, then the 中文网字计划 web fonts (via npmmirror). */
export declare const FONTS: Font[]

export declare function randomSeed(): string

export interface RenderOptions {
  /** Spaces split it into chunks; without spaces it is cut into 1–3 character chunks. */
  text?: string
  /** Same text + seed gives the same poster. Random when omitted. */
  seed?: string
  /** Pick from these instead of FONTS. */
  fonts?: Font[]
}

export interface RenderResult {
  seed: string
  width: number
  height: number
  element: HTMLElement
}

/**
 * Build a poster inside `container`, replacing its children. Resolves once web
 * fonts are in (or after 10 s) and the headline has been fitted.
 */
export declare function render(container: HTMLElement, options?: RenderOptions): Promise<RenderResult>
