import { jestPreviewConfigure } from 'jest-preview';

//@ts-ignore -- Does not have expose to this path
// eslint-disable-next-line import/no-unresolved
import 'jest-styled-components';
import 'isomorphic-fetch';

const { TextDecoder, TextEncoder } = require('node:util');

jest.mock('@coralogix/browser', () => Promise.resolve({}));
jest.mock('../src/utils/coralogix/log', () => ({
	sendException: jest.fn(),
	setCoralogixClientContext: jest.fn(),
	sendCoralogixLog: jest.fn(),
	initializeCoralogixRum: jest.fn(),
}));

jest.mock('Utils/experiments/experimentUtils', () => ({
	getABTestingVariantBySandboxId: jest.fn().mockResolvedValue('CONTROL'),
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

window.IntersectionObserver = MockedObserver;
Element.prototype.scrollIntoView = jest.fn();
Element.prototype.scrollTo = jest.fn();
Object.defineProperty(window, 'scrollTo', { value: jest.fn(), writable: true });
Object.defineProperty(window, 'scroll', { value: jest.fn(), writable: true });
Object.defineProperty(window, 'CSS', {
	value: { supports: jest.fn(() => true) },
	writable: true,
});

// Mock window.location for jsdom environment
Object.defineProperty(window, 'location', {
	value: {
		href: 'http://localhost/',
		origin: 'http://localhost',
		protocol: 'http:',
		host: 'localhost',
		hostname: 'localhost',
		port: '',
		pathname: '/',
		search: '',
		hash: '',
		assign: jest.fn(),
		replace: jest.fn(),
		reload: jest.fn(),
	},
	writable: true,
});

window.matchMedia =
	window.matchMedia ||
	function () {
		return {
			matches: false,
			addListener: function () {},
			removeListener: function () {},
			addEventListener: function () {},
			removeEventListener: function () {},
		};
	};

Object.defineProperties(globalThis, {
	TextDecoder: { value: TextDecoder },
	TextEncoder: { value: TextEncoder },
});

beforeAll(() => {
	global.ResizeObserver = class ResizeObserver {
		observe() {}
		unobserve() {}
		disconnect() {}
	};
});
