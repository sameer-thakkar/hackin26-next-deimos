import {
	getProductListByCategoryIdWithSubCategoryFilter,
	getProductListBySubCategoryId,
} from './stateUtils';

describe('stateUtils product list selectors', () => {
	it('falls back to subcategory keyed product lists when page sorting params are absent', () => {
		const state = {
			productList: {
				GLOBAL: {
					'subCategoryId=1140': {
						isFetching: false,
						productIdList: ['101', '102'],
						lastUpdatedPageInfo: {
							total: 2,
						},
					},
				},
			},
		};

		expect(getProductListBySubCategoryId(state, 1140, 'GLOBAL')).toEqual(
			expect.objectContaining({
				isLoading: false,
				productIds: ['101', '102'],
				totalItems: 2,
			}),
		);
	});

	it('falls back to category keyed product lists when page sorting params are absent', () => {
		const state = {
			productList: {
				GLOBAL: {
					'categoryId=1': {
						isFetching: false,
						productIdList: ['201'],
						lastUpdatedPageInfo: {
							total: 1,
						},
					},
				},
			},
		};

		expect(
			getProductListByCategoryIdWithSubCategoryFilter(state, 1, 'GLOBAL'),
		).toEqual(
			expect.objectContaining({
				isLoading: false,
				productIds: ['201'],
				totalItems: 1,
			}),
		);
	});
});
