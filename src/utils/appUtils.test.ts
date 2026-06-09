import { NEXT_LOCATION_PAGE_PATH } from 'Constants/constants';

import { getPageDataFromLocation } from './appUtils';

jest.mock('Zustand/slices/collectionBasicInfo', () => ({
	getCollectionBasicInfoById: jest.fn(
		(zState: any, collectionId: string) =>
			zState?.collectionBasicInfo?.[collectionId],
	),
}));

describe('appUtils', () => {
	it('returns null when location is missing', () => {
		expect(getPageDataFromLocation({}, undefined, {})).toBeNull();
	});

	it('does not throw for city routes before query is hydrated', () => {
		expect(
			getPageDataFromLocation(
				{},
				{
					pathname: NEXT_LOCATION_PAGE_PATH.CITY_PAGE,
				},
				{
					cities: {
						ROME: {
							cityCode: 'ROME',
						},
					},
				},
			),
		).toBeUndefined();
	});

	it('returns city data for city routes with a city query', () => {
		const rome = {
			cityCode: 'ROME',
			displayName: 'Rome',
		};

		expect(
			getPageDataFromLocation(
				{},
				{
					pathname: NEXT_LOCATION_PAGE_PATH.CITY_PAGE,
					query: {
						city: 'rome',
					},
				},
				{
					cities: {
						ROME: rome,
					},
				},
			),
		).toBe(rome);
	});
});
