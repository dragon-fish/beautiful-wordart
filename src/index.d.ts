export declare const DEFAULT_TEXT: string

export declare function randomSeed(): string

export interface RenderOptions {
  /** Spaces split it into chunks; without spaces it is cut into 1–3 character chunks. */
  text?: string
  /** Same text + seed gives the same poster. Random when omitted. */
  seed?: string
  /** Use only these already-declared font faces and load nothing from the network. */
  fonts?: { family: string; weight: number }[]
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
