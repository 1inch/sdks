// SPDX-License-Identifier: LicenseRef-Degensoft-Aqua-Source-1.1

import type { HexString, LogLike } from '@1inch/sdk-core'

/**
 * viem's `decodeEventLog` picks the event by `topics[0]` across the whole ABI and ignores
 * `eventName`, so a log of a sibling event with the same leading fields (Pushed and Pulled share
 * Docked's) would decode as the wrong event. Check the signature before decoding.
 *
 * @throws Error if `log.topics[0]` is not the signature of the expected event
 */
export function assertEventTopic(log: LogLike, expected: HexString, eventName: string): void {
  const topic = log.topics[0]

  if (topic !== expected.toString()) {
    throw new Error(`Log is not a ${eventName} event: unexpected topic ${topic ?? '(none)'}`)
  }
}
