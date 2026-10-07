import { afterEach, describe, expect, it, vi } from 'vitest'
import { clearCache, load } from './data'

afterEach(() => { clearCache(); vi.unstubAllGlobals() })

describe('load', () => {
  it('returns parsed JSON and fetches each file only once', async () => {
    // Why: charts share files; repeated downloads would slow the story.
    const f = vi.fn().mockResolvedValue({ ok: true, json: async () => [{ hs4: '3002' }] })
    vi.stubGlobal('fetch', f)
    const a = await load('products')
    await load('products')
    expect(a.data).toEqual([{ hs4: '3002' }])
    expect(f).toHaveBeenCalledTimes(1)
    expect(f.mock.calls[0][0]).toMatch(/data\/products\.json$/)
  })
  it('resolves a missing file to {error: "not available"} instead of throwing', async () => {
    // Why: charts must show their "Data not available yet" state, never crash the page.
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 404 }))
    expect(await load('pci')).toEqual({ error: 'not available' })
  })
  it('resolves a network failure to the same error state', async () => {
    // Why: offline or blocked requests must degrade the same way as a missing file.
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')))
    expect(await load('peers')).toEqual({ error: 'not available' })
  })
})
