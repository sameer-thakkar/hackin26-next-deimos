import {
	getCollectionCardDetails,
	getCollectionCardDetailsV2,
} from 'Components/desktop/collectionCard/utils';

import { GLOBAL_CITY_CODE } from 'Constants/constants';

const intl = {
	t: (key: string) => (key === 'FROM' ? 'from' : key),
} as any;

const currenciesMap = {
	USD: {
		code: 'USD',
		localSymbol: '$',
		precision: 2,
	},
} as any;

const collectionDetails = {
	id: 1,
	displayName: 'AYA Universe',
	cityCode: 'ISTANBUL',
	cityDisplayName: 'Istanbul',
	startingPrice: {
		listingPrice: 25.44,
		currency: 'USD',
	},
	urlSlugs: {
		EN: '/aya-universe-c-1/',
	},
	cardMedia: {
		url: 'https://cdn.example.com/card.jpg',
	},
} as any;

const collectionDetailsV2 = {
	id: 1,
	displayName: 'AYA Universe',
	primaryCity: {
		code: 'ISTANBUL',
		displayName: 'Istanbul',
	},
	listingPrice: {
		listingPrice: 25.44,
		currency: 'USD',
	},
	medias: [
		{
			url: 'https://cdn.example.com/card.jpg',
		},
	],
	urlSlug: '/aya-universe-c-1/',
} as any;

describe('collection card details', () => {
	it('keeps the city subheading when city appending is disabled', () => {
		const result = getCollectionCardDetails({
			collectionDetails,
			intl,
			lang: 'en',
			currentCityCode: 'DUBAI',
			appendCityCode: false,
			currenciesMap,
			isSearch: false,
		});

		expect(result.subHeading).toBe('Istanbul');
	});

	it('shows the price subheading for city-specific cards', () => {
		const result = getCollectionCardDetails({
			collectionDetails,
			intl,
			lang: 'en',
			currentCityCode: 'DUBAI',
			appendCityCode: true,
			currenciesMap,
			isSearch: false,
		});

		expect(result.subHeading).toContain('from');
		expect(result.subHeading).toContain('$');
	});

	it('keeps the V2 city subheading when city appending is disabled', () => {
		const result = getCollectionCardDetailsV2({
			collectionDetails: collectionDetailsV2,
			intl,
			lang: 'en',
			currentCityCode: 'DUBAI',
			appendCityCode: false,
			currenciesMap,
			isSearch: false,
		});

		expect(result.subHeading).toBe('Istanbul');
	});

	it('keeps the city subheading for global city context', () => {
		const result = getCollectionCardDetails({
			collectionDetails,
			intl,
			lang: 'en',
			currentCityCode: GLOBAL_CITY_CODE,
			appendCityCode: true,
			currenciesMap,
			isSearch: false,
		});

		expect(result.subHeading).toBe('Istanbul');
	});
});
