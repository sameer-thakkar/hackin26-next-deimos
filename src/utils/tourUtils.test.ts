import { getPrefixedTourName } from './tourUtils';

describe('test tourUtils', () => {
	it('util > getPrefixedTourName', () => {
		expect(getPrefixedTourName(null)).toEqual('');
		expect(
			getPrefixedTourName({
				name: 'Tour name',
			}),
		).toEqual('Tour name');
		expect(
			getPrefixedTourName({
				name: 'Tour',
				parentProductName: 'Prefix',
			}),
		).toEqual('Prefix: Tour');
		expect(
			getPrefixedTourName({
				name: 'Tour',
				primaryVariantName: 'Localised',
			}),
		).toEqual('Localised');
		expect(
			getPrefixedTourName({
				name: 'Tour',
				parentProductName: 'Prefix',
				primaryVariantName: 'Localised',
			}),
		).toEqual('Prefix: Localised');
	});
});
