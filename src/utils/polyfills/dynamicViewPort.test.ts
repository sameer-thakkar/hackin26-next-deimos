import {
	getFixedBottomViewportInset,
	getFixedBottomViewportTranslateY,
} from './dynamicViewPort';

describe('getFixedBottomViewportInset', () => {
	it('returns null when visual viewport is unavailable', () => {
		expect(getFixedBottomViewportInset(800, null)).toBeNull();
		expect(getFixedBottomViewportInset(800, undefined)).toBeNull();
	});

	it('returns zero when visual viewport fills the layout viewport', () => {
		expect(
			getFixedBottomViewportInset(800, { offsetTop: 0, height: 800 }),
		).toBe(0);
	});

	it('returns the gap between layout and visual viewport bottoms', () => {
		expect(
			getFixedBottomViewportInset(800, { offsetTop: 40, height: 700 }),
		).toBe(60);
	});

	it('never returns a negative inset', () => {
		expect(
			getFixedBottomViewportInset(800, { offsetTop: 0, height: 900 }),
		).toBe(0);
	});

	it('ignores negative offsetTop from rubber-band overscroll', () => {
		expect(
			getFixedBottomViewportInset(800, { offsetTop: -80, height: 800 }),
		).toBe(0);
	});

	it('clamps viewport bottom to the layout viewport height', () => {
		expect(
			getFixedBottomViewportInset(800, { offsetTop: 0, height: 850 }),
		).toBe(0);
		expect(
			getFixedBottomViewportInset(800, { offsetTop: 50, height: 800 }),
		).toBe(0);
	});
});

describe('getFixedBottomViewportTranslateY', () => {
	it('returns the negated inset', () => {
		expect(
			getFixedBottomViewportTranslateY(800, {
				offsetTop: 40,
				height: 700,
			}),
		).toBe(-60);
	});
});
