import { isCardBinAllowed } from '../cardUtils';

describe('isCardBinAllowed', () => {
	const mockAllowedBins = ['424242', '411111', '512345'];

	describe('when cardBin is falsy', () => {
		it('should return false for null cardBin', () => {
			const result = isCardBinAllowed(null as any, mockAllowedBins);
			expect(result).toBe(false);
		});
	});

	describe('when cardBin is 6 characters', () => {
		it('should return true when cardBin is in allowed bins', () => {
			const result = isCardBinAllowed('424242', mockAllowedBins);
			expect(result).toBe(true);
		});

		it('should return false when cardBin is not in allowed bins', () => {
			const result = isCardBinAllowed('555555', mockAllowedBins);
			expect(result).toBe(false);
		});
	});

	describe('when cardBin is 8 characters', () => {
		it('should return true when full 8-digit cardBin is in allowed bins', () => {
			const extendedAllowedBins = ['42424242', '41111111', '512345'];
			const result = isCardBinAllowed('42424242', extendedAllowedBins);
			expect(result).toBe(true);
		});

		it('should return true when first 6 digits of cardBin are in allowed bins', () => {
			const result = isCardBinAllowed('42424299', mockAllowedBins);
			expect(result).toBe(true);
		});

		it('should return false when neither full 8-digit nor first 6 digits are in allowed bins', () => {
			const result = isCardBinAllowed('55555599', mockAllowedBins);
			expect(result).toBe(false);
		});

		it('should handle case where 8-digit BIN exists but 6-digit prefix also exists in allowed bins', () => {
			const mixedAllowedBins = ['424242', '42424299'];
			const result = isCardBinAllowed('42424299', mixedAllowedBins);
			expect(result).toBe(true);
		});
	});

	describe('when cardBin has invalid length', () => {
		it('should return false for cardBin with length less than 6', () => {
			const result = isCardBinAllowed('42424', mockAllowedBins);
			expect(result).toBe(false);
		});

		it('should return false for cardBin with length 7', () => {
			const result = isCardBinAllowed('4242424', mockAllowedBins);
			expect(result).toBe(false);
		});

		it('should return false for cardBin with length greater than 8', () => {
			const result = isCardBinAllowed('424242424', mockAllowedBins);
			expect(result).toBe(false);
		});
	});

	describe('edge cases', () => {
		it('should handle empty allowed bins array', () => {
			const result = isCardBinAllowed('424242', []);
			expect(result).toBe(false);
		});

		it('should handle allowedBins with mixed 6 and 8 digit entries', () => {
			const mixedBins = ['424242', '41111111', '512345'];

			expect(isCardBinAllowed('424242', mixedBins)).toBe(true);
			expect(isCardBinAllowed('42424299', mixedBins)).toBe(true);
			expect(isCardBinAllowed('41111111', mixedBins)).toBe(true);
			expect(isCardBinAllowed('41111199', mixedBins)).toBe(false);
		});
	});
});
