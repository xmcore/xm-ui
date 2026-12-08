import type { int } from './qrsegment';
export function applyMaskToMatrix(
  modules: boolean[][],
  isFunction: boolean[][],
  size: int,
  mask: int
): void {
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      let invert: boolean
      switch (mask) {
        case 0: invert = (x + y) % 2 === 0; break
        case 1: invert = y % 2 === 0; break
        case 2: invert = x % 3 === 0; break
        case 3: invert = (x + y) % 3 === 0; break
        case 4: invert = (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0; break
        case 5: invert = ((x * y) % 2) + ((x * y) % 3) === 0; break
        case 6: invert = (((x * y) % 2) + ((x * y) % 3)) % 2 === 0; break
        case 7: invert = (((x + y) % 2) + ((x * y) % 3)) % 2 === 0; break
        default: throw new Error('Unreachable')
      }
      if (!isFunction[y][x] && invert) modules[y][x] = !modules[y][x]
    }
  }
}

function finderPenaltyAddHistory(currentRunLength: int, runHistory: Array<int>, size: int): void {
  if (runHistory[0] === 0) currentRunLength += size
  runHistory.pop()
  runHistory.unshift(currentRunLength)
}

function finderPenaltyCountPatterns(runHistory: Readonly<Array<int>>, size: int): int {
  const n: int = runHistory[1]
  const core: boolean = n > 0 && runHistory[2] === n && runHistory[3] === n * 3 && runHistory[4] === n && runHistory[5] === n
  return (core && runHistory[0] >= n * 4 && runHistory[6] >= n ? 1 : 0) + (core && runHistory[6] >= n * 4 && runHistory[0] >= n ? 1 : 0)
}

function finderPenaltyTerminateAndCount(
  currentRunColor: boolean,
  currentRunLength: int,
  runHistory: Array<int>,
  size: int
): int {
  if (currentRunColor) {
    finderPenaltyAddHistory(currentRunLength, runHistory, size)
    currentRunLength = 0
  }
  currentRunLength += size
  finderPenaltyAddHistory(currentRunLength, runHistory, size)
  return finderPenaltyCountPatterns(runHistory, size)
}

export function computePenaltyScore(modules: boolean[][], size: int): int {
  let result: int = 0
  for (let y = 0; y < size; y++) {
    let runColor = false, runX = 0
    const runHistory = [0, 0, 0, 0, 0, 0, 0]
    for (let x = 0; x < size; x++) {
      if (modules[y][x] === runColor) {
        runX++
        if (runX === 5) result += 3
        else if (runX > 5) result++
      } else {
        finderPenaltyAddHistory(runX, runHistory, size)
        if (!runColor) result += finderPenaltyCountPatterns(runHistory, size) * 40
        runColor = modules[y][x]
        runX = 1
      }
    }
    result += finderPenaltyTerminateAndCount(runColor, runX, runHistory, size) * 40
  }
  for (let x = 0; x < size; x++) {
    let runColor = false, runY = 0
    const runHistory = [0, 0, 0, 0, 0, 0, 0]
    for (let y = 0; y < size; y++) {
      if (modules[y][x] === runColor) {
        runY++
        if (runY === 5) result += 3
        else if (runY > 5) result++
      } else {
        finderPenaltyAddHistory(runY, runHistory, size)
        if (!runColor) result += finderPenaltyCountPatterns(runHistory, size) * 40
        runColor = modules[y][x]
        runY = 1
      }
    }
    result += finderPenaltyTerminateAndCount(runColor, runY, runHistory, size) * 40
  }
  for (let y = 0; y < size - 1; y++) {
    for (let x = 0; x < size - 1; x++) {
      const color: boolean = modules[y][x]
      if (color === modules[y][x + 1] && color === modules[y + 1][x] && color === modules[y + 1][x + 1]) {
        result += 3
      }
    }
  }
  let dark: int = 0
  for (const row of modules) dark = row.reduce((sum, c) => sum + (c ? 1 : 0), dark)
  const total: int = size * size
  const k: int = Math.ceil(Math.abs(dark * 20 - total * 10) / total) - 1
  result += k * 10
  return result
}
