/*
 * QR Code generator library (TypeScript)
 *
 * Copyright (c) Project Nayuki. (MIT License)
 * https://www.nayuki.io/page/qr-code-generator-library
 */

"use strict";

type bit  = number;
type byte = number;
type int  = number;

import { QrSegment, appendBits, assert } from './qrcodegenSegment';
import { drawFunctionPatterns, drawFormatBits, drawCodewords, applyMask } from './qrcodegenDraw';
import { ECC_CODEWORDS_PER_BLOCK, NUM_ERROR_CORRECTION_BLOCKS, getNumRawDataModules, reedSolomonComputeDivisor, reedSolomonComputeRemainder, computePenaltyScore } from './qrcodegenMath';
export { QrSegment };

export class QrCode {

	public static encodeText(text: string, ecl: QrCode.Ecc): QrCode {
		const segs: Array<QrSegment> = QrSegment.makeSegments(text);
		return QrCode.encodeSegments(segs, ecl);
	}

	public static encodeBinary(data: Readonly<Array<byte>>, ecl: QrCode.Ecc): QrCode {
		const seg: QrSegment = QrSegment.makeBytes(data);
		return QrCode.encodeSegments([seg], ecl);
	}

	public static encodeSegments(segs: Readonly<Array<QrSegment>>, ecl: QrCode.Ecc,
			minVersion: int = 1, maxVersion: int = 40,
			mask: int = -1, boostEcl: boolean = true): QrCode {

		if (!(QrCode.MIN_VERSION <= minVersion && minVersion <= maxVersion && maxVersion <= QrCode.MAX_VERSION)
				|| mask < -1 || mask > 7)
			throw new RangeError("Invalid value");

		// Find the minimal version number to use
		let version: int;
		let dataUsedBits: int;
		for (version = minVersion; ; version++) {
			const dataCapacityBits: int = QrCode.getNumDataCodewords(version, ecl) * 8;  // Number of data bits available
			const usedBits: number = QrSegment.getTotalBits(segs, version);
			if (usedBits <= dataCapacityBits) {
				dataUsedBits = usedBits;
				break;  // This version number is found to be suitable
			}
			if (version >= maxVersion)  // All versions in the range could not fit the given data
				throw new RangeError("Data too long");
		}

		// Increase the error correction level while the data still fits in the current version number
		for (const newEcl of [QrCode.Ecc.MEDIUM, QrCode.Ecc.QUARTILE, QrCode.Ecc.HIGH]) {  // From low to high
			if (boostEcl && dataUsedBits <= QrCode.getNumDataCodewords(version, newEcl) * 8)
				ecl = newEcl;
		}

		// Concatenate all segments to create the data bit string
		const bb: Array<bit> = [];
		for (const seg of segs) {
			appendBits(seg.mode.modeBits, 4, bb);
			appendBits(seg.numChars, seg.mode.numCharCountBits(version), bb);
			for (const b of seg.getData())
				bb.push(b);
		}
		assert(bb.length == dataUsedBits);

		// Add terminator and pad up to a byte if applicable
		const dataCapacityBits: int = QrCode.getNumDataCodewords(version, ecl) * 8;
		assert(bb.length <= dataCapacityBits);
		appendBits(0, Math.min(4, dataCapacityBits - bb.length), bb);
		appendBits(0, (8 - bb.length % 8) % 8, bb);
		assert(bb.length % 8 == 0);

		// Pad with alternating bytes until data capacity is reached
		for (let padByte = 0xEC; bb.length < dataCapacityBits; padByte ^= 0xEC ^ 0x11)
			appendBits(padByte, 8, bb);

		// Pack bits into bytes in big endian
		const dataCodewords: Array<byte> = [];
		while (dataCodewords.length * 8 < bb.length)
			dataCodewords.push(0);
		bb.forEach((b: bit, i: int) =>
			dataCodewords[i >>> 3] |= b << (7 - (i & 7)));

		// Create the QR Code object
		return new QrCode(version, ecl, dataCodewords, mask);
	}

	public readonly size: int;
	public readonly mask: int;
	private readonly modules   : Array<Array<boolean>> = [];
	private readonly isFunction: Array<Array<boolean>> = [];

	public constructor(
			public readonly version: int,
			public readonly errorCorrectionLevel: QrCode.Ecc,
			dataCodewords: Readonly<Array<byte>>,
			msk: int) {

		// Check scalar arguments
		if (version < QrCode.MIN_VERSION || version > QrCode.MAX_VERSION)
			throw new RangeError("Version value out of range");
		if (msk < -1 || msk > 7)
			throw new RangeError("Mask value out of range");
		this.size = version * 4 + 17;

		// Initialize both grids to be size*size arrays of Boolean false
		const row: Array<boolean> = [];
		for (let i = 0; i < this.size; i++)
			row.push(false);
		for (let i = 0; i < this.size; i++) {
			this.modules   .push(row.slice());  // Initially all light
			this.isFunction.push(row.slice());
		}

		// Compute ECC, draw modules
		this.drawFunctionPatterns();
		const allCodewords: Array<byte> = this.addEccAndInterleave(dataCodewords);
		this.drawCodewords(allCodewords);

		// Do masking
		if (msk == -1) {  // Automatically choose best mask
			let minPenalty: int = 1000000000;
			for (let i = 0; i < 8; i++) {
				this.applyMask(i);
				this.drawFormatBits(i);
				const penalty: int = this.getPenaltyScore();
				if (penalty < minPenalty) {
					msk = i;
					minPenalty = penalty;
				}
				this.applyMask(i);  // Undoes the mask due to XOR
			}
		}
		assert(0 <= msk && msk <= 7);
		this.mask = msk;
		this.applyMask(msk);  // Apply the final choice of mask
		this.drawFormatBits(msk);  // Overwrite old format bits

		this.isFunction = [];
	}

	public getModule(x: int, y: int): boolean {
		return 0 <= x && x < this.size && 0 <= y && y < this.size && this.modules[y][x];
	}

	private drawFunctionPatterns(): void { drawFunctionPatterns(this.modules, this.isFunction, this.size, this.version, this.errorCorrectionLevel.formatBits, this.getAlignmentPatternPositions()); }

	private drawFormatBits(mask: int): void { drawFormatBits(this.modules, this.isFunction, this.size, this.errorCorrectionLevel.formatBits, mask); }

	private addEccAndInterleave(data: Readonly<Array<byte>>): Array<byte> {
		const ver: int = this.version;
		const ecl: QrCode.Ecc = this.errorCorrectionLevel;
		if (data.length != QrCode.getNumDataCodewords(ver, ecl))
			throw new RangeError("Invalid argument");

		// Calculate parameter numbers
		const numBlocks: int = QrCode.NUM_ERROR_CORRECTION_BLOCKS[ecl.ordinal][ver];
		const blockEccLen: int = QrCode.ECC_CODEWORDS_PER_BLOCK  [ecl.ordinal][ver];
		const rawCodewords: int = Math.floor(QrCode.getNumRawDataModules(ver) / 8);
		const numShortBlocks: int = numBlocks - rawCodewords % numBlocks;
		const shortBlockLen: int = Math.floor(rawCodewords / numBlocks);

		// Split data into blocks and append ECC to each block
		const blocks: Array<Array<byte>> = [];
		const rsDiv: Array<byte> = QrCode.reedSolomonComputeDivisor(blockEccLen);
		for (let i = 0, k = 0; i < numBlocks; i++) {
			const dat: Array<byte> = data.slice(k, k + shortBlockLen - blockEccLen + (i < numShortBlocks ? 0 : 1));
			k += dat.length;
			const ecc: Array<byte> = QrCode.reedSolomonComputeRemainder(dat, rsDiv);
			if (i < numShortBlocks)
				dat.push(0);
			blocks.push(dat.concat(ecc));
		}

		// Interleave (not concatenate) the bytes from every block into a single sequence
		const result: Array<byte> = [];
		for (let i = 0; i < blocks[0].length; i++) {
			blocks.forEach((block, j) => {
				// Skip the padding byte in short blocks
				if (i != shortBlockLen - blockEccLen || j >= numShortBlocks)
					result.push(block[i]);
			});
		}
		assert(result.length == rawCodewords);
		return result;
	}

	private drawCodewords(data: Readonly<Array<byte>>): void { drawCodewords(this.modules, this.isFunction, this.size, this.version, data); }

	private applyMask(mask: int): void { applyMask(this.modules, this.isFunction, this.size, mask); }

	private getPenaltyScore(): int { return computePenaltyScore(this.modules, this.size); }
	private getAlignmentPatternPositions(): Array<int> {
		if (this.version == 1)
			return [];
		else {
			const numAlign: int = Math.floor(this.version / 7) + 2;
			const step: int = Math.floor((this.version * 8 + numAlign * 3 + 5) / (numAlign * 4 - 4)) * 2;
			const result: Array<int> = [6];
			for (let pos = this.size - 7; result.length < numAlign; pos -= step)
				result.splice(1, 0, pos);
			return result;
		}
	}

	private static getNumRawDataModules(ver: int): int { return getNumRawDataModules(ver); }
	private static getNumDataCodewords(ver: int, ecl: QrCode.Ecc): int {
		return Math.floor(QrCode.getNumRawDataModules(ver) / 8) -
			QrCode.ECC_CODEWORDS_PER_BLOCK    [ecl.ordinal][ver] *
			QrCode.NUM_ERROR_CORRECTION_BLOCKS[ecl.ordinal][ver];
	}

	private static reedSolomonComputeDivisor(degree: int): Array<byte> { return reedSolomonComputeDivisor(degree); }
	private static reedSolomonComputeRemainder(data: Readonly<Array<byte>>, divisor: Readonly<Array<byte>>): Array<byte> { return reedSolomonComputeRemainder(data, divisor); }
	public static readonly MIN_VERSION: int =  1;
	public static readonly MAX_VERSION: int = 40;

	private static readonly PENALTY_N1: int =  3;
	private static readonly PENALTY_N2: int =  3;
	private static readonly PENALTY_N3: int = 40;
	private static readonly PENALTY_N4: int = 10;

	private static readonly ECC_CODEWORDS_PER_BLOCK = ECC_CODEWORDS_PER_BLOCK;
	private static readonly NUM_ERROR_CORRECTION_BLOCKS = NUM_ERROR_CORRECTION_BLOCKS;
}

// eslint-disable-next-line @typescript-eslint/no-namespace
export namespace QrCode {
	export class Ecc {
		public static readonly LOW      = new Ecc(0, 1);
		public static readonly MEDIUM   = new Ecc(1, 0);
		public static readonly QUARTILE = new Ecc(2, 3);
		public static readonly HIGH     = new Ecc(3, 2);

		private constructor(
			public readonly ordinal: int,
			public readonly formatBits: int
		) {}
	}
}
