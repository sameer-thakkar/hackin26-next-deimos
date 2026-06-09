import {
	getCollectionsCodes,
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

	it('returns an empty loading product list when city code is missing', () => {
		const state = {
			productList: {
				GLOBAL: {
					'subCategoryId=1140': {
						isFetching: false,
						productIdList: ['101'],
						lastUpdatedPageInfo: {
							total: 1,
						},
					},
				},
			},
		};

		const firstResult = getProductListBySubCategoryId(
			state,
			1140,
			undefined,
		);
		const secondResult = getProductListBySubCategoryId(
			state,
			1140,
			undefined,
		);

		expect(firstResult).toBe(secondResult);
		expect(firstResult.productIds).toBe(secondResult.productIds);
		expect(firstResult).toEqual(
			expect.objectContaining({
				isLoading: true,
				productIds: [],
				totalItems: undefined,
			}),
		);
	});

	it('returns an empty collection code list when sitemap params are missing', () => {
		expect(
			getCollectionsCodes(
				{
					collectionsList: {},
				},
				'start=a&end=e&limit=102&offset=102',
			),
		).toEqual([]);
	});
});
