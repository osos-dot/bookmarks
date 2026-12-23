export type Bm = { id: string; title: string; folder: string; at: string; order?: number }
export type Load = { rows: Bm[]; error?: string; pageUrl?: string }

declare module 'claude-code' {
  interface PluginState {
    bookmarks: { load: Shaped<Load> }
  }
}
