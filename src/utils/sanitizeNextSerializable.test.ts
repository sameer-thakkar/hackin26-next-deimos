import { sanitizeUndefinedForNextJson } from './sanitizeNextSerializable';

describe('sanitizeUndefinedForNextJson', () => {
	it('replaces nested undefined with null', () => {
		expect(
			sanitizeUndefinedForNextJson({
				a: 1,
				b: undefined,
				c: { d: undefined, e: [undefined, 2] },
			}),
		).toEqual({
			a: 1,
			b: null,
			c: { d: null, e: [null, 2] },
		});
	});

	it('returns the same reference when no undefined is present', () => {
		const input = {
			a: 1,
			b: 'x',
			c: { d: 2, e: [3, 4, { f: null }] },
		};
		expect(sanitizeUndefinedForNextJson(input)).toBe(input);
	});

	it('preserves untouched subtrees by reference and only clones paths to undefined', () => {
		const untouchedChild = { x: 1, y: [2, 3] };
		const input = {
			keep: untouchedChild,
			fix: { a: undefined, b: 1 },
		};
		const result = sanitizeUndefinedForNextJson(input) as typeof input;

		expect(result).not.toBe(input);
		expect(result.keep).toBe(untouchedChild);
		expect(result.fix).not.toBe(input.fix);
		expect(result.fix).toEqual({ a: null, b: 1 });
	});

	it('preserves array reference when no undefined is present', () => {
		const arr = [1, 2, { a: 3 }];
		expect(sanitizeUndefinedForNextJson(arr)).toBe(arr);
	});

	it('handles primitives and null', () => {
		expect(sanitizeUndefinedForNextJson(undefined)).toBeNull();
		expect(sanitizeUndefinedForNextJson(null)).toBeNull();
		expect(sanitizeUndefinedForNextJson(0)).toBe(0);
		expect(sanitizeUndefinedForNextJson('')).toBe('');
		expect(sanitizeUndefinedForNextJson(false)).toBe(false);
	});
});
