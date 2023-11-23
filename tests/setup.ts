import { jestPreviewConfigure } from 'jest-preview';

jest.mock('@headout/fresh-aer', () => ({
	__esModule: true,
	default: () => {},
}));

jest.mock('@headout/aqua', () => ({
	__esModule: true,
	default: () => {},
}));

const MockedObserver = class {
	readonly root: Element | null;

	readonly rootMargin: string;

	readonly thresholds: ReadonlyArray<number>;

	constructor() {
		this.root = null;
		this.rootMargin = '';
		this.thresholds = [];
	}

	disconnect() {}

	observe() {}

	takeRecords(): IntersectionObserverEntry[] {
		return [];
	}

	unobserve() {}
};

jest.mock('store');
jestPreviewConfigure({ autoPreview: true });

window.scrollTo = jest.fn();
window.IntersectionObserver = MockedObserver;

/**
 * This empty export makes the setup file as module so that yarn build does not break.
 * This can be removed if we add any import statement to this file.
 */
export {};
