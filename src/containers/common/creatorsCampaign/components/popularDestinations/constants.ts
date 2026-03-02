import type { TDestinationCardProps } from './DestinationCard/types';

export const THINGS_TO_DO_PREFIX = 'Things to do in ';

type TDestination = Omit<TDestinationCardProps, 'renderImageInServer'>;

export const POPULAR_DESTINATIONS: TDestination[] = [
	{
		title: 'Things to do in Dubai',
		subtitle: 'United Arab Emirates',
		imageURL:
			'//cdn-imgix.headout.com/media/images/7ceacca12e93245d25c59e5743b6c5d9-dubai-city-01.jpg',
		href: '/things-to-do-city-dubai/',
	},
	{
		title: 'Things to do in Singapore',
		subtitle: 'Singapore',
		imageURL:
			'//cdn-imgix.headout.com/media/images/4e36c59eb78d7e6a11486bc94c5fea17-singapore-city-01.jpg',
		href: '/things-to-do-city-singapore/',
	},
	{
		title: 'Things to do in Kuala Lumpur',
		subtitle: 'Malaysia',
		imageURL:
			'//cdn-imgix.headout.com/media/images/0b2051f1e191be6ae004645abe0be9e2-kuala-lumpur-city-01.jpg',
		href: '/things-to-do-city-kuala-lumpur/',
	},
	{
		title: 'Things to do in Bangkok',
		subtitle: 'Thailand',
		imageURL:
			'//cdn-imgix.headout.com/media/images/b30b2af9a9788892a6b20b570464dbec-bangkok-city-01.jpg',
		href: '/things-to-do-city-bangkok/',
	},
	{
		title: 'Things to do in London',
		subtitle: 'United Kingdom',
		imageURL:
			'//cdn-imgix.headout.com/media/images/216f669b473d05d53f723407d894d886-london-city-01.jpg',
		href: '/things-to-do-city-london/',
	},
	{
		title: 'Things to do in Paris',
		subtitle: 'France',
		imageURL:
			'//cdn-imgix.headout.com/media/images/f7b072bc94b9463b8569722257845789-Paris-city-01.jpg',
		href: '/things-to-do-city-paris/',
	},
	{
		title: 'Things to do in Rome',
		subtitle: 'Italy',
		imageURL:
			'//cdn-imgix.headout.com/media/images/ab5da216cafc19ededc74c982286819d-rome-city-01.jpg',
		href: '/things-to-do-city-rome/',
	},
	{
		title: 'Things to do in Barcelona',
		subtitle: 'Spain',
		imageURL:
			'//cdn-imgix.headout.com/media/images/db554dd0adf4544af1d08e5577142e14-barcelona-city-01.jpg',
		href: '/things-to-do-city-barcelona/',
	},
	{
		title: 'Things to do in Tokyo',
		subtitle: 'Japan',
		imageURL:
			'//cdn-imgix.headout.com/media/images/5b84b12541ff2fc1a0d9f41ef130a119-tokyo-city-01.jpg',
		href: '/things-to-do-city-tokyo/',
	},
	{
		title: 'Things to do in New York',
		subtitle: 'United States',
		imageURL:
			'//cdn-imgix.headout.com/media/images/ee075882083344be170ed38c8c76b4a1-new-york-city-01.jpeg',
		href: '/things-to-do-city-new-york/',
	},
	{
		title: 'Things to do in Istanbul',
		subtitle: 'Turkey',
		imageURL:
			'//cdn-imgix.headout.com/media/images/20c6dd8310a72db0b0db098cd4d7f9f3-istanbul-city-01.jpeg',
		href: '/things-to-do-city-istanbul/',
	},
	{
		title: 'Things to do in Amsterdam',
		subtitle: 'Netherlands',
		imageURL:
			'//cdn-imgix.headout.com/media/images/1076a4b0895cbc04f6a6821fe868f732-amsterdam-city-01.jpeg',
		href: '/things-to-do-city-amsterdam/',
	},
	{
		title: 'Things to do in Athens',
		subtitle: 'Greece',
		imageURL:
			'//cdn-imgix.headout.com/media/images/84cd6b9aebe499fbab6e5c98a2447094-Athens.jpg',
		href: '/things-to-do-city-athens/',
	},
	{
		title: 'Things to do in Bali',
		subtitle: 'Indonesia',
		imageURL:
			'//cdn-imgix.headout.com/media/images/a772f7cf475e1acfea730f58f8630341-bali-city-01.jpg',
		href: '/things-to-do-city-bali/',
	},
	{
		title: 'Things to do in Sydney',
		subtitle: 'Australia',
		imageURL:
			'//cdn-imgix.headout.com/media/images/a272e92827234e4e656764fce70c9b3b-sydney-city-01.jpg',
		href: '/things-to-do-city-sydney/',
	},
	{
		title: 'Things to do in Vienna',
		subtitle: 'Austria',
		imageURL:
			'//cdn-imgix.headout.com/media/images/af4b1392ce2d1bd57a16b68483e8f4d4-VIENNA-city-01.jpg',
		href: '/things-to-do-city-vienna/',
	},
	{
		title: 'Things to do in Lisbon',
		subtitle: 'Portugal',
		imageURL:
			'//cdn-imgix.headout.com/media/images/f359eff1cb4d49d718f930f2e11d39cf-lisbon-city-01.jpg',
		href: '/things-to-do-city-lisbon/',
	},
	{
		title: 'Things to do in Hong Kong',
		subtitle: 'Hong Kong',
		imageURL:
			'//cdn-imgix.headout.com/media/images/7d3f7dfcae9db9c39a8d5d521381d346-hong-kong--city-01.jpg',
		href: '/things-to-do-city-hong-kong/',
	},
	{
		title: 'Things to do in Budapest',
		subtitle: 'Hungary',
		imageURL:
			'//cdn-imgix.headout.com/media/images/b01b186094f396d3e0d5d907413a76fe-Budapest.jpg',
		href: '/things-to-do-city-budapest/',
	},
	{
		title: 'Things to do in Zurich',
		subtitle: 'Switzerland',
		imageURL:
			'//cdn-imgix.headout.com/media/images/ef60aa0bf3273609f24314d035ed2e7d-zurich-city-01.jpg',
		href: '/things-to-do-city-zurich/',
	},
	{
		title: 'Things to do in Ho Chi Minh City',
		subtitle: 'Vietnam',
		imageURL:
			'//cdn-imgix.headout.com/media/images/3c496c961f6c8b9b0343ca8f31e22597-ho-chi-minh-city-01.jpg',
		href: '/things-to-do-city-ho-chi-minh-city/',
	},
	{
		title: 'Things to do in Prague',
		subtitle: 'Czech Republic',
		imageURL:
			'//cdn-imgix.headout.com/media/images/e4f99720d403156dcd0f89ae2e810d6e-Prague.jpg',
		href: '/things-to-do-city-prague/',
	},
	{
		title: 'Things to do in Berlin',
		subtitle: 'Germany',
		imageURL:
			'//cdn-imgix.headout.com/media/images/6fd24b690b6145dab94021cfe75d0a5e-berlin.jpg',
		href: '/things-to-do-city-berlin/',
	},
	{
		title: 'Things to do in Auckland',
		subtitle: 'New Zealand',
		imageURL:
			'//cdn-imgix.headout.com/media/images/826d484923488acefb4ac5a8c3e075ad-auckland-city-01.jpg',
		href: '/things-to-do-city-auckland/',
	},
	{
		title: 'Things to do in Seoul',
		subtitle: 'South Korea',
		imageURL:
			'//cdn-imgix.headout.com/media/images/c57e3a6e066547d48b9363ef858aa4c9-seoul-city-01.jpg',
		href: '/things-to-do-city-seoul/',
	},
	{
		title: 'Things to do in Krakow',
		subtitle: 'Poland',
		imageURL:
			'//cdn-imgix.headout.com/media/images/d495c0568276b7104559590fdfc5a556-krakow-city-01.jpeg',
		href: '/things-to-do-city-krakow/',
	},
	{
		title: 'Things to do in Dubrovnik',
		subtitle: 'Croatia',
		imageURL:
			'//cdn-imgix.headout.com/media/images/80999478c17921fb83adb69a736bf90d-Dubrovnik-city-01.jpeg',
		href: '/things-to-do-city-dubrovnik/',
	},
	{
		title: 'Things to do in Cairo',
		subtitle: 'Egypt',
		imageURL:
			'//cdn-imgix.headout.com/media/images/7ff894f06d08785e312ddf2c39d916fd-cairo-city-01.jpg',
		href: '/things-to-do-city-cairo/',
	},
	{
		title: 'Things to do in Reykjavik',
		subtitle: 'Iceland',
		imageURL:
			'//cdn-imgix.headout.com/media/images/4b0320dfb8073131bb2d30079d47cf7b-Reykjavik-city-01.jpeg',
		href: '/things-to-do-city-reykjavik/',
	},
	{
		title: 'Things to do in Copenhagen',
		subtitle: 'Denmark',
		imageURL:
			'//cdn-imgix.headout.com/media/images/b20952de2dba34c024d73abc14554817-copenhagen-city-01.jpg',
		href: '/things-to-do-city-copenhagen/',
	},
	{
		title: 'Things to do in Oslo',
		subtitle: 'Norway',
		imageURL:
			'//cdn-imgix.headout.com/media/images/8a6818ca56668c24b31a4414078f85ed-oslo-city-01.jpg',
		href: '/things-to-do-city-oslo/',
	},
	{
		title: 'Things to do in Toronto',
		subtitle: 'Canada',
		imageURL:
			'//cdn-imgix.headout.com/media/images/7cf765a143066a4f1f9163c73ea0e862-Niagarafalls02.jpg',
		href: '/things-to-do-city-toronto/',
	},
	{
		title: 'Things to do in Dublin',
		subtitle: 'Ireland',
		imageURL:
			'//cdn-imgix.headout.com/media/images/a571fa7f27b726d77e2ccbc8918384e8-dublin-city-01.jpg',
		href: '/things-to-do-city-dublin/',
	},
	{
		title: 'Things to do in Helsinki',
		subtitle: 'Finland',
		imageURL:
			'//cdn-imgix.headout.com/media/images/b235297e4695ea1b15a3365fa1e31f01-helsinki-city-01.jpg',
		href: '/things-to-do-city-helsinki/',
	},
	{
		title: 'Things to do in Sao Paulo',
		subtitle: 'Brazil',
		imageURL:
			'//cdn-imgix.headout.com/media/images/898abecaf73b1573d3d1e3d46e79c20f-sao-paulo-city-01.jpg',
		href: '/things-to-do-city-sao-paulo/',
	},
	{
		title: 'Things to do in Brussels',
		subtitle: 'Belgium',
		imageURL:
			'//cdn-imgix.headout.com/media/images/9f6498fccc7121b461873a794f75e311-brussels-city-01.jpg',
		href: '/things-to-do-city-brussels/',
	},
	{
		title: 'Things to do in Macau',
		subtitle: 'Macao',
		imageURL:
			'//cdn-imgix.headout.com/cities/macau/images/mobile/morning.jpg',
		href: '/things-to-do-city-macau/',
	},
	{
		title: 'Things to do in Bucharest',
		subtitle: 'Romania',
		imageURL:
			'//cdn-imgix.headout.com/media/images/34f18ca62f133df92c9df049258f7575-Bucharest.jpg',
		href: '/things-to-do-city-bucharest/',
	},
	{
		title: 'Things to do in Doha',
		subtitle: 'Qatar',
		imageURL:
			'//cdn-imgix.headout.com/media/images/b824435f5b1633399fa5c06c4b3a0de4-doha-city-01.jpg',
		href: '/things-to-do-city-doha/',
	},
	{
		title: 'Things to do in Stockholm',
		subtitle: 'Sweden',
		imageURL:
			'//cdn-imgix.headout.com/media/images/64745b53bbd1a9e66c0fa4847f43ad1c-stockholm-city-01.png',
		href: '/things-to-do-city-stockholm/',
	},
	{
		title: 'Things to do in Beijing',
		subtitle: 'China',
		imageURL:
			'//cdn-imgix.headout.com/cities/beijing/images/mobile/morning.jpg',
		href: '/things-to-do-city-beijing/',
	},
	{
		title: 'Things to do in Cancun',
		subtitle: 'Mexico',
		imageURL:
			'//cdn-imgix.headout.com/media/images/bbf2fcea2ee9d2f0152ce0f7821d47a6-chichen%20itza.jpg',
		href: '/things-to-do-city-cancun/',
	},
	{
		title: 'Things to do in Marrakesh',
		subtitle: 'Morocco',
		imageURL:
			'//cdn-imgix.headout.com/media/images/2b5929aac22d9aedb759ac8d20c26af5-marrakesh-city-01.jpg',
		href: '/things-to-do-city-marrakesh/',
	},
	{
		title: 'Things to do in Taipei',
		subtitle: 'Taiwan',
		imageURL:
			'//cdn-imgix.headout.com/media/images/dc6be1e04f77ae0592dece950046a517-taipie-city-01.jpg',
		href: '/things-to-do-city-taipei/',
	},
	{
		title: 'Things to do in Valletta',
		subtitle: 'Malta',
		imageURL:
			'//cdn-imgix.headout.com/media/images/a3cbd45e8c6513f5380346b2343dde95-Valletta-city-01.jpg',
		href: '/things-to-do-city-valletta/',
	},
	{
		title: 'Things to do in Tirana',
		subtitle: 'Albania',
		imageURL:
			'//cdn-imgix.headout.com/media/images/efbe3fa9-8740-4919-a7b8-d0585a76e692-1750750814825-286934.jpg',
		href: '/things-to-do-city-tirana/',
	},
	{
		title: 'Things to do in Ljubljana',
		subtitle: 'Slovenia',
		imageURL:
			'//cdn-imgix.headout.com/media/images/3a3f4148-1c08-45c1-a1f5-584c9b6d8916-1761638438698-322491.jpg',
		href: '/things-to-do-city-ljubljana/',
	},
	{
		title: 'Things to do in Kotor',
		subtitle: 'Montenegro',
		imageURL:
			'//cdn-imgix.headout.com/media/images/96100c003e01a096437d87511a8b7f7f-kotor-city-01.jpg',
		href: '/things-to-do-city-kotor/',
	},
];
