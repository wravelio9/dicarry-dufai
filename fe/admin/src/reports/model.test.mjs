// Jalankan: npm test
import assert from 'node:assert/strict'
import { test } from 'node:test'

import { sampleMerchants } from '../merchants/sample-data.ts'
import { handleReport, isOpen, recordReport, reportActions } from './model.ts'
import { sampleReports } from './sample-data.ts'

const at = '2026-12-30T10:00'
const actions = (report) => reportActions(report, sampleMerchants[report.merchantId])

test('tindakan di kartu mengikuti status, jenis, dan jumlah pelapor', () => {
  assert.deepEqual(sampleReports.map(actions), [['contact', 'suspend'], ['close', 'contact'], [null, 'resolve']])
  assert.deepEqual(actions(handleReport(sampleReports[0], 'contact')), ['contact', 'resolve'])
  const suspended = { ...sampleMerchants[3], status: 'suspended' }
  assert.deepEqual(reportActions(sampleReports[0], suspended), ['close', 'contact'])
})

test('menghubungi mitra membuat laporan diproses, tindakan lain menutupnya', () => {
  assert.equal(handleReport(sampleReports[0], 'contact').status, 'processing')
  for (const action of ['suspend', 'close', 'resolve']) assert.equal(isOpen(handleReport(sampleReports[0], action)), false)
})

test('tindakan atas laporan masuk riwayat mitra', () => {
  const closed = recordReport(sampleMerchants[2], 'close', 'Nadia', ' Harga sudah benar ', at)
  assert.equal(closed.status, sampleMerchants[2].status)
  assert.equal(closed.history[0].note, 'Nadia: Harga sudah benar')
  assert.equal(recordReport(sampleMerchants[3], 'suspend', 'Nadia', 'Tiga laporan', at).status, 'suspended')
})
