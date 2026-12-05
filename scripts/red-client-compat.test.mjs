// Run after pnpm build to exercise the published client wrapper.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import test from 'node:test'
import { JSDOM } from 'jsdom'

const requireModule = createRequire(import.meta.url)
const bundle = readFileSync(new URL('../lib/client.js', import.meta.url), 'utf8')

for (const modern of [false, true]) {
  test(modern ? 'renderer owns red whale styles' : 'legacy plugin effect owns red whale styles', () => {
    const dom = new JSDOM('', { runScripts: 'outside-only' })
    try {
      let registration
      dom.window.__ModuleLoader__ = { load: value => { registration = value } }
      dom.window.eval(bundle)
      assert.equal(registration.id, 'dsh-pet-red')
      const plugin = registration.factory(requireModule)
      const modules = modern ? { activeRecords() {} } : {}
      const cleanup = []
      const stop = new Error('finished style setup')
      assert.throws(() => plugin.apply({
        get: key => key === 'modules' ? modules : undefined,
        effect(setup, label) {
          if (label === 'pet: dictionaries') throw stop
          cleanup.push(setup())
        },
      }), error => error === stop)
      const sheets = registration.meta().stylesheets
      assert.match(sheets['src/client/pet.module.css'].text(), /whale-girl-red/)
      const tags = dom.window.document.head.querySelectorAll('style')
      if (modern) assert.equal(tags.length, 0)
      else {
        assert.equal(tags.length, Object.keys(sheets).length)
        for (const tag of tags) {
          assert.equal(tag.dataset.plugin, registration.id)
          assert.equal(tag.textContent, sheets[tag.dataset.path].text())
        }
        for (const dispose of cleanup) dispose()
        assert.equal(dom.window.document.head.querySelectorAll('style').length, 0)
      }
    } finally {
      dom.window.close()
    }
  })
}
