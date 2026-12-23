import { atom, read, update } from 'claude-code'
import type { Register } from 'claude-code'

import type { Bm, Load } from '../types'

const PANE = 'bookmarks'
const TITLE = '⭐ Bookmarks'
const load = atom({ plugin: 'bookmarks', key: 'load' } as const, { rows: [] } as Load, { shape: 'load-1' })

function parse(text: string): Bm[] {
  const out: Bm[] = []
  for (const line of text.split('\n')) {
    const t = line.trim()
    if (!t.startsWith('{"id"')) continue
    try {
      const o = JSON.parse(t)
      const d = o.data ?? {}
      out.push({ id: String(o.id), title: String(d.title ?? o.id), folder: String(d.folder || 'Unsorted'), at: String(d.at ?? ''), order: typeof d.order === 'number' ? d.order : undefined })
    } catch {}
  }
  return out
}

// The bookmarks page link lives in ~/.claude/bookmarks.json ({"pageUrl": "..."}); the skill writes it on first save.
async function pageUrl($: any): Promise<string | undefined> {
  try {
    const home = (await $.env.get('HOME')) || (await $.env.get('USERPROFILE')) // USERPROFILE: Windows
    const raw = await $.fs.read(`${home}/.claude/bookmarks.json`)
    const url = JSON.parse(String(raw)).pageUrl
    return typeof url === 'string' && url.startsWith('https://claude.ai/') ? url : undefined
  } catch {
    return undefined
  }
}

function textOf(r: any): string {
  const parts: string[] = []
  if (typeof r?.text === 'string') parts.push(r.text)
  if (typeof r?.result === 'string') parts.push(r.result)
  if (Array.isArray(r?.content)) for (const c of r.content) if (typeof c?.text === 'string') parts.push(c.text)
  if (r?.result && typeof r.result === 'object') {
    for (const c of Array.isArray(r.result.content) ? r.result.content : []) if (typeof c?.text === 'string') parts.push(c.text)
    for (const d of r.result.documents ?? r.result.docs ?? []) parts.push(JSON.stringify(d))
    if (typeof r.result.text === 'string') parts.push(r.result.text)
  }
  return parts.join('\n')
}

async function refresh($: any) {
  const url = await pageUrl($)
  if (!url) {
    await update($, load, () => ({ rows: [], error: undefined, pageUrl: undefined }))
    return
  }
  let why = ''
  try {
    const r: any = await $.tool.call({ tool: 'ArtifactData', action: 'list', url, collection: 'bookmarks', query: { limit: 500 } })
    if (r?.deny) why = `refused: ${String(r.deny).slice(0, 160)}`
    const text = textOf(r)
    const rows = parse(text)
    const empty = /\b0 documents\b|no documents/i.test(text)
    if (!rows.length && !empty && !why) why = `unexpected answer: ${(text || JSON.stringify(r ?? null)).slice(0, 160)}`
    await update($, load, () => ({ rows, pageUrl: url, error: rows.length || empty ? undefined : `Could not read bookmarks (${why})` }))
  } catch (err: any) {
    await update($, load, l => ({ ...l, pageUrl: url, error: `Could not read bookmarks (${String(err?.message ?? err).slice(0, 160)})` }))
  }
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({ name: 'bookmarks', description: 'Open the Bookmarks pane' })
    void $.ui.open({ id: PANE, title: TITLE })
    await refresh($)
    return next(e)
  })

  on('command.run', { command: 'bookmarks' }, async $ => {
    await $.ui.open({ id: PANE, title: TITLE })
    void refresh($)
    return { text: 'Bookmarks pane opened.' }
  })

  // Refresh after every reply, so a save or setup shows up without pressing Refresh.
  on('turn.complete', async ($, e, next) => {
    const done = await next(e)
    void refresh($)
    return done
  })

  on('ui.render', { component: 'Pane', requestId: PANE }, async ($, e) => {
    const { Box, Text, Button, Markdown } = $.ui.resolve(e)
    const { rows, error, pageUrl: url } = await read($, load)
    const folders = [...new Set(rows.map(r => r.folder))].sort((a, b) => (a === 'Unsorted' ? 1 : b === 'Unsorted' ? -1 : a.localeCompare(b)))
    const inFolder = (f: string) => rows.filter(r => r.folder === f).sort((x, y) => (x.order ?? 1e9) - (y.order ?? 1e9) || y.at.localeCompare(x.at))
    return (
      <Box flexDirection="column" gap={1}>
        <Box flexDirection="row" gap={1}>
          <Button key="refresh" onPress={() => refresh($)}>Refresh</Button>
          {url && <Markdown text={`[Open bookmarks page](${url})`} />}
        </Box>
        {!url && <Text dimColor>Not set up yet. Type "bookmark this" in a chat: Claude creates your bookmarks page.</Text>}
        {error && <Text color="red">{error}</Text>}
        {url && !error && rows.length === 0 && <Text dimColor>No bookmarks yet. Type "bookmark this" in a chat.</Text>}
        {folders.map(f => (
          <Box key={`f-${f}`} flexDirection="column">
            <Text bold>{f}</Text>
            {inFolder(f).map(r => (
              <Button key={r.id} onPress={() => $.prompt.submit({ text: `go to ${r.title}` })}>{`⭐ ${r.title}`}</Button>
            ))}
          </Box>
        ))}
        {rows.length > 0 && <Text dimColor>Tap a bookmark: Claude gives you its link and quote.</Text>}
      </Box>
    )
  })
}
