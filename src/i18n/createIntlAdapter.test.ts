import { createIntlAdapter } from './createIntlAdapter';
import type { TIntlMessages } from './types';

const MESSAGES = {
	GREETING: 'Hello',
	FAREWELL: 'Goodbye',
	WELCOME: 'Welcome, {name}!',
	COUNT: '{0} items',
	NESTED: {
		DEEP: {
			VALUE: 'deep value',
		},
	},
} as unknown as TIntlMessages;

const EMPTY = {} as TIntlMessages;

describe('createIntlAdapter — translation', () => {
	const intl = createIntlAdapter(MESSAGES);

	it('t() returns a known flat string', () => {
		expect(intl.t('GREETING' as never)).toBe('Hello');
	});

	it('t() interpolates named values', () => {
		expect(intl.t('WELCOME' as never, { name: 'Alice' })).toBe(
			'Welcome, Alice!',
		);
	});

	it('t() returns the raw template for legacy positional placeholders', () => {
		expect(intl.t('COUNT' as never)).toBe('{0} items');
	});

	it('getMessage() returns a flat string value', () => {
		expect(intl.getMessage('FAREWELL' as never)).toBe('Goodbye');
	});

	it('getMessage() returns a nested object via partial path', () => {
		const nested = intl.getMessage('NESTED' as never) as any;
		expect(nested?.DEEP?.VALUE).toBe('deep value');
	});

	it('getMessage() resolves a leaf via dot-path', () => {
		expect(intl.getMessage('NESTED.DEEP.VALUE' as never)).toBe(
			'deep value',
		);
	});

	it('getTemplate() returns the raw template string', () => {
		expect(intl.getTemplate('COUNT' as never)).toBe('{0} items');
	});

	it('formatMessage() fills positional placeholders', () => {
		expect(intl.formatMessage('COUNT' as never, 5)).toBe('5 items');
	});

	it('formatString() fills positional placeholders in an arbitrary template', () => {
		expect(intl.formatString('{0} of {1}', 3, 10)).toBe('3 of 10');
	});

	it('formatTemplate() is an alias for formatString', () => {
		expect(intl.formatTemplate('{0}!', 'Hi')).toBe('Hi!');
	});
});

describe('createIntlAdapter — custom translate option', () => {
	it('t() delegates to provided translate function', () => {
		const translate = jest.fn().mockReturnValue('custom');
		const intl = createIntlAdapter(MESSAGES, { translate });
		expect(intl.t('GREETING' as never)).toBe('custom');
		expect(translate).toHaveBeenCalledWith('GREETING', undefined);
	});

	it('t() passes values to the translate function', () => {
		const translate = jest.fn().mockReturnValue('ok');
		const intl = createIntlAdapter(MESSAGES, { translate });
		intl.t('WELCOME' as never, { name: 'Bob' });
		expect(translate).toHaveBeenCalledWith('WELCOME', { name: 'Bob' });
	});

	it('t() skips translate for legacy positional templates', () => {
		const translate = jest.fn().mockReturnValue('custom');
		const intl = createIntlAdapter(MESSAGES, { translate });

		expect(intl.t('COUNT' as never)).toBe('{0} items');
		expect(translate).not.toHaveBeenCalled();
	});

	it('t() falls back to the local template when translate returns undefined', () => {
		const translate = jest.fn().mockReturnValue(undefined);
		const intl = createIntlAdapter(MESSAGES, {
			translate: translate as any,
		});

		expect(intl.t('WELCOME' as never, { name: 'Bob' })).toBe(
			'Welcome, Bob!',
		);
	});

	it('t() returns key path when translate throws (e.g. next-intl MISSING_MESSAGE)', () => {
		const translate = jest.fn().mockImplementation(() => {
			throw new Error('MISSING_MESSAGE');
		});
		const intl = createIntlAdapter(MESSAGES, { translate });
		expect(intl.t('MISSING_KEY' as never)).toBe('MISSING_KEY');
		expect(() => intl.t('MISSING_KEY' as never)).not.toThrow();
	});

	it('t() falls back to the local template when translate throws for an existing key', () => {
		const translate = jest.fn().mockImplementation(() => {
			throw new Error('MISSING_MESSAGE');
		});
		const intl = createIntlAdapter(MESSAGES, { translate });

		expect(intl.t('WELCOME' as never, { name: 'Bob' })).toBe(
			'Welcome, Bob!',
		);
	});

	it('t() calls translate first; when translate throws and no local template, returns key', () => {
		const translate = jest.fn((k: string) => {
			if (k === 'MISSING_KEY') {
				throw new Error('MISSING_MESSAGE');
			}
			return 'custom';
		});
		const intl = createIntlAdapter(MESSAGES, { translate });
		expect(intl.t('MISSING_KEY' as never)).toBe('MISSING_KEY');
		expect(translate).toHaveBeenCalledWith('MISSING_KEY', undefined);
	});
});

describe('createIntlAdapter — graceful degradation on empty messages', () => {
	// Mirrors the scenario where the message cache was never primed
	// (e.g. _error.tsx, SSR failure before loadCommonData completed).
	const intl = createIntlAdapter(EMPTY);

	it('t() returns the key path instead of throwing', () => {
		expect(intl.t('SOME.KEY' as never)).toBe('SOME.KEY');
	});

	it('t() does not throw when values are also provided', () => {
		expect(() => intl.t('SOME.KEY' as never, { n: 1 })).not.toThrow();
	});

	it('getMessage() returns the key path instead of throwing', () => {
		expect(intl.getMessage('SOME.KEY' as never)).toBe('SOME.KEY');
	});

	it('getTemplate() returns the key path instead of throwing', () => {
		expect(intl.getTemplate('SOME.KEY' as never)).toBe('SOME.KEY');
	});

	it('formatMessage() returns the key path instead of throwing', () => {
		expect(intl.formatMessage('SOME.KEY' as never, 1, 2)).toBe('SOME.KEY');
	});
});
