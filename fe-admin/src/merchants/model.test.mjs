// Jalankan: npm test
import assert from 'node:assert/strict'
import { test } from 'node:test'

import { decide, documentSummary, filterMerchants, isHalalPending, pendingSubjects, reviewQueue, suspendMerchant, waitingLabel, waitingSince } from './model.ts'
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

const named = (name) => merchants.find((m) => m.name === name)
const at = '2026-12-30T10:00'

test('antrean berisi profil atau dokumen yang menunggu, terlama lebih dulu', () => {
  const queue = reviewQueue(merchants)
  assert.equal(queue.length, 8)
  assert.deepEqual(queue.map(waitingSince), queue.map(waitingSince).toSorted())
  assert.deepEqual(pendingSubjects(named('Batagor Mang Asep')), ['halal', 'profile'])
  assert.deepEqual(pendingSubjects(named('Geprek Bu Rini')), ['pirt'])
  assert.deepEqual(pendingSubjects(named('Bakso Pak Darmi')), [])
})

test('menyetujui dokumen tidak menyetujui profil, dan tidak tercatat dua kali', () => {
  const decision = { subject: 'halal', approved: true, reason: ' Cocok ' }
  const after = decide(named('Batagor Mang Asep'), decision, 'Nadia', at)
  assert.equal(after.status, 'pending')
  assert.equal(after.documents[0].status, 'approved')
  assert.equal(after.history[0].note, 'Nadia: Cocok')
  assert.deepEqual(pendingSubjects(after), ['profile'])
  assert.equal(decide(after, decision, 'Nadia', at), after)
})

test('keputusan profil mengubah status mitra', () => {
  const kiki = named('Kue Cubit Kiki')
  const approved = decide(kiki, { subject: 'profile', approved: true, reason: 'Lengkap' }, 'Nadia', at)
  assert.equal(approved.status, 'approved')
  assert.equal(approved.joinedAt, at)
  const rejected = decide(kiki, { subject: 'profile', approved: false, reason: 'Lokasi tidak jelas', detail: 'Kirim ulang' }, 'Nadia', at)
  assert.equal(rejected.status, 'rejected')
  assert.equal(rejected.history[0].note, 'Nadia: Lokasi tidak jelas. Kirim ulang')
  assert.equal(rejected.history[0].summary, 'Lokasi tidak jelas')
})

test('lama menunggu dalam jam lalu hari', () => {
  const now = new Date('2026-12-30T10:00').getTime()
  assert.equal(waitingLabel('2026-12-30T09:50', now), '1 jam')
  assert.equal(waitingLabel('2026-12-30T02:00', now), '8 jam')
  assert.equal(waitingLabel('2026-12-28T09:00', now), '2 hari')
})
