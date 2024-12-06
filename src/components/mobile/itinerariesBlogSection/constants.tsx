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
				'Step into a magical world where fairy-tale lands, adrenaline-pumping rides, and beloved characters transport you into lands of fantasy and joy.',
			CC: 143,
			collectionId: 254,
		},
		243: {
			collectionName: 'Eiffel Tower',
			subtext:
				'Soak in views of Paris from 300m above—cityscapes stretch below, while the Eiffel’s intricate ironwork surrounds you with timeless beauty.',
			CC: 138,
			collectionId: 243,
		},
		252: {
			collectionName: 'Louvre Museum',
			subtext:
				'Wander through a historic palace filled with iconic masterpieces, from the Mona Lisa to ancient artifacts showcasing centuries of art and culture.',
			CC: 146,
			collectionId: 252,
		},
		269: {
			collectionName: 'Versailles',
			subtext:
				'Stroll through gilded rooms like the stunning Hall of Mirrors and lush gardens that embody French royalty, and experience opulence like never before.',
			CC: 149,
			collectionId: 269,
		},
		575: {
			collectionName: 'Arc De Triomphe',
			subtext:
				'Stand beneath this towering tribute to French history, where intricate carvings tell stories of valor, then climb to the top for panoramic views.',
			CC: 145,
			collectionId: 575,
		},
		3514: {
			collectionName: 'Opera Garnier Paris',
			subtext:
				'Enter this 1875 Parisian opera house, where marble staircases, chandeliers, and a Beaux-Arts ceiling create an atmosphere of elegance and grandeur.',
			CC: 147,
			collectionId: 3514,
		},
		257: {
			collectionName: 'Moulin Rouge Paris',
			subtext:
				'Feel the pulse of Parisian nightlife at its liveliest, where dazzling can-can dances, vibrant costumes, and cabaret energy light up the night.',
			CC: 257,
			collectionId: 257,
		},
		2646: {
			collectionName: 'Parc Astérix Paris',
			subtext:
				'Jump into the whimsical world of Astérix, where every ride, show, and adventure takes you on a playful journey through beloved comic tales.',
			CC: 139,
			collectionId: 2646,
		},
		253: {
			collectionName: 'Paris Catacomb',
			subtext:
				'Descend into the eerie underground maze, where walls lined with ancient bones reveal a haunting chapter of the city’s hidden history.',
			CC: 133,
			collectionId: 253,
		},
		1305: {
			collectionName: 'Sainte Chapelle',
			subtext:
				'Bathe in a kaleidoscope of colors at this Gothic masterpiece, where light illuminates stained-glass windows depicting vibrant Biblical stories',
			CC: 142,
			collectionId: 1305,
		},
		4208: {
			collectionName: 'Big Bus Paris Hop-On Hop-Off Ticket',
			subtext:
				'Travel in style in Paris with hop-on-hop-off bus tours. Visit attractions like Louvre, Eiffel Tower, and Notre Dame.',
			CC: 116,
			collectionId: 4208,
		},
	},
	SINGAPORE: {
		521: {
			collectionName: 'Singapore Zoo',
			subtext:
				'An open-concept zoo, home to diverse wildlife in natural habitats, with up-close animal encounters and immersive exhibits.',
			CC: 122,
			collectionId: 521,
		},

		522: {
			collectionName: 'Night Safari Singapore',
			subtext:
				'The world’s first nocturnal zoo, where you can safari through lush habitats by moonlight and encounter diverse wildlife in natural settings.',
			CC: 140,
			collectionId: 522,
		},

		524: {
			collectionName: 'River Wonders Singapore',
			subtext:
				"Asia's only river-themed wildlife park, offering an immersive journey through the ecosystems of iconic rivers worldwide",
			CC: 119,
			collectionId: 524,
		},

		525: {
			collectionName: 'Bird Paradise Singapore',
			subtext:
				"Asia's largest bird park, with 3,500+ birds from 400 species across ecosystems like African rainforests and South American wetlands.",
			CC: 132,
			collectionId: 525,
		},

		517: {
			collectionName: 'Universal Studios ',
			subtext:
				"Southeast Asia's premier Hollywood movie theme park, offering thrilling rides, shows, and immersive experiences based on blockbuster films and series.",
			CC: 150,
			collectionId: 517,
		},

		1173: {
			collectionName: 'Gardens by the Bay',
			subtext:
				'Stunning gardens meet innovative design at this urban park, with towering vertical gardens, the world’s largest glass greenhouse, and more.',
			CC: 139,
			collectionId: 1173,
		},

		1492: {
			collectionName: 'Marina Bay Sands Skypark',
			subtext:
				'An observation deck 57 stories above ground atop Marina Bay Sands, offering sweeping city views, a 150-meter infinity pool, and dining options.',
			CC: 143,
			collectionId: 1492,
		},

		2889: {
			collectionName: 'ArtScience Museum',
			subtext:
				'A striking lotus-shaped museum blending art, science, and technology, with immersive exhibitions and cutting-edge installations.',
			CC: 128,
			collectionId: 2889,
		},

		1537: {
			collectionName: 'Singapore Flyer',
			subtext:
				"Asia's largest observation wheel, standing 165 meters tall, offers unparalleled city views and a journey through the city's past, present, and future.",
			CC: 150,
			collectionId: 1537,
		},

		518: {
			collectionName: 'S.E.A Aquarium',
			subtext:
				'Singapore	Home to over 100,000 marine animals from 1,000+ species, offering interactive programs, up-close encounters, and immersive learning experiences.',
			CC: 144,
			collectionId: 518,
		},
	},
	DUBAI: {
		158: {
			collectionName: 'Burj Khalifa',
			subtext:
				'Ascend the world’s tallest skyscraper for breathtaking city views and marvel at a pinnacle of modern engineering.',
			CC: 113,
			collectionId: 158,
		},

		2862: {
			collectionName: 'Dubai Miracle Garden',
			subtext:
				'Explore 150 million blooms in the world’s largest flower garden, with themed displays and vibrant sculptures.',
			CC: 109,
			collectionId: 2862,
		},

		2858: {
			collectionName: 'Dubai Safari Park',
			subtext:
				'Home to diverse animals, this park’s themed habitats blend close encounters with conservation-focused exploration.',
			CC: 114,
			collectionId: 2858,
		},

		4122: {
			collectionName: 'Global Village',
			subtext:
				'A global celebration with pavilions from 90+ countries, offering unique cuisine, vibrant shopping, and cultural shows.',
			CC: 118,
			collectionId: 4122,
		},

		367: {
			collectionName: 'Dubai Aquarium',
			subtext:
				'Explore one of the world’s largest suspended aquariums, home to thousands of marine animals and interactive encounters.',
			CC: 119,
			collectionId: 367,
		},

		388: {
			collectionName: 'IMG Worlds of Adventure',
			subtext:
				'Dive into the world’s largest indoor theme park, with thrilling rides inspired by popular cartoon and superhero franchises.',
			CC: 123,
			collectionId: 388,
		},

		1447: {
			collectionName: 'Dubai Frame',
			subtext:
				'Step into a towering frame for sweeping views of Dubai’s past and future, connecting the city’s rich heritage and dynamic present.',
			CC: 130,
			collectionId: 1447,
		},

		3700: {
			collectionName: 'Museum of the Future',
			subtext:
				'A visionary cultural institution exploring future trends in science, technology, and innovation through interactive exhibits.',
			CC: 125,
			collectionId: 3700,
		},

		384: {
			collectionName: 'Aquaventure Waterpark',
			subtext:
				'A premier waterpark featuring thrilling slides, river rides, and marine animal experiences, set within the Atlantis The Palm resort.',
			CC: 132,
			collectionId: 384,
		},
		295: {
			collectionName: 'Ski Dubai',
			subtext:
				'Escape to a snowy oasis with skiing, snowboarding, and penguin encounters—all in Dubai’s indoor ski resort.',
			CC: 107,
			collectionId: 295,
		},
	},
	ROME: {
		220: {
			collectionName: 'Colosseum',
			subtext:
				'Step into history at this ancient Roman amphitheater, where gladiators once fought, now an iconic symbol of architectural brilliance.',
			CC: 133,
			collectionId: 220,
		},

		189: {
			collectionName: 'Vatican',
			subtext:
				'Explore the world’s smallest country, home to St. Peter’s Basilica, Vatican Museums, and the awe-inspiring Sistine Chapel.',
			CC: 122,
			collectionId: 189,
		},

		592: {
			collectionName: "St. Peter's Basilica",
			subtext:
				"Renaissance-era basilica in Vatican City, renowned for its grand architecture, Michelangelo's dome, and ornate interiors.",
			CC: 121,
			collectionId: 592,
		},

		2566: {
			collectionName: "Castel Sant'Angelo",
			subtext:
				'Once Hadrian’s mausoleum, this riverside fortress served as a papal refuge, prison, and now a window into Rome’s past.',
			CC: 118,
			collectionId: 2566,
		},

		3665: {
			collectionName: 'Rome to Pompeii Tours',
			subtext:
				'Discover Pompeii on guided tours from Rome, where volcanic ash preserved homes, streets, and Roman life for centuries.',
			CC: 118,
			collectionId: 3665,
		},

		2637: {
			collectionName: 'Pantheon',
			subtext:
				'A masterpiece of ancient Rome, this temple-turned-church wows with its massive dome and awe-inspiring oculus.',
			CC: 109,
			collectionId: 2637,
		},

		2984: {
			collectionName: 'Sistine Chapel',
			subtext:
				'Marvel at Michelangelo’s breathtaking ceiling frescoes and "The Last Judgment" in this iconic chapel in the Vatican.',
			CC: 116,
			collectionId: 2984,
		},

		1171: {
			collectionName: 'Roman Catacombs',
			subtext:
				'Venture into Rome’s eerie catacombs, where ancient Christian tombs and frescoes reveal a hidden world beneath the city.',
			CC: 119,
			collectionId: 1171,
		},

		572: {
			collectionName: 'Borghese Gallery',
			subtext:
				'A treasure trove of art in Villa Borghese, showcasing masterpieces by Bernini, Caravaggio, and Raphael.',
			CC: 103,
			collectionId: 572,
		},

		2704: {
			collectionName: 'Bio Parco',
			subtext:
				'Rome’s zoo offers up-close encounters with diverse animals in lush habitats, dedicated to conservation and education.',
			CC: 117,
			collectionId: 2704,
		},
	},
};
