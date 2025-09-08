import MockDate from 'mockdate';
import { renderWithEnv } from 'Tests/helper';
import { mockAPICall } from 'Tests/mockServer';

import { getApiCDNBaseUrlV2 } from 'Utils/urlUtils';

import { receiveCurrencies } from 'Actions/currency';

import {
	comboCalendarApiMock,
	comboTourCalendarApiMock,
	hiFiCalendarApiMock,
	lofiClendarApiMock,
	multiVariantCalendarApiMock,
	userFieldsApiMock,
} from 'Constants/mocks/api/calendar';
import { cityListApi } from 'Constants/mocks/api/cityList';
import {
	comboInventoriesApiMock,
	multiVariantInventoriesApiMock,
} from 'Constants/mocks/api/inventories';
import { paxTypesEnglishMock } from 'Constants/mocks/api/paxTypes';
import {
	comboProductApiMock,
	comboVariantsApiMock,
	hifiProductApiMock,
	hifiVariantsApiMock,
	lofiProductApiMock,
	lofiVariantsApiMock,
	multiVariantProductApiMock,
	multiVariantVariantsApiMock,
} from 'Constants/mocks/api/tourGroup';
import {
	comboReduxInitialState,
	hifiReduxInitialState,
	lofiReduxInitialState,
	multiVariantCheckoutReduxinitialState,
	multiVariantReduxInitialState,
} from 'Constants/mocks/redux/initialStates';

import BookingFlow from '../../pages/book/[id]/index';

const setupStore = () => {
	const { store } = renderWithEnv(<div />, {
		initialState: {},
	});
	store.dispatch(
		receiveCurrencies({
			currenciesList: [
				{
					code: 'EUR',
					currencyName: 'Euro',
					symbol: 'EUR',
					localSymbol: '€',
					precision: 2,
					currency: 'EUR',
				},
			],
			url: '',
		}),
	);
	return store;
};

describe('booking page getInitialProps', () => {
	beforeEach(() => {
		MockDate.set('2024-03-28');
		mockAPICall({
			method: 'get',
			url: `${process.env.NEXT_PUBLIC_API_CDN_BASE_URL_DEIMOS}/api/v2/city/list/?platform=DESKTOP&language=en`,
			status: 200,
			response: cityListApi,
		});
	});

	afterEach(() => {
		MockDate.reset();
	});

	xit('Multi variant flow', async () => {
		const store = setupStore();

		mockAPICall({
			method: 'get',
			url: `${process.env.NEXT_PUBLIC_API_CDN_BASE_URL_DEIMOS}/api/v2/review/tour-group/id/9379`,
			status: 200,
			response: {},
		});
		mockAPICall({
			method: 'get',
			url: `${process.env.NEXT_PUBLIC_API_CDN_BASE_URL}/api/v7/tour-groups/9379/calendar/?`,
			status: 200,
			response: multiVariantCalendarApiMock,
		});
		mockAPICall({
			method: 'get',
			url: `${process.env.NEXT_PUBLIC_API_CDN_BASE_URL}/api/v7/tour-groups/9379/inventories/?use-seatmap-prices=true&language=en&from-date=2024-03-29z&to-date=2024-04-07`,
			status: 200,
			response: multiVariantInventoriesApiMock,
		});
		mockAPICall({
			method: 'get',
			url: `${getApiCDNBaseUrlV2({
				state: store.getState(),
			})}/api/v6/tour-groups/9379?fetch-collection-svg=false&fetch-all-listing-prices=1&&language=en&use-seatmap-prices=false&include-unavailable=true`,
			status: 200,
			response: multiVariantProductApiMock,
		});
		mockAPICall({
			method: 'get',
			url: `${getApiCDNBaseUrlV2({
				state: store.getState(),
			})}/api/v7/tour-groups/variants?&language=en&&populate-tours=true&tour-group-ids=9379`,
			status: 200,
			response: multiVariantVariantsApiMock,
		});
		mockAPICall({
			method: 'get',
			url: `${getApiCDNBaseUrlV2({
				state: store.getState(),
			})}/api/v2/pax-types?language=en`,
			status: 200,
			response: paxTypesEnglishMock,
		});

		const props = await BookingFlow.getInitialProps({
			req: {
				headers: {},
			},
			res: {},
			store,
			query: {
				id: '9379',
				slug: ['select'],
				date: '2024-03-31',
				variantId: '16985',
			},
			pathname: '/book/[id]/[...slug]',
			asPath: '/book/9379/select/?date=2024-03-31&variantId=16985',
		});

		// test that the redux store is built properly
		expect(store.getState().productStore).toEqual(
			multiVariantReduxInitialState.productStore,
		);
		expect(store.getState().bookings).toEqual(
			multiVariantReduxInitialState.bookings,
		);
		// test props
		expect(props).toEqual({
			calculatedLocationFromQuery: {
				calculatedHref: '/book/9379/select/',
				calculatedPagesRoute:
					'/book/[id]/[...slug]?date=2024-03-28&variantId=16985',
				calculatedRoute:
					'/book/9379/select/?date=2024-03-28&variantId=16985',
			},
			errorMessageToShow: null,
			helmetFunctions: {
				canonicalUrl:
					'https://www.test-headout.com/vatican-tickets/vatican-museums-sistine-chapel-guided-tour-22-guests-e-9379/',
				currentUrl: 'undefined://undefinedundefined',
				isNoIndex: true,
				metaDescription:
					'Book Vatican tours here. Enjoy skip-the-line access at the entrance and a small group guided tour of the Vatican Museums and the Sistine Chapel.',
				title: 'Book Vatican Museums & Sistine Chapel Guided Tour Priority Access',
			},
			isCombo: false,
			isServer: true,
			location: {
				asPath: '/book/9379/select/?date=2024-03-31&variantId=16985',
				href: '/book/9379/select/',
				pathname: '/book/[id]/[...slug]',
				query: {
					date: '2024-03-31',
					id: '9379',
					slug: ['select'],
					variantId: '16985',
				},
				search: '?date=2024-03-31&variantId=16985',
			},
			showCartPage: false,
			showSelectPageExperiment: false,
		});

		const propsCheckout = await BookingFlow.getInitialProps({
			req: {
				headers: {},
			},
			res: {},
			store,
			query: {
				date: '2024-03-28',
				'pax.adult': '2',
				'pax.child': '0',
				time: '11:00:00',
				tourId: '17001',
				variantId: '16984',
				id: '9379',
				slug: ['checkout'],
			},
			pathname: '/book/[id]/[...slug]',
			asPath: '/book/9379/checkout/?date=2024-03-28&pax.adult=2&pax.child=0&time=11%3A00%3A00&tourId=17001&variantId=16984',
		});
		expect(store.getState().bookings).toEqual(
			multiVariantCheckoutReduxinitialState.bookings,
		);
		expect(propsCheckout).toEqual({
			calculatedLocationFromQuery: {
				calculatedHref: '/book/9379/checkout/',
				calculatedPagesRoute:
					'/book/[id]/[...slug]?date=2024-03-28&time=11:00:00&tourId=17001&variantId=16984&pax.adult=2&pax.child=0',
				calculatedRoute:
					'/book/9379/checkout/?date=2024-03-28&time=11:00:00&tourId=17001&variantId=16984&pax.adult=2&pax.child=0',
			},
			errorMessageToShow: null,
			helmetFunctions: {
				canonicalUrl:
					'https://www.test-headout.com/vatican-tickets/vatican-museums-sistine-chapel-guided-tour-22-guests-e-9379/',
				currentUrl: 'undefined://undefinedundefined',
				isNoIndex: true,
				metaDescription:
					'Book Vatican tours here. Enjoy skip-the-line access at the entrance and a small group guided tour of the Vatican Museums and the Sistine Chapel.',
				title: 'Book Vatican Museums & Sistine Chapel Guided Tour Priority Access',
			},
			isCombo: false,
			isServer: true,
			location: {
				asPath: '/book/9379/checkout/?date=2024-03-28&pax.adult=2&pax.child=0&time=11%3A00%3A00&tourId=17001&variantId=16984',
				href: '/book/9379/checkout/',
				pathname: '/book/[id]/[...slug]',
				query: {
					date: '2024-03-28',
					id: '9379',
					'pax.adult': '2',
					'pax.child': '0',
					slug: ['checkout'],
					time: '11:00:00',
					tourId: '17001',
					variantId: '16984',
				},
				search: '?date=2024-03-28&pax.adult=2&pax.child=0&time=11%3A00%3A00&tourId=17001&variantId=16984',
			},

			showCartPage: false,
			showSelectPageExperiment: false,
		});
	});

	test('HiFi booking flow', async () => {
		MockDate.set('2024-03-31');
		const store = setupStore();
		mockAPICall({
			method: 'get',
			url: `${process.env.NEXT_PUBLIC_API_CDN_BASE_URL_DEIMOS}/api/v2/review/tour-group/id/3023`,
			status: 200,
			response: {},
		});
		mockAPICall({
			method: 'get',
			url: `${process.env.NEXT_PUBLIC_API_CDN_BASE_URL}/api/v7/tour-groups/3023/calendar`,
			status: 200,
			response: hiFiCalendarApiMock,
		});
		mockAPICall({
			method: 'get',
			url: `${process.env.NEXT_PUBLIC_API_CDN_BASE_URL}/api/v7/tour-groups/3023/inventories/?use-seatmap-prices=true&language=en&from-date=2024-03-31&to-date=2024-04-09`,
			status: 200,
			response: multiVariantInventoriesApiMock,
		});
		mockAPICall({
			method: 'get',
			url: `${getApiCDNBaseUrlV2({
				state: store.getState(),
			})}/api/v6/tour-groups/3023?fetch-collection-svg=false&fetch-all-listing-prices=1&&language=en&use-seatmap-prices=false&include-unavailable=true`,
			status: 200,
			response: hifiProductApiMock,
		});

		mockAPICall({
			method: 'get',
			url: `${getApiCDNBaseUrlV2({
				state: store.getState(),
			})}/api/v7/tour-groups/variants?&language=en&&populate-tours=true&tour-group-ids=3023`,
			status: 200,
			response: hifiVariantsApiMock,
		});
		mockAPICall({
			method: 'get',
			url: `${process.env.NEXT_PUBLIC_API_CDN_BASE_URL}/api/v1/feature-flags/3023`,
			status: 200,
			response: {
				crossSellEnabled: false,
				addOnEnabled: false,
			},
		});

		mockAPICall({
			method: 'get',
			url: `${getApiCDNBaseUrlV2({
				state: store.getState(),
			})}/api/v2/pax-types?language=en`,
			status: 200,
			response: paxTypesEnglishMock,
		});

		const props = await BookingFlow.getInitialProps({
			req: {
				headers: {},
			},
			res: {},
			store,
			query: {
				date: '2024-04-02',
				time: '19:30:00',
				variantId: '4700',
				id: '3023',
				slug: ['seatmap-variant'],
			},
			asPath: '/book/3023/seatmap-variant/?date=2024-04-02&time=19%3A30%3A00&variantId=4700',
			pathname: '/book/[id]/[...slug]',
		});
		expect(store.getState().productStore).toEqual(
			hifiReduxInitialState.productStore,
		);
		expect(store.getState().bookings).toEqual(
			hifiReduxInitialState.bookings,
		);
		expect(props).toEqual({
			calculatedLocationFromQuery: {
				calculatedHref: '/book/3023/seatmap-variant/',
				calculatedPagesRoute:
					'/book/[id]/[...slug]?date=2024-04-02&variantId=4700',
				calculatedRoute:
					'/book/3023/seatmap-variant/?date=2024-04-02&variantId=4700',
			},
			errorMessageToShow: null,
			helmetFunctions: {
				canonicalUrl:
					'https://www.test-headout.com/london-theatre-tickets/the-lion-king-e-3023/',
				currentUrl: 'undefined://undefinedundefined',
				isNoIndex: true,
				metaDescription:
					'Book The Lion King musical tickets in London at the best prices on Headout. Catch the show at Lyceum Theatre. ✓ Discounts ✓ Book Online ✓ Best Seats',
				title: 'The Lion King Musical | London Tickets | Headout',
			},

			isCombo: false,
			isServer: true,
			location: {
				asPath: '/book/3023/seatmap-variant/?date=2024-04-02&time=19%3A30%3A00&variantId=4700',
				href: '/book/3023/seatmap-variant/',
				pathname: '/book/[id]/[...slug]',
				query: {
					date: '2024-04-02',
					id: '3023',
					slug: ['seatmap-variant'],
					time: '19:30:00',
					variantId: '4700',
				},
				search: '?date=2024-04-02&time=19%3A30%3A00&variantId=4700',
			},

			showCartPage: false,
			showSelectPageExperiment: false,
		});
	}, 10000);

	test('LoFi booking flow', async () => {
		MockDate.set('2024-03-31');
		const store = setupStore();
		mockAPICall({
			method: 'get',
			url: `${process.env.NEXT_PUBLIC_API_CDN_BASE_URL_DEIMOS}/api/v2/review/tour-group/id/508`,
			status: 200,
			response: {},
		});
		mockAPICall({
			method: 'get',
			url: `${process.env.NEXT_PUBLIC_API_CDN_BASE_URL}/api/v7/tour-groups/508/calendar/?`,
			status: 200,
			response: lofiClendarApiMock,
		});
		mockAPICall({
			method: 'get',
			url: `${process.env.NEXT_PUBLIC_API_CDN_BASE_URL}/api/v7/tour-groups/508/inventories/?use-seatmap-prices=true&language=en&from-date=2024-03-31&to-date=2024-04-09`,
			status: 200,
			response: {},
		});
		mockAPICall({
			method: 'get',
			url: `${getApiCDNBaseUrlV2({
				state: store.getState(),
			})}/api/v6/tour-groups/508?fetch-collection-svg=false&fetch-all-listing-prices=1&&language=en&use-seatmap-prices=false&include-unavailable=true`,
			status: 200,
			response: lofiProductApiMock,
		});
		mockAPICall({
			method: 'get',
			url: `${process.env.NEXT_PUBLIC_API_CDN_BASE_URL}/api/v1/user-field/tour-group/508`,
			status: 200,
			response: {},
		});
		mockAPICall({
			method: 'get',
			url: `${getApiCDNBaseUrlV2({
				state: store.getState(),
			})}/api/v7/tour-groups/variants?&language=en&&populate-tours=true&tour-group-ids=508`,
			status: 200,
			response: lofiVariantsApiMock,
		});
		mockAPICall({
			method: 'get',
			url: `${process.env.NEXT_PUBLIC_API_CDN_BASE_URL}/api/reserve/`,
			status: 200,
			response: {
				reserveSessionId:
					'a7f-5b74168c0044+AE985A3838E030B87D7C86BAAFBB1A3A',
				reserveSessionExpiry: '2024-04-01T14:12:53.134Z',
				seats: [
					{
						row: 'D',
						section: 'BALC',
						seatNumbers: ['30'],
					},
				],
			},
		});

		mockAPICall({
			method: 'get',
			url: `${process.env.NEXT_PUBLIC_API_CDN_BASE_URL}/api/v1/feature-flags/508`,
			status: 200,
			response: {
				crossSellEnabled: false,
				addOnEnabled: false,
			},
		});

		mockAPICall({
			method: 'get',
			url: `${getApiCDNBaseUrlV2({
				state: store.getState(),
			})}/api/v2/pax-types?language=en`,
			status: 200,
			response: paxTypesEnglishMock,
		});

		const props = await BookingFlow.getInitialProps({
			req: {
				headers: {},
			},
			res: {},
			store,
			query: {
				id: '508',
				slug: ['select'],
			},
			asPath: '/book/508/select/',
			pathname: '/book/[id]/[...slug]',
		});

		expect(store.getState().bookings).toEqual(
			lofiReduxInitialState.bookings,
		);
		expect(store.getState().productStore).toEqual(
			lofiReduxInitialState.productStore,
		);
		expect(props).toEqual({
			calculatedLocationFromQuery: {
				calculatedHref: '/book/508/select/',
				calculatedPagesRoute: '/book/[id]/[...slug]',
				calculatedRoute: '/book/508/select/',
			},
			errorMessageToShow: null,
			helmetFunctions: {
				canonicalUrl:
					'https://www.test-headout.com/broadway-tickets/aladdin-tickets-e-508/',
				currentUrl: 'undefined://undefinedundefined',
				isNoIndex: true,
				metaDescription:
					'Book Aladdin Broadway musical tickets at the best prices on Headout. Catch the show at the New Amsterdam Theatre. ✓ Discounts ✓ Book Online ✓ Best Seats',
				title: 'Aladdin Broadway Musical Tickets | New York | Headout',
			},
			isCombo: false,
			isServer: true,
			location: {
				asPath: '/book/508/select/',
				href: '/book/508/select/',
				pathname: '/book/[id]/[...slug]',
				query: {
					id: '508',
					slug: ['select'],
				},
				search: '',
			},

			showCartPage: false,
			showSelectPageExperiment: false,
		});
	});

	test('combo', async () => {
		MockDate.set('2024-03-31');
		const store = setupStore();

		mockAPICall({
			method: 'get',
			url: `${process.env.NEXT_PUBLIC_API_CDN_BASE_URL_DEIMOS}/api/v2/review/tour-group/id/17798`,
			status: 200,
			response: {},
		});

		mockAPICall({
			method: 'get',
			url: `${process.env.NEXT_PUBLIC_API_CDN_BASE_URL}/api/v1/user-field/tour-group/17798`,
			status: 200,
			response: userFieldsApiMock,
		});

		mockAPICall({
			method: 'get',
			url: `${process.env.NEXT_PUBLIC_API_CDN_BASE_URL}/api/v7/tour-groups/17798/calendar/?`,
			status: 200,
			response: comboCalendarApiMock,
		});
		mockAPICall({
			method: 'get',
			url: `${process.env.NEXT_PUBLIC_API_CDN_BASE_URL}/api/v7/tour-groups/17798/calendar/?&tourId=19468`,
			status: 200,
			response: comboTourCalendarApiMock[19468],
		});
		mockAPICall({
			method: 'get',
			url: `${process.env.NEXT_PUBLIC_API_CDN_BASE_URL}/api/v7/tour-groups/17798/calendar/?&tourId=17000`,
			status: 200,
			response: comboTourCalendarApiMock[17000],
		});
		mockAPICall({
			method: 'get',
			url: `${process.env.NEXT_PUBLIC_API_CDN_BASE_URL}/api/v7/tour-groups/17798/inventories/?use-seatmap-prices=true&language=en&variantId=34007`,
			status: 200,
			response: comboInventoriesApiMock,
		});
		mockAPICall({
			method: 'get',
			url: `${getApiCDNBaseUrlV2({
				state: store.getState(),
			})}/api/v6/tour-groups/17798?fetch-collection-svg=false&fetch-all-listing-prices=1&&language=en&use-seatmap-prices=false&include-unavailable=true`,
			status: 200,
			response: comboProductApiMock,
		});
		mockAPICall({
			method: 'get',
			url: `${getApiCDNBaseUrlV2({
				state: store.getState(),
			})}/api/v7/tour-groups/variants?&language=en&&populate-tours=true&tour-group-ids=17798`,
			status: 200,
			response: comboVariantsApiMock,
		});
		mockAPICall({
			method: 'get',
			url: `${process.env.NEXT_PUBLIC_API_CDN_BASE_URL}/api/v1/feature-flags/17798`,
			status: 200,
			response: {
				crossSellEnabled: false,
				addOnEnabled: false,
			},
		});

		mockAPICall({
			method: 'get',
			url: `${getApiCDNBaseUrlV2({
				state: store.getState(),
			})}/api/v2/pax-types?language=en`,
			status: 200,
			response: paxTypesEnglishMock,
		});

		const props = await BookingFlow.getInitialProps({
			req: {
				headers: {},
			},
			res: {},
			store,
			query: { variantId: '34007', id: '17798', slug: ['select'] },
			asPath: '/book/17798/select/?variantId=34007',
			pathname: '/book/[id]/[...slug]',
		});

		expect(store.getState().productStore).toEqual(
			comboReduxInitialState.productStore,
		);
		expect(store.getState().bookings).toEqual(
			comboReduxInitialState.bookings,
		);

		expect(props).toEqual({
			calculatedLocationFromQuery: {
				calculatedHref: '/book/[id]/select',
				calculatedPagesRoute: '/book/[id]/select?variantId=34007',
				calculatedRoute: '/book/17798/select?variantId=34007',
			},
			comboStep: 1,
			comboSubstep: 'DATE_TIME',
			errorMessageToShow: null,
			helmetFunctions: {
				canonicalUrl:
					'https://www.test-headout.com/vatican-tickets/combo-st-peters-basilicavatican-museums-sistine-chapel-e-17798/',
				currentUrl: 'undefined://undefinedundefined',
				isNoIndex: true,
				metaDescription:
					"Save money and explore more with Vatican Museums & Sistine Chapel combo tour with St. Peter's Basilica dome access. Book now!",
				title: "Book Vatican Museums & St. Peter's Basilica Dome Tickets",
			},
			isCombo: true,
			isServer: true,
			location: {
				asPath: '/book/17798/select/?variantId=34007',
				href: '/book/17798/select/',
				pathname: '/book/[id]/[...slug]',
				query: {
					id: '17798',
					slug: ['select'],
					variantId: '34007',
				},
				search: '?variantId=34007',
			},
			showCartPage: false,
			showSelectPageExperiment: false,
		});
		const checkoutProps = await BookingFlow.getInitialProps({
			req: {
				headers: {},
			},
			res: {},
			store,
			query: {
				'date.19468': '2024-04-05',
				'pax.adult.19468': '2',
				'pax.child.19468': '0',
				'pax.infant.19468': '0',
				variantId: '34007',
				'date.17000': '2024-04-02',
				'time.17000': '10:30:00',
				'pax.adult.17000': '1',
				'pax.child.17000': '0',
				'pax.infant.17000': '0',
				'time.19468': '07:30:00',
				id: '17798',
				slug: ['checkout'],
			},
			asPath: '/book/17798/checkout/?date.19468=2024-04-05&pax.adult.19468=2&pax.child.19468=0&pax.infant.19468=0&variantId=34007&date.17000=2024-04-02&time.17000=10%3A30%3A00&pax.adult.17000=1&pax.child.17000=0&pax.infant.17000=0&time.19468=07%3A30%3A00',
			pathname: '/book/[id]/[...slug]',
		});
		expect(checkoutProps).toEqual({
			calculatedLocationFromQuery: {
				calculatedHref: '/book/[id]/checkout',
				calculatedPagesRoute:
					'/book/[id]/checkout?variantId=34007&date.17000=2024-04-02&time.17000=10:30:00&pax.adult.17000=1&pax.child.17000=0&pax.infant.17000=0&date.19468=2024-04-05&time.19468=07:30:00&pax.adult.19468=2&pax.child.19468=0&pax.infant.19468=0',
				calculatedRoute:
					'/book/17798/checkout?variantId=34007&date.17000=2024-04-02&time.17000=10:30:00&pax.adult.17000=1&pax.child.17000=0&pax.infant.17000=0&date.19468=2024-04-05&time.19468=07:30:00&pax.adult.19468=2&pax.child.19468=0&pax.infant.19468=0',
			},
			comboStep: 2,
			comboSubstep: 'DATE_TIME',
			errorMessageToShow: null,
			helmetFunctions: {
				canonicalUrl:
					'https://www.test-headout.com/vatican-tickets/combo-st-peters-basilicavatican-museums-sistine-chapel-e-17798/',
				currentUrl: 'undefined://undefinedundefined',
				isNoIndex: true,
				metaDescription:
					"Save money and explore more with Vatican Museums & Sistine Chapel combo tour with St. Peter's Basilica dome access. Book now!",
				title: "Book Vatican Museums & St. Peter's Basilica Dome Tickets",
			},
			isCombo: true,
			isServer: true,
			location: {
				asPath: '/book/17798/checkout/?date.19468=2024-04-05&pax.adult.19468=2&pax.child.19468=0&pax.infant.19468=0&variantId=34007&date.17000=2024-04-02&time.17000=10%3A30%3A00&pax.adult.17000=1&pax.child.17000=0&pax.infant.17000=0&time.19468=07%3A30%3A00',
				href: '/book/17798/checkout/',
				pathname: '/book/[id]/[...slug]',
				query: {
					'date.17000': '2024-04-02',
					'date.19468': '2024-04-05',
					id: '17798',
					'pax.adult.17000': '1',
					'pax.adult.19468': '2',
					'pax.child.17000': '0',
					'pax.child.19468': '0',
					'pax.infant.17000': '0',
					'pax.infant.19468': '0',
					slug: ['checkout'],
					'time.17000': '10:30:00',
					'time.19468': '07:30:00',
					variantId: '34007',
				},
				search: '?date.19468=2024-04-05&pax.adult.19468=2&pax.child.19468=0&pax.infant.19468=0&variantId=34007&date.17000=2024-04-02&time.17000=10%3A30%3A00&pax.adult.17000=1&pax.child.17000=0&pax.infant.17000=0&time.19468=07%3A30%3A00',
			},
			showCartPage: false,
			showSelectPageExperiment: false,
		});

		// TODO: Debug and fix
		// expect(store.getState().bookings).toEqual(
		// 	comboCheckoutReduxInitialState.bookings,
		// );
	}, 30000);
});
