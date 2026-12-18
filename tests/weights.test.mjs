import assert from 'node:assert/strict'
import test from 'node:test'
import { capWeight } from '../src/demo.ts'

test('비중은 다른 종목을 뺀 남은 범위까지만 입력된다', () => {
  assert.equal(capWeight(1000, []), 100)
  assert.equal(capWeight(1000, [40]), 60)
  assert.equal(capWeight(50, [30, 30]), 40)
  assert.equal(capWeight(25, [40]), 25)
  assert.equal(capWeight(60, [40]), 60)
})

test('빈 칸, 음수와 이미 가득 찬 합계를 처리한다', () => {
  assert.ok(Number.isNaN(capWeight(NaN, [40])))
  assert.equal(capWeight(70, [NaN, 20]), 70)
  assert.equal(capWeight(-5, [10]), 0)
  assert.equal(capWeight(10, [100]), 0)
  assert.equal(capWeight(10, [70, 50]), 0)
})
