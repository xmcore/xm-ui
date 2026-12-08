import { getBit, assert } from './qrcodegenSegment';
import { getNumRawDataModules } from './qrcodegenMath';

type byte = number;
type int = number;

function setFn(modules: boolean[][], isFunction: boolean[][], x: int, y: int, isDark: boolean): void {
  modules[y][x] = isDark;
  isFunction[y][x] = true;
}

function drawFinderPattern(modules: boolean[][], isFunction: boolean[][], size: int, x: int, y: int): void {
		for (let dy = -4; dy <= 4; dy++) {
			for (let dx = -4; dx <= 4; dx++) {
				const dist: int = Math.max(Math.abs(dx), Math.abs(dy));  // Chebyshev/infinity norm
				const xx: int = x + dx;
				const yy: int = y + dy;
				if (0 <= xx && xx < size && 0 <= yy && yy < size)
					setFn(modules, isFunction, xx, yy, dist != 2 && dist != 4);
			}
		}
	}

function drawAlignmentPattern(modules: boolean[][], isFunction: boolean[][], x: int, y: int): void {
		for (let dy = -2; dy <= 2; dy++) {
			for (let dx = -2; dx <= 2; dx++)
				setFn(modules, isFunction, x + dx, y + dy, Math.max(Math.abs(dx), Math.abs(dy)) != 1);
		}
	}

function drawVersion(modules: boolean[][], isFunction: boolean[][], size: int, version: int): void {
		if (version < 7)
			return;

		// Calculate error correction code and pack bits
		let rem: int = version;  // version is uint6, in the range [7, 40]
		for (let i = 0; i < 12; i++)
			rem = (rem << 1) ^ ((rem >>> 11) * 0x1F25);
		const bits: int = version << 12 | rem;  // uint18
		assert(bits >>> 18 == 0);

		// Draw two copies
		for (let i = 0; i < 18; i++) {
			const color: boolean = getBit(bits, i);
			const a: int = size - 11 + i % 3;
			const b: int = Math.floor(i / 3);
			setFn(modules, isFunction, a, b, color);
			setFn(modules, isFunction, b, a, color);
		}
	}

export function drawFormatBits(modules: boolean[][], isFunction: boolean[][], size: int, eclFormatBits: int, mask: int): void {
		// Calculate error correction code and pack bits
		const data: int = eclFormatBits << 3 | mask;  // errCorrLvl is uint2, mask is uint3
		let rem: int = data;
		for (let i = 0; i < 10; i++)
			rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
		const bits = (data << 10 | rem) ^ 0x5412;  // uint15
		assert(bits >>> 15 == 0);

		// Draw first copy
		for (let i = 0; i <= 5; i++)
			setFn(modules, isFunction, 8, i, getBit(bits, i));
		setFn(modules, isFunction, 8, 7, getBit(bits, 6));
		setFn(modules, isFunction, 8, 8, getBit(bits, 7));
		setFn(modules, isFunction, 7, 8, getBit(bits, 8));
		for (let i = 9; i < 15; i++)
			setFn(modules, isFunction, 14 - i, 8, getBit(bits, i));

		// Draw second copy
		for (let i = 0; i < 8; i++)
			setFn(modules, isFunction, size - 1 - i, 8, getBit(bits, i));
		for (let i = 8; i < 15; i++)
			setFn(modules, isFunction, 8, size - 15 + i, getBit(bits, i));
		setFn(modules, isFunction, 8, size - 8, true);  // Always dark
	}

export function drawFunctionPatterns(modules: boolean[][], isFunction: boolean[][], size: int, version: int, eclFormatBits: int, alignPatPos: Array<int>): void {
		// Draw horizontal and vertical timing patterns
		for (let i = 0; i < size; i++) {
			setFn(modules, isFunction, 6, i, i % 2 == 0);
			setFn(modules, isFunction, i, 6, i % 2 == 0);
		}

		// Draw 3 finder patterns (all corners except bottom right; overwrites some timing modules)
		drawFinderPattern(modules, isFunction, size, 3, 3);
		drawFinderPattern(modules, isFunction, size, size - 4, 3);
		drawFinderPattern(modules, isFunction, size, 3, size - 4);

		// Draw numerous alignment patterns
		const numAlign: int = alignPatPos.length;
		for (let i = 0; i < numAlign; i++) {
			for (let j = 0; j < numAlign; j++) {
				// Don't draw on the three finder corners
				if (!(i == 0 && j == 0 || i == 0 && j == numAlign - 1 || i == numAlign - 1 && j == 0))
					drawAlignmentPattern(modules, isFunction, alignPatPos[i], alignPatPos[j]);
			}
		}

		// Draw configuration data
		drawFormatBits(modules, isFunction, size, eclFormatBits, 0);  // Dummy mask value; overwritten later in the constructor
		drawVersion(modules, isFunction, size, version);
	}

export function drawCodewords(modules: boolean[][], isFunction: boolean[][], size: int, version: int, data: Readonly<Array<byte>>): void {
		if (data.length != Math.floor(getNumRawDataModules(version) / 8))
			throw new RangeError("Invalid argument");
		let i: int = 0;  // Bit index into the data
		// Do the funny zigzag scan
		for (let right = size - 1; right >= 1; right -= 2) {  // Index of right column in each column pair
			if (right == 6)
				right = 5;
			for (let vert = 0; vert < size; vert++) {  // Vertical counter
				for (let j = 0; j < 2; j++) {
					const x: int = right - j;  // Actual x coordinate
					const upward: boolean = ((right + 1) & 2) == 0;
					const y: int = upward ? size - 1 - vert : vert;  // Actual y coordinate
					if (!isFunction[y][x] && i < data.length * 8) {
						modules[y][x] = getBit(data[i >>> 3], 7 - (i & 7));
						i++;
					}
				}
			}
		}
		assert(i == data.length * 8);
	}

export function applyMask(modules: boolean[][], isFunction: boolean[][], size: int, mask: int): void {
		if (mask < 0 || mask > 7)
			throw new RangeError("Mask value out of range");
		for (let y = 0; y < size; y++) {
			for (let x = 0; x < size; x++) {
				let invert: boolean;
				switch (mask) {
					case 0:  invert = (x + y) % 2 == 0;                                  break;
					case 1:  invert = y % 2 == 0;                                        break;
					case 2:  invert = x % 3 == 0;                                        break;
					case 3:  invert = (x + y) % 3 == 0;                                  break;
					case 4:  invert = (Math.floor(x / 3) + Math.floor(y / 2)) % 2 == 0;  break;
					case 5:  invert = x * y % 2 + x * y % 3 == 0;                        break;
					case 6:  invert = (x * y % 2 + x * y % 3) % 2 == 0;                  break;
					case 7:  invert = ((x + y) % 2 + x * y % 3) % 2 == 0;                break;
					default:  throw new Error("Unreachable");
				}
				if (!isFunction[y][x] && invert)
					modules[y][x] = !modules[y][x];
			}
		}
	}
