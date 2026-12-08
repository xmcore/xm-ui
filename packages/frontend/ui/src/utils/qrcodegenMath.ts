import { assert } from './qrcodegenSegment';

type byte = number;
type int = number;

export const MIN_VERSION: int = 1;
export const MAX_VERSION: int = 40;
export const PENALTY_N1: int = 3;
export const PENALTY_N2: int = 3;
export const PENALTY_N3: int = 40;
export const PENALTY_N4: int = 10;

export const ECC_CODEWORDS_PER_BLOCK: Array<Array<int>> = [
		[-1,  7, 10, 15, 20, 26, 18, 20, 24, 30, 18, 20, 24, 26, 30, 22, 24, 28, 30, 28, 28, 28, 28, 30, 30, 26, 28, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30],  // Low
		[-1, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24, 24, 28, 28, 26, 26, 26, 26, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28],  // Medium
		[-1, 13, 22, 18, 26, 18, 24, 18, 22, 20, 24, 28, 26, 24, 20, 30, 24, 28, 28, 26, 30, 28, 30, 30, 30, 30, 28, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30],  // Quartile
		[-1, 17, 28, 22, 16, 22, 28, 26, 26, 24, 28, 24, 28, 22, 24, 24, 30, 28, 28, 26, 28, 30, 24, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30],  // High
	];

export const NUM_ERROR_CORRECTION_BLOCKS: Array<Array<int>> = [
		[-1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 4,  4,  4,  4,  4,  6,  6,  6,  6,  7,  8,  8,  9,  9, 10, 12, 12, 12, 13, 14, 15, 16, 17, 18, 19, 19, 20, 21, 22, 24, 25],  // Low
		[-1, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5,  5,  8,  9,  9, 10, 10, 11, 13, 14, 16, 17, 17, 18, 20, 21, 23, 25, 26, 28, 29, 31, 33, 35, 37, 38, 40, 43, 45, 47, 49],  // Medium
		[-1, 1, 1, 2, 2, 4, 4, 6, 6, 8, 8,  8, 10, 12, 16, 12, 17, 16, 18, 21, 20, 23, 23, 25, 27, 29, 34, 34, 35, 38, 40, 43, 45, 48, 51, 53, 56, 59, 62, 65, 68],  // Quartile
		[-1, 1, 1, 2, 4, 4, 4, 5, 6, 8, 8, 11, 11, 16, 16, 18, 16, 19, 21, 25, 25, 25, 34, 30, 32, 35, 37, 40, 42, 45, 48, 51, 54, 57, 60, 63, 66, 70, 74, 77, 81],  // High
	];

export function getNumRawDataModules(ver: int): int {
		if (ver < MIN_VERSION || ver > MAX_VERSION)
			throw new RangeError("Version number out of range");
		let result: int = (16 * ver + 128) * ver + 64;
		if (ver >= 2) {
			const numAlign: int = Math.floor(ver / 7) + 2;
			result -= (25 * numAlign - 10) * numAlign - 55;
			if (ver >= 7)
				result -= 36;
		}
		assert(208 <= result && result <= 29648);
		return result;
	}

export function reedSolomonComputeDivisor(degree: int): Array<byte> {
		if (degree < 1 || degree > 255)
			throw new RangeError("Degree out of range");
		const result: Array<byte> = [];
		for (let i = 0; i < degree - 1; i++)
			result.push(0);
		result.push(1);  // Start off with the monomial x^0

		let root = 1;
		for (let i = 0; i < degree; i++) {
			for (let j = 0; j < result.length; j++) {
				result[j] = reedSolomonMultiply(result[j], root);
				if (j + 1 < result.length)
					result[j] ^= result[j + 1];
			}
			root = reedSolomonMultiply(root, 0x02);
		}
		return result;
	}

export function reedSolomonComputeRemainder(data: Readonly<Array<byte>>, divisor: Readonly<Array<byte>>): Array<byte> {
		const result: Array<byte> = divisor.map(_ => 0);
		for (const b of data) {  // Polynomial division
			const factor: byte = b ^ (result.shift() as byte);
			result.push(0);
			divisor.forEach((coef, i) =>
				result[i] ^= reedSolomonMultiply(coef, factor));
		}
		return result;
	}

export function reedSolomonMultiply(x: byte, y: byte): byte {
		if (x >>> 8 != 0 || y >>> 8 != 0)
			throw new RangeError("Byte out of range");
		let z: int = 0;
		for (let i = 7; i >= 0; i--) {
			z = (z << 1) ^ ((z >>> 7) * 0x11D);
			z ^= ((y >>> i) & 1) * x;
		}
		assert(z >>> 8 == 0);
		return z as byte;
	}

function finderPenaltyCountPatterns(runHistory: Readonly<Array<int>>, size: int): int {
		const n: int = runHistory[1];
		assert(n <= size * 3);
		const core: boolean = n > 0 && runHistory[2] == n && runHistory[3] == n * 3 && runHistory[4] == n && runHistory[5] == n;

		return (core && runHistory[0] >= n * 4 && runHistory[6] >= n ? 1 : 0)
		     + (core && runHistory[6] >= n * 4 && runHistory[0] >= n ? 1 : 0);
	}

function finderPenaltyTerminateAndCount(currentRunColor: boolean, currentRunLength: int, runHistory: Array<int>, size: int): int {
		if (currentRunColor) {  // Terminate dark run
			finderPenaltyAddHistory(currentRunLength, runHistory, size);
			currentRunLength = 0;
		}
		currentRunLength += size;  // Add light border to final run
		finderPenaltyAddHistory(currentRunLength, runHistory, size);
		return finderPenaltyCountPatterns(runHistory, size);
	}

function finderPenaltyAddHistory(currentRunLength: int, runHistory: Array<int>, size: int): void {
		if (runHistory[0] == 0)
			currentRunLength += size;  // Add light border to initial run
		runHistory.pop();
		runHistory.unshift(currentRunLength);
	}

export function computePenaltyScore(modules: Array<Array<boolean>>, size: int): int {
		let result: int = 0;

		// Adjacent modules in row having same color, and finder-like patterns
		for (let y = 0; y < size; y++) {
			let runColor = false;
			let runX = 0;
			const runHistory = [0,0,0,0,0,0,0];
			for (let x = 0; x < size; x++) {
				if (modules[y][x] == runColor) {
					runX++;
					if (runX == 5)
						result += PENALTY_N1;
					else if (runX > 5)
						result++;
				} else {
					finderPenaltyAddHistory(runX, runHistory, size);
					if (!runColor)
						result += finderPenaltyCountPatterns(runHistory, size) * PENALTY_N3;
					runColor = modules[y][x];
					runX = 1;
				}
			}
			result += finderPenaltyTerminateAndCount(runColor, runX, runHistory, size) * PENALTY_N3;
		}
		// Adjacent modules in column having same color, and finder-like patterns
		for (let x = 0; x < size; x++) {
			let runColor = false;
			let runY = 0;
			const runHistory = [0,0,0,0,0,0,0];
			for (let y = 0; y < size; y++) {
				if (modules[y][x] == runColor) {
					runY++;
					if (runY == 5)
						result += PENALTY_N1;
					else if (runY > 5)
						result++;
				} else {
					finderPenaltyAddHistory(runY, runHistory, size);
					if (!runColor)
						result += finderPenaltyCountPatterns(runHistory, size) * PENALTY_N3;
					runColor = modules[y][x];
					runY = 1;
				}
			}
			result += finderPenaltyTerminateAndCount(runColor, runY, runHistory, size) * PENALTY_N3;
		}

		// 2*2 blocks of modules having same color
		for (let y = 0; y < size - 1; y++) {
			for (let x = 0; x < size - 1; x++) {
				const color: boolean = modules[y][x];
				if (  color == modules[y][x + 1] &&
				      color == modules[y + 1][x] &&
				      color == modules[y + 1][x + 1])
					result += PENALTY_N2;
			}
		}

		// Balance of dark and light modules
		let dark: int = 0;
		for (const row of modules)
			dark = row.reduce((sum, color) => sum + (color ? 1 : 0), dark);
		const total: int = size * size;  // Note that size is odd, so dark/total != 1/2
		// Compute the smallest integer k >= 0 such that (45-5k)% <= dark/total <= (55+5k)%
		const k: int = Math.ceil(Math.abs(dark * 20 - total * 10) / total) - 1;
		assert(0 <= k && k <= 9);
		result += k * PENALTY_N4;
		assert(0 <= result && result <= 2568888);  // Non-tight upper bound based on default values of PENALTY_N1, ..., N4
		return result;
	}
