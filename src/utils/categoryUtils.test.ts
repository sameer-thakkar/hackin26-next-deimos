import { FILTER_VIEW_PAGE_TYPE } from 'Constants/constants';

import {
	getBreadCrumbsForFilterViewPage,
	getCategoriesAndSubCategoriesInfo,
	getCityFromLocationObject,
	getCityIdFromFilterViewUrlSlug,
} from './categoryUtils';

jest.mock('./envUtils', () => ({
	isServer: () => false,
}));

describe('categoryUtils', () => {
	it('returns an empty city code when location query is missing', () => {
		expect(getCityFromLocationObject({})).toBe('');
		expect(getCityFromLocationObject(undefined)).toBe('');
		expect(getCityFromLocationObject({ query: {} })).toBe('');
		expect(getCityFromLocationObject({ query: { city: 'rome' } })).toBe(
			'ROME',
		);
	});

	it('extracts city id from pretty filter view slugs', () => {
		expect(
			getCityIdFromFilterViewUrlSlug(
				'/fr/visites-dubai-ca-2~6/?limit=24',
			),
		).toBe('6');
		expect(
			getCityIdFromFilterViewUrlSlug(
				'/fr/visites-guidees-dubai-sc-1010~6/#content',
			),
		).toBe('6');
		expect(
			getCityIdFromFilterViewUrlSlug(
				'/_next/data/build-id/fr/visites-dubai-ca-2~6.json?limit=24',
			),
		).toBe('6');
		expect(getCityIdFromFilterViewUrlSlug('/fr/collections/')).toBe(
			undefined,
		);
	});

	it('uses the city id from pretty category slugs when city state is unavailable', () => {
		const state = {
			categoriesStore: {
				byCityCode: {
					BARCELONA: [1],
				},
				categoriesByCityCode: {
					BARCELONA: {
						'1': {
							id: 1,
							name: 'Tickets',
							displayName: 'Tickets',
							subCategories: [1006],
							urlSlugs: {
								FR: '/fr/billets-barcelona-ca-1~6280/',
							},
						},
					},
				},
				subCategoriesByCityCode: {
					BARCELONA: {
						'1006': {
							id: 1006,
							name: 'Religious Sites',
							displayName: 'Sites religieux',
							urlSlugs: {
								FR: '/fr/sites-religieux-barcelona-sc-1006~6280/',
							},
						},
					},
				},
			},
		};

		const categoriesAndSubCategories = getCategoriesAndSubCategoriesInfo(
			state,
			{
				cityCode: 'BARCELONA',
				lang: 'fr',
				zState: {
					cities: {
						BARCELONA: {
							id: null,
						},
					},
				},
			},
		);

		expect(categoriesAndSubCategories).toEqual(
			expect.arrayContaining([
				expect.objectContaining({
					id: 1,
					href: '/[lang]/category/[id]/?id=1&lang=fr&cityId=6280',
				}),
				expect.objectContaining({
					id: 1006,
					href: '/[lang]/subcategory/[id]/?id=1006&lang=fr&cityId=6280',
				}),
			]),
		);
		expect(
			categoriesAndSubCategories.some(({ href }) =>
				href?.includes('cityId=undefined'),
			),
		).toBe(false);
	});

	it('uses the city id from pretty category slugs for subcategory breadcrumbs', () => {
		const { linkHrefs, linkUrls } = getBreadCrumbsForFilterViewPage({
			pageType: FILTER_VIEW_PAGE_TYPE.SUB_CATEGORY,
			lang: 'fr',
			cityDisplayName: 'Barcelone',
			cityUrlSlugs: {
				FR: '/fr/que-faire-a-city-barcelona/',
			},
			categoryId: 1,
			cityId: 'undefined',
			categoryUrlSlugs: {
				FR: '/fr/billets-barcelona-ca-1~6280/',
			},
			categoryDisplayName: 'Tickets',
			cityCode: 'BARCELONA',
			subCategoryDisplayName: 'Sites religieux',
		});

		expect(linkHrefs[1]).toBe('/fr/que-faire-a-city-barcelona/');
		expect(linkUrls[1]).toBe('/fr/que-faire-a-city-barcelona/');
		expect(linkHrefs[2]).toBe(
			'/[lang]/category/[id]/?id=1&lang=fr&cityId=6280',
		);
	});
});
