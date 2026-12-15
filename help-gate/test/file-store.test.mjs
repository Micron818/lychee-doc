import assert from 'node:assert/strict'
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { test } from 'node:test'

import { fileStore } from '../local.mjs'

function fixture() {
  const parent = mkdtempSync(path.join(tmpdir(), 'help-gate-'))
  const root = path.join(parent, 'dist')
  mkdirSync(path.join(root, 'user_training'), { recursive: true })
  writeFileSync(path.join(root, 'user_training', 'index.html'), '<h1>用户训练</h1>')
  writeFileSync(path.join(parent, 'secret.txt'), 'secret')
  return { parent, root }
}

test('a file store reads an object key and reports a missing file as null', async () => {
  const { parent, root } = fixture()
  try {
    const store = fileStore(root)
    const page = await store.get('user_training/index.html')
    assert.equal(page.toString('utf8'), '<h1>用户训练</h1>')
    assert.equal(await store.get('user_training/missing.html'), null)
    assert.equal(await store.get('user_training'), null)
  } finally {
    rmSync(parent, { recursive: true, force: true })
  }
})

test('a file store does not read outside its root', async () => {
  const { parent, root } = fixture()
  try {
    const store = fileStore(root)
    const keys = [
      '../secret.txt',
      'user_training/../../secret.txt',
      '/secret.txt',
      'C:/secret.txt',
      'user_training\\index.html',
      '',
    ]
    for (const key of keys) {
      assert.equal(await store.get(key), null)
    }
  } finally {
    rmSync(parent, { recursive: true, force: true })
  }
})
