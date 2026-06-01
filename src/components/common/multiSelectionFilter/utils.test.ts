import { replacePageQuery } from 'Utils/urlUtils';

import { updateOptionInUrlParams } from './utils';

jest.mock('Utils/urlUtils', () => ({
	replacePageQuery: jest.fn(),
}));

const mockReplacePageQuery = replacePageQuery as jest.Mock;
const option = {
	id: 3023,
	displayName: 'Lion King',
	rank: 1,
	icon: {
		url: '',
	},
	positions: [],
	initialIndex: 0,
};

describe('multiSelectionFilter utils', () => {
	beforeEach(() => {
		jest.clearAllMocks();
	});

	it('adds selected options through the shallow page query helper', () => {
		updateOptionInUrlParams(option, true, 'experiences', {
			city: 'london',
			experiences: encodeURIComponent('16990'),
		});

		expect(mockReplacePageQuery).toHaveBeenCalledWith(
			{
				city: 'london',
				experiences: encodeURIComponent('16990, 3023'),
			},
			false,
			{},
		);
	});

	it('removes the query key when the last option is deselected', () => {
		updateOptionInUrlParams(option, false, 'experiences', {
			city: 'london',
			experiences: encodeURIComponent('3023'),
		});

		expect(mockReplacePageQuery).toHaveBeenCalledWith(
			{
				city: 'london',
			},
			false,
			{},
		);
	});
});
