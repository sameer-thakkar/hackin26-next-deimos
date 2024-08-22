import { categoriesStore } from './redux/categoriesStore';
import { cityStore } from './redux/cityStore';
import { collectionsStore } from './redux/collectionStore';
import { deviceStoreDesktop } from './redux/deviceStore';
import { domainConfigStore } from './redux/domainConfigStore';
import { pageStore } from './redux/pageStore';
import { productListStore } from './redux/productListStore';
import { productStore } from './redux/productStore';
import { anonymousUserStore } from './redux/userStore';

export const initialStateHomePage = {
	city: cityStore,
	user: anonymousUserStore,
	deviceStore: deviceStoreDesktop,
	productList: productListStore,
	page: pageStore,
	productStore: productStore,
	collectionsStore: collectionsStore,
	categoriesStore: categoriesStore,
	domainConfig: domainConfigStore,
};

export const recentlyViewedEntities = [
	{
		cityCode: 'NAPLES',
		searchType: 'city',
		entityType: 'city',
		displayName: 'Naples',
		cityDisplayName: 'Naples',
		countryDisplayName: 'Italy',
		cityPagePath: '/things-to-do-city-naples/',
		lastVisited: 1722329801748,
	},
	{
		cityCode: 'ROME',
		searchType: 'city',
		entityType: 'city',
		displayName: 'Rome',
		cityDisplayName: 'Rome',
		countryDisplayName: 'Italy',
		cityPagePath: '/things-to-do-city-rome/',
		lastVisited: 1722321656401,
	},
	{
		id: 28984,
		pageAsPath:
			'/royal-palace-of-madrid-tickets/royal-palace-of-madrid-skip-the-line-tickets-torres-bermejas-flamenco-show-tickets-e-28984/',
		displayName:
			'Combo: Royal Palace of Madrid Skip-the-Line Tickets + Torres Bermejas Flamenco Show Tickets',
		cityCode: 'MADRID',
		searchType: 'product',
		entityType: 'product',
		imageUrl:
			'https://cdn-imgix.headout.com/media/images/269ad1b788f7d342f0ad3afcde88bc2b-28984combo.jpg',
		cityDisplayName: 'Madrid',
		countryDisplayName: 'Spain',
		cityPagePath: '/things-to-do-city-madrid/',
		lastVisited: 1722321262728,
	},
	{
		id: 6732,
		pageAsPath:
			'/vatican-tickets/priority-tickets-to-vatican-museums-sistine-chapel-e-6732/',
		displayName: 'Vatican Museums & Sistine Chapel Tickets',
		cityCode: 'ROME',
		searchType: 'product',
		entityType: 'product',
		imageUrl:
			'https://cdn-imgix.headout.com/media/images/25eae30a3a4d3f7bc44571fe7b6bca47-6732-rome-vatican-museums---sistine-chapel-tickets-20.jpg',
		cityDisplayName: 'Rome',
		countryDisplayName: 'Italy',
		cityPagePath: '/things-to-do-city-rome/',
		lastVisited: 1722264994503,
	},
	{
		id: 17700,
		pageAsPath:
			'/kaikoura-whale-watching-tours/30-minute-classic-whale-watch-flight-from-kaikoura-e-17700/',
		displayName: 'Classic Whale-Watching Helicopter Tour from Kaikoura',
		cityCode: 'KAIKOURA',
		searchType: 'product',
		entityType: 'product',
		imageUrl:
			'https://cdn-imgix.headout.com/tour/33822/TOUR-IMAGE/e29cb4d2-d8df-48fa-8f39-ed091843bb74-17700-queenstown-30-minute-classic-whale-watch-flight-from-kaikoura-01.jpeg',
		cityDisplayName: 'Kaikoura',
		countryDisplayName: 'New Zealand',
		cityPagePath: '/things-to-do-city-kaikoura/',
		lastVisited: 1722264963061,
	},
	{
		id: 16683,
		pageAsPath:
			'/sightseeing-cruises/santorini-gems-cruise-tickets-e-16683/',
		displayName:
			'Luxury Daytime or Sunset Santorini Catamaran Cruise with Meal & Open Bar',
		cityCode: 'SANTORINI',
		searchType: 'product',
		entityType: 'product',
		imageUrl:
			'https://cdn-imgix.headout.com/media/images/78af84ad0c2a7240f96a2b6bff31e825-16683-santorini-luxury-daytime-or-sunset-santorini-catamaran-cruise-with-meal---open-bar-03.jpg',
		cityDisplayName: 'Santorini',
		countryDisplayName: 'Greece',
		cityPagePath: '/things-to-do-city-santorini/',
		lastVisited: 1722264950076,
	},
	{
		id: 5467,
		pageAsPath: '/rome-to-tuscany-tours-c-5467/',
		displayName: 'Rome To Tuscany Tours',
		cityCode: 'ROME',
		searchType: 'collections',
		entityType: 'collections',
		imageUrl:
			'https://cdn-imgix.headout.com/media/images/1dd6e79738415bee159582bb9436c095-5467-rome-rome-to-tuscany-tours-01.jpg',
		cityDisplayName: 'Rome',
		countryDisplayName: 'Italy',
		cityPagePath: '/things-to-do-city-rome/',
		lastVisited: 1722253754799,
	},
	{
		cityCode: 'TIVOLI',
		searchType: 'city',
		entityType: 'city',
		displayName: 'Tivoli',
		cityDisplayName: 'Tivoli',
		countryDisplayName: 'Italy',
		cityPagePath: '/things-to-do-city-tivoli/',
		lastVisited: 1722253739905,
	},
	{
		id: 27320,
		pageAsPath:
			'/day-trips/full-day-tour-of-naples-and-pompeii-with-optional-guide-e-27320/',
		displayName: 'Full-Day Tour of Naples and Pompeii with Optional Guide',
		cityCode: 'ROME',
		searchType: 'product',
		entityType: 'product',
		imageUrl:
			'https://cdn-imgix.headout.com/media/images/e7cc6fdf1e4af333475a0f4c83647115-27320-rome-naples-and-pompeii-smart-day-tour-from-rome-01.jpg',
		cityDisplayName: 'Rome',
		countryDisplayName: 'Italy',
		cityPagePath: '/things-to-do-city-rome/',
		lastVisited: 1722253726037,
	},
	{
		id: 25938,
		pageAsPath:
			'/phi-phi-islands-tickets/from-phuket-phi-phi-maya-pileh-monkey-beach-and-khai-island-speedboat-tour-e-25938/',
		displayName:
			'By Speedboat: PhiPhi, Khai Island, Pi Leh Lagoon & Viking Cave Tour with Park Fees',
		cityCode: 'PHUKET',
		searchType: 'product',
		entityType: 'product',
		imageUrl:
			'https://cdn-imgix.headout.com/media/images/43bf66e71785486b78297c978b580483-25938-phuket-phi-phi--maya--pileh--monkey-beach--and-khai-island-from-phuket-by-speedboat-01.jpg',
		cityDisplayName: 'Phuket',
		countryDisplayName: 'Thailand',
		cityPagePath: '/things-to-do-city-phuket/',
		lastVisited: 1722251997601,
	},
	{
		id: 2903,
		pageAsPath:
			'/it/biglietti-moulin-rouge/spettacolo-del-moulin-rouge-con-cena-e-2903/',
		displayName:
			'Spettacolo al Moulin Rouge con cena e trasferimento di ritorno opzionale',
		cityCode: 'PARIS',
		searchType: 'product',
		entityType: 'product',
		imageUrl:
			'https://cdn-imgix.headout.com/media/images/3f124c35166edef536df56346068c838-6114-MoulinRougeShowwithChampagne-001232.jpg',
		cityDisplayName: 'Parigi',
		countryDisplayName: 'Francia',
		cityPagePath: '/it/cose-da-fare-a-city-paris/',
		lastVisited: 1722250708690,
	},
	{
		cityCode: 'PARIS',
		searchType: 'city',
		entityType: 'city',
		displayName: 'Parigi',
		cityDisplayName: 'Parigi',
		countryDisplayName: 'Francia',
		cityPagePath: '/it/cose-da-fare-a-city-paris/',
		lastVisited: 1722250701240,
	},
	{
		id: 17854,
		pageAsPath:
			'/montserrat-monastery/tickets-to-montserrat-monastery-experience-with-audio-guide-e-17854/',
		displayName: 'Montserrat Experience Tickets with Audio Guide',
		cityCode: 'BARCELONA',
		searchType: 'product',
		entityType: 'product',
		imageUrl:
			'https://cdn-imgix.headout.com/media/images/e1421939dc1737f7b299d44ede22ceb0-17854-Barcelona-TicketstoMontserratMonasteryExperiencewithAudioGuide-11.jpg',
		cityDisplayName: 'Barcelona',
		countryDisplayName: 'Spain',
		cityPagePath: '/things-to-do-city-barcelona/',
		lastVisited: 1722240579206,
	},
	{
		id: 3176,
		pageAsPath: '/montserrat-monastery-c-3176/',
		displayName: 'Montserrat Monastery',
		cityCode: 'BARCELONA',
		searchType: 'collections',
		entityType: 'collections',
		imageUrl:
			'https://cdn-imgix.headout.com/media/images/9af1b20a9f95f512a522d28f7f7a8854-3176-barcelona-008-barcelona--barcelona-to-montserrat-tours-01.jpg',
		cityDisplayName: 'Barcelona',
		countryDisplayName: 'Spain',
		cityPagePath: '/things-to-do-city-barcelona/',
		lastVisited: 1722238407055,
	},
	{
		id: 13402,
		pageAsPath:
			'/it/spettacoli-teatrali-london-theater/biglietti-back-to-the-future-e-13402/',
		displayName: 'Back to the Future ',
		cityCode: 'LONDON',
		searchType: 'product',
		entityType: 'product',
		imageUrl:
			'https://cdn-imgix.headout.com/media/images/d26393f7dfb72eeff192c428bab5e9ff-13402-london-back-to-the-future-01.jpg',
		cityDisplayName: 'Londra',
		countryDisplayName: 'Regno Unito',
		cityPagePath: '/it/cose-da-fare-a-city-london/',
		lastVisited: 1722236070853,
	},
	{
		id: 521,
		pageAsPath: '/singapore-zoo-tickets-c-521/',
		displayName: 'Singapore Zoo',
		cityCode: 'SINGAPORE',
		searchType: 'collections',
		entityType: 'collections',
		imageUrl:
			'https://cdn-imgix.headout.com/media/images/9fa0a3630fbba5a2b51dc45e971ab79d-521-singapore-singapore-zoo-01.jpg',
		cityDisplayName: 'Singapore',
		countryDisplayName: 'Singapore',
		cityPagePath: '/things-to-do-city-singapore/',
		lastVisited: 1722231089206,
	},
	{
		cityCode: 'DUBAI',
		searchType: 'city',
		entityType: 'city',
		displayName: 'Dubai',
		cityDisplayName: 'Dubai',
		countryDisplayName: 'United Arab Emirates',
		cityPagePath: '/things-to-do-city-dubai/',
		lastVisited: 1722230637769,
	},
	{
		id: 17447,
		pageAsPath:
			'/singapore-zoo-tickets/playtime-at-toybox-singapore-zoo-river-wonders-tickets-singapore-residents-e-17447/',
		displayName: '2-Park Hopper: Singapore Zoo + River Wonders Tickets',
		cityCode: 'SINGAPORE',
		searchType: 'product',
		entityType: 'product',
		imageUrl:
			'https://cdn-imgix.headout.com/media/images/57be90a1b6511929c431e01cc9916e92-17447.jpg',
		cityDisplayName: 'Singapore',
		countryDisplayName: 'Singapore',
		cityPagePath: '/things-to-do-city-singapore/',
		lastVisited: 1722230633182,
	},
	{
		id: 1866,
		pageAsPath:
			'/burj-khalifa-tickets/burj-khalifa-at-the-top-tickets-level-124-125-e-1866/',
		displayName: 'Burj Khalifa At the Top Tickets: Level 124 & 125',
		cityCode: 'DUBAI',
		searchType: 'product',
		entityType: 'product',
		imageUrl:
			'https://cdn-imgix.headout.com/media/images/2df34b546a170836b2b8f8d83d33fbd9-1864-Dubai-TicketstoBurjKhalifaAtTheTopLevel148-124-125-06.jpeg',
		cityDisplayName: 'Dubai',
		countryDisplayName: 'United Arab Emirates',
		cityPagePath: '/things-to-do-city-dubai/',
		lastVisited: 1722230208918,
	},
	{
		id: 6028,
		pageAsPath:
			'/burj-khalifa-tickets/rooftop-brunch-at-the-burj-club-e-6028/',
		displayName:
			'Tickets to Burj Khalifa At the Top: Level 124 & 125 with Meal at Rooftop at The Burj Club',
		cityCode: 'DUBAI',
		searchType: 'product',
		entityType: 'product',
		imageUrl:
			'https://cdn-imgix.headout.com/tour/10999/TOUR-IMAGE/650551bf-594b-407d-ba69-e8dc73801fe3-6028-dubai-rooftop-brunch-at-the-burj-club-01.jpg',
		cityDisplayName: 'Dubai',
		countryDisplayName: 'United Arab Emirates',
		cityPagePath: '/things-to-do-city-dubai/',
		lastVisited: 1722002927281,
	},
	{
		cityCode: 'NEW_YORK',
		searchType: 'city',
		entityType: 'city',
		displayName: 'New York',
		cityDisplayName: 'New York',
		countryDisplayName: 'Verenigde Staten',
		cityPagePath: '/nl/things-to-do-city-new-york/',
		lastVisited: 1722002502307,
	},
	{
		cityCode: 'LONDON',
		searchType: 'city',
		entityType: 'city',
		displayName: 'Londen',
		cityDisplayName: 'Londen',
		countryDisplayName: 'Verenigd Koninkrijk',
		cityPagePath: '/nl/things-to-do-city-london/',
		lastVisited: 1722002390789,
	},
	{
		id: 3241,
		pageAsPath:
			'/vatican-tickets/rome-in-a-day-guided-tour-vatican-museums-colosseum-with-sistine-chapel-e-3241/',
		displayName: 'Rome in a Day: Vatican Museums & Colosseum Guided Tour',
		cityCode: 'ROME',
		searchType: 'product',
		entityType: 'product',
		imageUrl:
			'https://cdn-imgix.headout.com/media/images/36bac8250580150a3acede69426f1bfe-AdobeStock-364749744-Editorial-Use-Only.jpeg',
		cityDisplayName: 'Rome',
		countryDisplayName: 'Italy',
		cityPagePath: '/things-to-do-city-rome/',
		lastVisited: 1722002108851,
	},
	{
		id: 220,
		pageAsPath: '/colosseum-tickets-c-220/',
		displayName: 'Colosseum',
		cityCode: 'ROME',
		searchType: 'collections',
		entityType: 'collections',
		imageUrl:
			'https://cdn-imgix.headout.com/media/images/4fccdb5e248800aeb0505d5657106efb-Colosseum%20111.jpg',
		cityDisplayName: 'Rome',
		countryDisplayName: 'Italy',
		cityPagePath: '/things-to-do-city-rome/',
		lastVisited: 1721818793006,
	},
	{
		id: 279,
		pageAsPath: '/london-eye-tickets-c-279/',
		displayName: 'London Eye',
		cityCode: 'LONDON',
		searchType: 'collections',
		entityType: 'collections',
		imageUrl:
			'https://cdn-imgix.headout.com/media/images/a4b93ddaa87c2222fee610913b6b1075-Londoneye.jpg',
		cityDisplayName: 'London',
		countryDisplayName: 'United Kingdom',
		cityPagePath: '/things-to-do-city-london/',
		lastVisited: 1721818555652,
	},
	{
		id: 27940,
		pageAsPath:
			'/mont-st-michel-tickets-and-tours/mont-saint-michel-abbey-immersive-night-show-tickets-e-27940/',
		displayName: 'Mont-Saint-Michel Abbey Immersive Night Show Tickets',
		cityCode: 'MONT_SAINT_MICHEL',
		searchType: 'product',
		entityType: 'product',
		imageUrl:
			'https://cdn-imgix.headout.com/media/images/c51d352ff6fbf3476c144d2f2cbbf2ac-AdobeStock-94843956.jpeg',
		cityDisplayName: 'Mont Saint Michel',
		countryDisplayName: 'France',
		cityPagePath: '/things-to-do-city-mont-saint-michel/',
		lastVisited: 1721818523236,
	},
	{
		id: 3022,
		pageAsPath:
			'/burj-khalifa-tickets/burj-khalifa-a-the-top-ticket-level-124-and-125-e-3022/',
		displayName:
			'Tickets to Burj Khalifa At the Top: Level 124 & 125 with Exclusive Offers',
		cityCode: 'DUBAI',
		searchType: 'product',
		entityType: 'product',
		imageUrl:
			'https://cdn-imgix.headout.com/tour/4699/TOUR-IMAGE/09d6461c-6ee9-472d-8472-caf1d99eae52-ba4d35ac-9e31-4a4f-936a-a166abf87777-1866-dubai-burj-khalifa-at-the-top--level-124---125--03.jpeg',
		cityDisplayName: 'Dubai',
		countryDisplayName: 'United Arab Emirates',
		cityPagePath: '/things-to-do-city-dubai/',
		lastVisited: 1721648152017,
	},
	{
		id: 3700,
		pageAsPath: '/museum-of-the-future-tickets-c-3700/',
		displayName: 'Museum of the Future Tickets',
		cityCode: 'DUBAI',
		searchType: 'collections',
		entityType: 'collections',
		imageUrl:
			'https://cdn-imgix.headout.com/media/images/97c49c0bee11720a52f3e6691bab7902-Experience%20Images%20copy.jpg',
		lastVisited: 1720697062066,
	},
	{
		id: 3336,
		pageAsPath:
			'/london-eye-tickets/standard-experience-tickets-to-the-london-eye-e-3336/',
		displayName: 'London Eye Admission Tickets',
		cityCode: 'LONDON',
		searchType: 'product',
		entityType: 'product',
		imageUrl:
			'https://cdn-imgix.headout.com/media/images/0b9fb97c487b551be1f0aa393d8feb9a-3336-StandardTicketstotheLondonEye---006.jpg',
		lastVisited: 1720695776380,
	},
];
