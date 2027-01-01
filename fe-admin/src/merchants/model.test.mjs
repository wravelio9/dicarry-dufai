// Jalankan: npm test
import assert from 'node:assert/strict'
import { test } from 'node:test'

import { documentSummary, filterMerchants, isHalalPending, suspendMerchant } from './model.ts'
import { sampleMerchants as merchants } from './sample-data.ts'

const all = { status: 'all', kind: 'all', query: '' }
const count = (filter) => filterMerchants(merchants, { ...all, ...filter }).length

test('jumlah data contoh sama dengan mockup', () => {
  assert.equal(count({}), 152)
  assert.equal(count({ status: 'pending' }), 7)
  assert.equal(count({ status: 'approved' }), 128)
  assert.equal(count({ status: 'rejected' }), 14)
  assert.equal(count({ status: 'suspended' }), 3)
  assert.equal(merchants.filter(isHalalPending).length, 3)
  assert.equal(new Set(merchants.map((m) => m.name)).size, 152)
})

test('status, jenis, dan pencarian digabung', () => {
  const names = (filter) => filterMerchants(merchants, { ...all, ...filter }).map((m) => m.name)
  assert.deepEqual(names({ query: '  GEPREK bu ' }), ['Geprek Bu Rini'])
  assert.deepEqual(names({ query: 'mila', status: 'rejected', kind: 'Booth' }), ['Martabak Mila'])
  assert.deepEqual(names({ query: 'mila', kind: 'Warung' }), [])
})

test('ringkasan dokumen mendahulukan yang ditolak, lalu yang disetujui', () => {
  const of = (...docs) => documentSummary(docs.map(([type, status]) => ({ type, status })))
  assert.equal(of(), 'Belum ada')
  assert.equal(of(['halal', 'pending']), 'Halal diperiksa')
  assert.equal(of(['halal', 'approved'], ['nib', 'approved'], ['pirt', 'pending']), 'Halal, NIB')
  assert.equal(of(['halal', 'approved'], ['pirt', 'rejected']), 'PIRT ditolak')
})

test('riwayat contoh urut dari yang terbaru', () => {
  for (const { name, history } of merchants) {
    const times = history.map((e) => e.at)
    assert.deepEqual(times, times.toSorted().reverse(), name)
  }
})

test('menangguhkan mitra mencatat pelaku, waktu, dan alasan', () => {
  const at = '2026-12-30T10:00'
  const after = suspendMerchant(merchants[0], 'Nadia', '  Banyak laporan ', at)
  assert.equal(after.status, 'suspended')
  assert.equal(after.history.length, merchants[0].history.length + 1)
  assert.equal(after.history[0].note, 'Nadia: Banyak laporan')
  assert.equal(after.history[0].at, at)
  assert.equal(merchants[0].status, 'approved')
})
