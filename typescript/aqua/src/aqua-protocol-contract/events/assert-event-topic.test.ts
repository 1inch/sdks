// SPDX-License-Identifier: LicenseRef-Degensoft-Aqua-Source-1.1

import { describe, it, expect } from 'vitest'
import type { Log } from 'viem'
import { DockedEvent, PulledEvent, PushedEvent, ShippedEvent } from './index'

const word = (byte: string): string => byte.repeat(32)
const addressWord = (byte: string): string => `${'00'.repeat(12)}${byte.repeat(20)}`

// maker, app, strategyHash, token, amount: the layout of Pushed and Pulled, whose leading three
// fields are exactly Docked's
const POSITION_DATA =
  `0x${addressWord('11')}${addressWord('22')}${word('33')}${addressWord('44')}${'00'.repeat(31)}05` as `0x${string}`

const logWith = (topics: string[], data: `0x${string}` = POSITION_DATA): Log =>
  ({
    address: `0x${'aa'.repeat(20)}`,
    topics,
    data,
    blockNumber: 1n,
    transactionHash: `0x${'00'.repeat(32)}`,
    transactionIndex: 0,
    blockHash: `0x${'00'.repeat(32)}`,
    logIndex: 0,
    removed: false,
  }) as unknown as Log

const events = [
  { name: 'Docked', event: DockedEvent },
  { name: 'Pulled', event: PulledEvent },
  { name: 'Pushed', event: PushedEvent },
  { name: 'Shipped', event: ShippedEvent },
] as const

describe('fromLog topic check', () => {
  for (const target of events) {
    describe(`${target.name}Event.fromLog`, () => {
      for (const other of events.filter((e) => e.name !== target.name)) {
        it(`rejects a ${other.name} log`, () => {
          expect(() => target.event.fromLog(logWith([other.event.TOPIC.toString()]))).toThrow(
            `Log is not a ${target.name} event`,
          )
        })
      }

      it('rejects a log from an unrelated event', () => {
        expect(() => target.event.fromLog(logWith([`0x${'ab'.repeat(32)}`]))).toThrow(
          `Log is not a ${target.name} event`,
        )
      })

      it('rejects a log without topics', () => {
        expect(() => target.event.fromLog(logWith([]))).toThrow(`Log is not a ${target.name} event`)
      })
    })
  }

  it('decodes a log with the expected topic', () => {
    const event = DockedEvent.fromLog(logWith([DockedEvent.TOPIC.toString()]))

    expect(event.maker.toString()).toBe(`0x${'11'.repeat(20)}`)
    expect(event.app.toString()).toBe(`0x${'22'.repeat(20)}`)
    expect(event.strategyHash.toString()).toBe(`0x${'33'.repeat(32)}`)
  })
})
