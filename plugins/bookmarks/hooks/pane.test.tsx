import { expect, test } from 'claude-code/testing'

const PANE = {
  plugin: 'bookmarks',
  component: 'Pane',
  requestId: 'bookmarks',
  props: { title: '⭐ Bookmarks', isFocused: false, bodyColumns: 40, placement: 'dock', scroll: { offset: 0, bodyRows: 20 }, view: {} },
} as const

const LIST = `2 documents from collection "bookmarks":
=== BEGIN ARTIFACT DB x ===
{"id":"bm-1","data":{"title":"Compare two plans","folder":"Pricing","at":"2026-01-01T09:00:00Z"},"version":1}
{"id":"bm-2","data":{"title":"Pick a start date","folder":"Setup","at":"2026-01-02T09:00:00Z"},"version":1}
=== END ARTIFACT DB x ===`

const calls: any[] = []

function engine(on: any, config: string | null) {
  on('command.register', () => ({ value: { command: 'bookmarks' } }))
  on('ui.open', () => ({ value: { isPlaced: true } }))
  on('session.start', (_: any, e: any) => ({ cwd: e.cwd }))
  on('env.get', () => ({ value: '/home/u' }))
  on('fs.read', () => (config === null ? { deny: 'missing' } : { value: config }))
  on('tool.call', (_: any, e: any) => {
    calls.push(e)
    return { result: { text: LIST } }
  })
}

test('lists bookmarks by folder once a page is set up', async ($, on) => {
  engine(on, JSON.stringify({ pageUrl: 'https://claude.ai/artifact/abc' }))
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  for (const surface of ['terminal', 'desktop'] as const) {
    const ui = await $.ui.mount({ ...PANE, surface })
    expect((await ui.find({ type: 'Text', text: /^Setup$/ }))?.text).toBe('Setup')
    expect(await ui.find({ type: 'Button', text: /Pick a start date/ })).toBeTruthy()
    await ui.unmount()
  }
  // Reads the user's own page and nothing else.
  expect(calls.length > 0 && calls.every(c => c.action === 'list' && c.collection === 'bookmarks' && c.url === 'https://claude.ai/artifact/abc')).toBe(true)
})

test('without a page it explains how to start', async ($, on) => {
  engine(on, null)
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
  expect((await ui.find({ type: 'Text', text: /Not set up yet/ }))?.text).toMatch(/bookmark this/)
  await ui.unmount()
})
