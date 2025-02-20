import {
	ItineraryBag1,
	ItineraryBag3,
	ItineraryBag5,
} from 'Assets/svg/itineraryBags';
import {
	PageTurnGreen,
	PageTurnOrange,
	PageTurnPurple,
} from 'Assets/svg/pageTurn';

export const ITINERARY_BLOGS_DATA: { [k: string]: { [j: number]: string } } = {
	DUBAI: {
		5: 'https://www.headout.com/blog/5-day-dubai-itinerary/',
		3: 'https://www.headout.com/blog/3-day-dubai-itinerary/',
		1: 'https://www.headout.com/blog/1-day-dubai-itinerary/',
	},
	PARIS: {
		5: 'https://www.headout.com/blog/5-day-paris-itinerary/',
		3: 'https://www.headout.com/blog/3-day-paris-itinerary/',
		1: 'https://www.headout.com/blog/paris-in-1-day-itinerary/',
	},
	ROME: {
		5: 'https://www.headout.com/blog/5-day-rome-itinerary/',
		3: 'https://www.headout.com/blog/3-day-rome-itinerary/',
		1: 'https://www.headout.com/blog/rome-in-1-day-itinerary/',
	},
	SINGAPORE: {
		5: 'https://www.headout.com/blog/5-day-singapore-itinerary/',
		3: 'https://www.headout.com/blog/3-day-singapore-itinerary/',
		1: 'https://www.headout.com/blog/1-day-singapore-itinerary/',
	},
};
export const ITINERARY_BLOGS_CARD_STYLES = [
	{
		daysCount: 1,
		solidColor: '#FFA4CF',
		gradientColor: '#FFD53F',
		fontColor: '#660031',
		positions: [
			{
				top: '-42px',
				left: '45px',
			},
			{
				top: '79px',
				left: '-36px',
			},
		],
		dimensions: [
			{
				width: '81px',
				height: '81px',
			},
			{
				width: '78px',
				height: '78px',
			},
		],
		blurLevel: 50,
		BagIcon: ItineraryBag1,
		PageTurnIcon: PageTurnOrange,
	},
	{
		daysCount: 3,
		solidColor: ' #D693FF',
		gradientColor: '#FFA4CF',
		fontColor: '#330066',
		positions: [
			{
				top: '-43px',
				left: '38px',
			},
			{
				top: '62px',
				left: '-36px',
			},
		],
		dimensions: [
			{
				width: '95px',
				height: '95px',
			},
			{
				width: '95px',
				height: '95px',
			},
		],
		blurLevel: 50,
		BagIcon: ItineraryBag3,
		PageTurnIcon: PageTurnPurple,
	},
	{
		daysCount: 5,
		solidColor: '#7EE7E1',
		gradientColor: '#FFD53F',
		fontColor: '#004452',
		positions: [
			{
				top: '-42px',
				left: '-25px',
			},
			{
				top: '79px',
				left: '34px',
			},
		],
		dimensions: [
			{
				width: '81px',
				height: '81px',
			},
			{
				width: '78px',
				height: '78px',
			},
		],
		blurLevel: 50,
		BagIcon: ItineraryBag5,
		PageTurnIcon: PageTurnGreen,
	},
];

export const CE_SUBTEXTS: {
	[k: string]: {
		[k: number]: {
			collectionName: string;
			CC: number;
			subtext: string;
			collectionId: number;
		};
	};
} = {
	PARIS: {
		254: {
			collectionName: 'Disneyland® Paris',
			subtext:
				'Step into a magical realm of thrilling rides, fairy-tale adventures, and unforgettable Disney charm.',
			CC: 143,
			collectionId: 254,
		},
		243: {
			collectionName: 'Eiffel Tower',
			subtext:
				"Enjoy sweeping Paris views from 300m high atop the city's most iconic symbol.",
			CC: 138,
			collectionId: 243,
		},
		252: {
			collectionName: 'Louvre Museum',
			subtext:
				"The world's largest art museum, home to the Mona Lisa and other treasures spanning centuries.",
			CC: 146,
			collectionId: 252,
		},
		269: {
			collectionName: 'Versailles',
			subtext:
				'Walk through gilded halls, the iconic Hall of Mirrors, and gardens that epitomize French royalty.',
			CC: 149,
			collectionId: 269,
		},
		575: {
			collectionName: 'Arc De Triomphe',
			subtext:
				'Admire intricate carvings and take in sweeping views from this iconic arch on the Champs-Élysées.',
			CC: 145,
			collectionId: 575,
		},
		3514: {
			collectionName: 'Opera Garnier Paris',
			subtext:
				'A 19th-century opera house, dazzling chandeliers, a Beaux-Arts ceiling, and a marble staircases.',
			CC: 147,
			collectionId: 3514,
		},
		257: {
			collectionName: 'Moulin Rouge Paris',
			subtext:
				"Experience Paris's nightlife at this iconic cabaret, where dazzling can-can dances captivate all.",
			CC: 257,
			collectionId: 257,
		},
		2646: {
			collectionName: 'Parc Astérix Paris',
			subtext:
				"Dive into Astérix's whimsical world, where rides and shows bring beloved comic adventures to life.",
			CC: 139,
			collectionId: 2646,
		},
		253: {
			collectionName: 'Paris Catacomb',
			subtext:
				"Descend into Paris's eerie underground, home to the remains of over six million people.",
			CC: 133,
			collectionId: 253,
		},
		1305: {
			collectionName: 'Sainte Chapelle',
			subtext:
				'A Gothic chapel renowned for its medieval grandeur and stained glass depicting biblical stories.',
			CC: 142,
			collectionId: 1305,
		},
		4208: {
			collectionName: 'Big Bus Paris Hop-On Hop-Off Ticket',
			subtext:
				'Explore Paris at your pace with Big Bus tours, offering scenic routes and stops at iconic landmarks.',
			CC: 116,
			collectionId: 4208,
		},
	},
	SINGAPORE: {
		521: {
			collectionName: 'Singapore Zoo',
			subtext:
				'Iconic open-concept zoo with immersive habitats & encounters with wildlife from around the world.',
			CC: 122,
			collectionId: 521,
		},
		522: {
			collectionName: 'Night Safari Singapore',
			subtext:
				"World's first nocturnal zoo, offering moonlit safaris and tropical wildlife adventures.",
			CC: 140,
			collectionId: 522,
		},
		524: {
			collectionName: 'River Wonders Singapore',
			subtext:
				"Asia's only river-themed wildlife park, showcasing iconic river ecosystems & their diverse wildlife.",
			CC: 119,
			collectionId: 524,
		},
		525: {
			collectionName: 'Bird Paradise Singapore',
			subtext:
				"Asia's largest bird park with 3,500+ birds thriving in rainforests, wetlands, and vibrant habitats.",
			CC: 132,
			collectionId: 525,
		},
		517: {
			collectionName: 'Universal Studios',
			subtext:
				"Southeast Asia's top Hollywood theme park with thrilling rides & blockbuster-inspired adventures.",
			CC: 150,
			collectionId: 517,
		},
		1173: {
			collectionName: 'Gardens by the Bay',
			subtext:
				'Futuristic gardens with towering Supertrees, a vast glass greenhouse, and stunning floral displays.',
			CC: 139,
			collectionId: 1173,
		},
		1492: {
			collectionName: 'Marina Bay Sands Skypark',
			subtext:
				'A 57-story observation deck with sweeping views, an iconic infinity pool, and world-class dining.',
			CC: 143,
			collectionId: 1492,
		},
		2889: {
			collectionName: 'ArtScience Museum',
			subtext:
				'A lotus-shaped museum blending art, science, and tech with immersive exhibitions and unique displays.',
			CC: 128,
			collectionId: 2889,
		},
		1537: {
			collectionName: 'Singapore Flyer',
			subtext:
				"Asia's largest observation wheel offering panoramic city views from 165 meters above ground.",
			CC: 150,
			collectionId: 1537,
		},
		518: {
			collectionName: 'S.E.A Aquarium',
			subtext:
				'Explore 100,000 marine animals from 1,000+ species in immersive exhibits and up-close encounters.',
			CC: 144,
			collectionId: 518,
		},
	},
	DUBAI: {
		158: {
			collectionName: 'Burj Khalifa',
			subtext:
				"Ascend the world's tallest building for breathtaking views and a marvel of modern engineering.",
			CC: 113,
			collectionId: 158,
		},
		2862: {
			collectionName: 'Dubai Miracle Garden',
			subtext:
				'Stroll through a vibrant floral wonderland with millions of blooms arranged in stunning designs.',
			CC: 109,
			collectionId: 2862,
		},
		2858: {
			collectionName: 'Dubai Safari Park',
			subtext:
				'Experience diverse wildlife in themed habitats, interactive exhibits & thrilling safari adventures.',
			CC: 114,
			collectionId: 2858,
		},
		4122: {
			collectionName: 'Global Village',
			subtext:
				'Explore 90+ pavilions showcasing cultures, cuisines, and crafts from around the globe.',
			CC: 118,
			collectionId: 4122,
		},
		367: {
			collectionName: 'Dubai Aquarium',
			subtext:
				'See sharks, rays, and 140+ marine species at the world’s largest suspended aquarium in Dubai Mall.',
			CC: 119,
			collectionId: 367,
		},
		388: {
			collectionName: 'IMG Worlds of Adventure',
			subtext:
				"Experience thrilling rides and attractions at the world's largest indoor theme park in Dubai.",
			CC: 123,
			collectionId: 388,
		},
		1447: {
			collectionName: 'Dubai Frame',
			subtext:
				"Step into Dubai's iconic frame for panoramic city views and a journey through its past and future.",
			CC: 130,
			collectionId: 1447,
		},
		3700: {
			collectionName: 'Museum of the Future',
			subtext:
				'Explore the future of science, tech, and innovation at this visionary cultural institution.',
			CC: 125,
			collectionId: 3700,
		},
		384: {
			collectionName: 'Aquaventure Waterpark',
			subtext:
				'A premier waterpark with thrilling slides, river rides, and marine experiences at Atlantis The Palm.',
			CC: 132,
			collectionId: 384,
		},
		295: {
			collectionName: 'Ski Dubai',
			subtext:
				"Escape to a snowy oasis with skiing, snowboarding, and penguins in Dubai's indoor ski resort.",
			CC: 107,
			collectionId: 295,
		},
	},
	ROME: {
		220: {
			collectionName: 'Colosseum',
			subtext:
				"Rome's iconic amphitheater, where gladiators battled and 2,000 years of history come alive.",
			CC: 133,
			collectionId: 220,
		},
		189: {
			collectionName: 'Vatican',
			subtext:
				"Discover art, history, and treasures spanning millennia in the Vatican's world-renowned galleries.",
			CC: 122,
			collectionId: 189,
		},
		592: {
			collectionName: "St. Peter's Basilica",
			subtext:
				"The heart of Catholicism, this Renaissance basilica boasts Michelangelo's dome and stunning art.",
			CC: 121,
			collectionId: 592,
		},
		2566: {
			collectionName: "Castel Sant'Angelo",
			subtext:
				'A historic fortress offering panoramic views, rich history, and centuries of art and architecture.',
			CC: 118,
			collectionId: 2566,
		},
		3665: {
			collectionName: 'Rome to Pompeii Tours',
			subtext:
				'Discover Pompeii on tours from Rome, where ash-preserved streets & homes reveal ancient Roman life.',
			CC: 118,
			collectionId: 3665,
		},
		2637: {
			collectionName: 'Pantheon',
			subtext:
				'This ancient temple-turned-church stuns with its massive dome and iconic oculus.',
			CC: 109,
			collectionId: 2637,
		},
		2984: {
			collectionName: 'Sistine Chapel',
			subtext:
				"Admire Michelangelo's breathtaking ceiling and The Last Judgment in this Vatican treasure.",
			CC: 116,
			collectionId: 2984,
		},
		1171: {
			collectionName: 'Roman Catacombs',
			subtext:
				'Explore ancient burial tunnels that reveal the hidden and eerie history of early Christianity.',
			CC: 119,
			collectionId: 1171,
		},
		572: {
			collectionName: 'Borghese Gallery',
			subtext:
				'Admire masterpieces by Bernini, Caravaggio, and more in this exquisite Roman art museum.',
			CC: 103,
			collectionId: 572,
		},
		2704: {
			collectionName: 'Bio Parco',
			subtext:
				"A family-friendly zoo in Rome's Villa Borghese, home to diverse wildlife and engaging exhibits.",
			CC: 117,
			collectionId: 2704,
		},
	},
};
