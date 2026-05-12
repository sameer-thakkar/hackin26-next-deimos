import {
	getApiLanguageParameter,
	getApiLanguageParameterValue,
} from './fetchUtils';

describe('test > fetchUtils', () => {
	it('normalizes uppercase language codes before building api params', () => {
		expect(getApiLanguageParameter('IT')).toBe('&language=it');
		expect(getApiLanguageParameterValue('IT')).toBe('it');
		expect(getApiLanguageParameterValue('IT', true)).toBe('IT');
	});
});
