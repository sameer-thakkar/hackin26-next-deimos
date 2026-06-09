import { isCalendarDateScarce, isSomeCalendarDateScarce } from '../common';

describe('isCalendarDateScarce', () => {
	it('returns true when scarcity show is true', () => {
		expect(
			isCalendarDateScarce({
				boosters: { scarcity: { show: true } },
			}),
		).toBe(true);
	});

	it('returns false when scarcity show is false', () => {
		expect(
			isCalendarDateScarce({
				boosters: { scarcity: { show: false } },
			}),
		).toBe(false);
	});

	it('returns false when scarcity is missing', () => {
		expect(isCalendarDateScarce({ boosters: {} })).toBe(false);
	});

	it('returns false when boosters is missing', () => {
		expect(isCalendarDateScarce({})).toBe(false);
	});

	it('returns false for null', () => {
		expect(isCalendarDateScarce(null)).toBe(false);
	});

	it('returns false for undefined', () => {
		expect(isCalendarDateScarce(undefined)).toBe(false);
	});
});

describe('isSomeCalendarDateScarce', () => {
	it('returns true when at least one inventory item is scarce', () => {
		const inventoryMap = {
			'2024-01-01': { boosters: { scarcity: { show: true } } },
			'2024-01-02': { boosters: { scarcity: { show: false } } },
		};
		expect(isSomeCalendarDateScarce(inventoryMap)).toBe(true);
	});

	it('returns false when no inventory items are scarce', () => {
		const inventoryMap = {
			'2024-01-01': { boosters: { scarcity: { show: false } } },
			'2024-01-02': { boosters: {} },
		};
		expect(isSomeCalendarDateScarce(inventoryMap)).toBe(false);
	});

	it('returns false for empty inventory map', () => {
		expect(isSomeCalendarDateScarce({})).toBe(false);
	});

	it('returns true when all inventory items are scarce', () => {
		const inventoryMap = {
			'2024-01-01': { boosters: { scarcity: { show: true } } },
			'2024-01-02': { boosters: { scarcity: { show: true } } },
		};
		expect(isSomeCalendarDateScarce(inventoryMap)).toBe(true);
	});

	it('handles inventory items with null/undefined values', () => {
		const inventoryMap = {
			'2024-01-01': null,
			'2024-01-02': undefined,
			'2024-01-03': { boosters: { scarcity: { show: true } } },
		};
		expect(isSomeCalendarDateScarce(inventoryMap)).toBe(true);
	});

	it('returns false when all items are null/undefined', () => {
		const inventoryMap = {
			'2024-01-01': null,
			'2024-01-02': undefined,
		};
		expect(isSomeCalendarDateScarce(inventoryMap)).toBe(false);
	});
});
