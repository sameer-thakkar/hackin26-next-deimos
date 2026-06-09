import { CITY_SORT_TYPE } from 'Services/city/fetchCitiesByParams';
import { fetchCityByCode } from 'Services/city/fetchCityByCode';
import { fetchCityById } from 'Services/city/fetchCityById';
import { createZStore } from 'Zustand/createStore';
import type { TCity } from 'Zustand/entityTypes/city';

import { COOKIE } from 'Constants/constants';

const mockCookiesSet = jest.fn();
const mockCookiesDestroy = jest.fn();

jest.mock('nookies', () => ({
	__esModule: true,
	default: {
		set: (...args: any[]) => mockCookiesSet(...args),
		destroy: (...args: any[]) => mockCookiesDestroy(...args),
	},
}));
jest.mock('Services/city/fetchCityByCode', () => ({
	fetchCityByCode: jest.fn(),
}));
jest.mock('Services/city/fetchCityById', () => ({
	fetchCityById: jest.fn(),
}));

describe('zustand/slices/cities', () => {
	const mockFetchCityByCode = fetchCityByCode as jest.MockedFunction<
		typeof fetchCityByCode
	>;
	const mockFetchCityById = fetchCityById as jest.MockedFunction<
		typeof fetchCityById
	>;

	beforeEach(() => {
		mockCookiesSet.mockReset();
		mockCookiesDestroy.mockReset();
		mockFetchCityByCode.mockReset();
		mockFetchCityById.mockReset();
	});

	it('stores cities keyed by cityCode', () => {
		const store = createZStore();
		const city: TCity = {
			id: 101,
			cityCode: 'paris',
			displayName: 'Paris',
			name: 'Paris',
			imageURL: 'https://cdn.test/paris.jpg',
			tagLine: 'City of Light',
			country: {
				code: 'FR',
				displayName: 'France',
				currency: {
					code: 'EUR',
					currencyName: 'Euro',
					symbol: '€',
					localSymbol: '€',
					precision: 2,
					currency: 'EUR',
				},
			},
			discoverable: true,
			noIndex: false,
			timeZone: 'Europe/Paris',
			latitude: 48.8566,
			longitude: 2.3522,
			urlSlugs: { en: 'paris' },
		};

		store.getState().addCity(city);

		const state = store.getState();
		expect(state.cities.paris).toEqual({
			...city,
			imageUrl: city.imageURL,
		});
		expect(state.cityCodes).toEqual(['paris']);
		expect(state.discoverableCityCodes).toEqual(['paris']);
		expect(state.totalCitiesCount).toBe(1);
	});

	it('derives metadata in setCitiesList without external params', () => {
		const store = createZStore();
		const paris: TCity = {
			id: 101,
			cityCode: 'paris',
			displayName: 'Paris',
			name: 'Paris',
			imageURL: 'https://cdn.test/paris.jpg',
			country: {
				code: 'FR',
				displayName: 'France',
				currency: {
					code: 'EUR',
					currencyName: 'Euro',
					symbol: '€',
					localSymbol: '€',
					precision: 2,
					currency: 'EUR',
				},
			},
			discoverable: true,
			noIndex: false,
			timeZone: '',
			latitude: 48.8566,
			longitude: 2.3522,
			urlSlugs: { en: 'paris' },
		};
		const berlin: TCity = {
			...paris,
			id: 102,
			cityCode: 'berlin',
			displayName: 'Berlin',
			name: 'Berlin',
			discoverable: false,
		};

		store.getState().setCitiesList([paris, berlin]);

		const state = store.getState();
		expect(state.cityCodes).toEqual(['paris', 'berlin']);
		expect(state.discoverableCityCodes).toEqual(['paris']);
		expect(state.totalCitiesCount).toBe(2);
		expect(state.discoverableCitiesCount).toBe(1);
		expect(state.cityDetailLoaded).toEqual({
			paris: false,
			berlin: false,
		});
	});

	it('preserves footer total when another ranked list is loaded later', () => {
		const store = createZStore();
		const paris: TCity = {
			id: 101,
			cityCode: 'paris',
			displayName: 'Paris',
			name: 'Paris',
			imageURL: 'https://cdn.test/paris.jpg',
			country: {
				code: 'FR',
				displayName: 'France',
				currency: {
					code: 'EUR',
					currencyName: 'Euro',
					symbol: 'EUR',
					localSymbol: 'EUR',
					precision: 2,
					currency: 'EUR',
				},
			},
			discoverable: true,
			noIndex: false,
			timeZone: '',
			latitude: 48.8566,
			longitude: 2.3522,
			urlSlugs: { en: 'paris' },
		};
		const rome: TCity = {
			...paris,
			id: 102,
			cityCode: 'rome',
			displayName: 'Rome',
			name: 'Rome',
		};

		store
			.getState()
			.setCitiesList([paris], 743, CITY_SORT_TYPE.FOOTER_CITIES, true);
		store.getState().setCitiesList([rome], undefined, CITY_SORT_TYPE.TOP);

		const state = store.getState();
		expect(state.footerCitiesCount).toBe(743);
		expect(state.rankedCityCodes[CITY_SORT_TYPE.FOOTER_CITIES]).toEqual([
			'paris',
		]);
		expect(state.rankedCityCodes[CITY_SORT_TYPE.TOP]).toEqual(['rome']);
	});

	it('shares concurrent city detail loads for the same city', async () => {
		const store = createZStore();
		const paris: TCity = {
			id: 101,
			cityCode: 'paris',
			displayName: 'Paris',
			name: 'Paris',
			imageURL: 'https://cdn.test/paris.jpg',
			country: {
				code: 'FR',
				displayName: 'France',
				currency: {
					code: 'EUR',
					currencyName: 'Euro',
					symbol: 'EUR',
					localSymbol: 'EUR',
					precision: 2,
					currency: 'EUR',
				},
			},
			discoverable: true,
			noIndex: false,
			timeZone: '',
			latitude: 48.8566,
			longitude: 2.3522,
			urlSlugs: { en: 'paris' },
		};
		let resolveCityResponse: (value: unknown) => void = () => undefined;

		mockFetchCityByCode.mockImplementationOnce(
			() =>
				new Promise(resolve => {
					resolveCityResponse = resolve;
				}) as ReturnType<typeof fetchCityByCode>,
		);

		const firstLoad = store.getState().loadCityDetail({
			cityCode: 'paris',
			language: 'en',
		});
		const secondLoad = store.getState().loadCityDetail({
			cityCode: 'paris',
			language: 'en',
		});

		expect(mockFetchCityByCode).toHaveBeenCalledTimes(1);

		resolveCityResponse({
			result: {
				city: paris,
			},
		});
		await Promise.all([firstLoad, secondLoad]);

		expect(mockFetchCityByCode).toHaveBeenCalledWith({
			cityCode: 'paris',
			lang: 'en',
		});
		expect(store.getState().cities.paris).toEqual({
			...paris,
			imageUrl: paris.imageURL,
		});
		expect(store.getState().cityDetailLoaded.paris).toBe(true);
	});

	it('does not share concurrent city detail loads across languages', async () => {
		const store = createZStore();
		let resolveEnglishResponse: (value: unknown) => void = () => undefined;
		let resolveFrenchResponse: (value: unknown) => void = () => undefined;

		mockFetchCityByCode
			.mockImplementationOnce(
				() =>
					new Promise(resolve => {
						resolveEnglishResponse = resolve;
					}) as ReturnType<typeof fetchCityByCode>,
			)
			.mockImplementationOnce(
				() =>
					new Promise(resolve => {
						resolveFrenchResponse = resolve;
					}) as ReturnType<typeof fetchCityByCode>,
			);

		const englishLoad = store.getState().loadCityDetail({
			cityCode: 'paris',
			language: 'en',
		});
		const frenchLoad = store.getState().loadCityDetail({
			cityCode: 'paris',
			language: 'fr',
		});

		expect(mockFetchCityByCode).toHaveBeenCalledTimes(2);
		expect(mockFetchCityByCode).toHaveBeenNthCalledWith(1, {
			cityCode: 'paris',
			lang: 'en',
		});
		expect(mockFetchCityByCode).toHaveBeenNthCalledWith(2, {
			cityCode: 'paris',
			lang: 'fr',
		});

		resolveEnglishResponse({
			result: {
				city: {
					cityCode: 'paris',
				},
			},
		});
		resolveFrenchResponse({
			result: {
				city: {
					cityCode: 'paris',
				},
			},
		});
		await Promise.all([englishLoad, frenchLoad]);
	});

	it('can change the current city without loading detail again', async () => {
		const store = createZStore();

		await store.getState().changeCity({
			cityCode: 'paris',
			language: 'en',
			loadDetail: false,
		});

		expect(mockCookiesSet).toHaveBeenCalledWith(
			expect.anything(),
			COOKIE.CURRENT_CITY_CODE,
			'paris',
			{ httpOnly: false, path: '/' },
		);
		expect(mockFetchCityByCode).not.toHaveBeenCalled();
		expect(store.getState().currentCityCode).toBe('paris');
	});

	it('passes URL city id fallbacks when changing city with detail loading', async () => {
		const store = createZStore();
		mockFetchCityByCode.mockResolvedValueOnce({
			result: {
				city: {
					id: 23209,
					cityCode: 'SINGAPORE',
					displayName: 'Singapore',
					name: 'Singapore',
					imageURL: 'https://cdn.test/singapore.jpg',
					country: {
						code: 'SG',
						displayName: 'Singapore',
						currency: {
							code: 'SGD',
							currencyName: 'Singapore Dollar',
							symbol: 'SG$',
							localSymbol: 'S$',
							precision: 2,
							currency: 'SGD',
						},
					},
					discoverable: true,
					noIndex: false,
					timeZone: 'Asia/Singapore',
					latitude: 1.3521,
					longitude: 103.8198,
					urlSlugs: {
						IT: '/it/cose-da-fare-a-city-singapore/',
					},
				},
			},
		});

		await store.getState().changeCity({
			cityCode: 'SINGAPORE',
			cityId: '23209',
			language: 'it',
		});

		expect(mockFetchCityByCode).toHaveBeenCalledWith({
			cityCode: 'SINGAPORE',
			cityId: '23209',
			lang: 'it',
		});
		expect(store.getState().cities.SINGAPORE.id).toBe(23209);
	});

	it('returns city detail loaded by id so callers can derive city code', async () => {
		const store = createZStore();
		const dubai = {
			id: 6,
			cityCode: 'DUBAI',
			displayName: 'Dubai',
			name: 'Dubai',
			imageURL: 'https://cdn.test/dubai.jpg',
			country: {
				code: 'AE',
				displayName: 'United Arab Emirates',
				currency: {
					code: 'AED',
					currencyName: 'UAE Dirham',
					symbol: 'AED',
					localSymbol: 'AED',
					precision: 2,
					currency: 'AED',
				},
			},
			discoverable: true,
			noIndex: false,
			timeZone: 'Asia/Dubai',
			latitude: 25.2048,
			longitude: 55.2708,
			urlSlugs: {
				fr: '/fr/que-faire-a-city-dubai/',
			},
		} as TCity;
		mockFetchCityById.mockResolvedValueOnce(dubai);

		const city = await store.getState().loadCityDetailById({
			cityId: '6',
			language: 'fr',
		});

		expect(mockFetchCityById).toHaveBeenCalledWith({
			cityId: '6',
			language: 'fr',
		});
		expect(city?.cityCode).toBe('DUBAI');
		expect(store.getState().cities.DUBAI.id).toBe(6);
		expect(store.getState().cityDetailLoaded.DUBAI).toBe(true);
	});

	it('destroys the current city cookie when the city is cleared', async () => {
		const store = createZStore();
		store.setState({ currentCityCode: 'ROME' });

		await store.getState().changeCity({ cityCode: null });

		expect(mockCookiesSet).not.toHaveBeenCalled();
		expect(mockCookiesDestroy).toHaveBeenCalledWith(
			expect.anything(),
			COOKIE.CURRENT_CITY_CODE,
			{ path: '/' },
		);
		expect(store.getState().currentCityCode).toBeNull();
	});
});
