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
	LONDON: {
		1: 'https://www.headout.com/blog/one-day-in-london/',
		3: 'https://www.headout.com/blog/london-in-3-days/',
		5: 'https://www.headout.com/blog/5-day-london-itinerary/',
	},
	FLORENCE: {
		1: 'https://www.headout.com/blog/one-day-in-florence/',
		3: 'https://www.headout.com/blog/3-days-in-florence-itinerary/',
	},
	BARCELONA: {
		1: 'https://www.headout.com/blog/barcelona-1-day/',
		3: 'https://www.headout.com/blog/barcelona-3-days/',
		5: 'https://www.headout.com/blog/barcelona-5-days/',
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
			subtexts: {
				[k: string]: string;
			};
			collectionId: number;
		};
	};
} = {
	PARIS: {
		254: {
			collectionName: 'Disneyland® Paris',
			subtexts: {
				en: 'Step into a magical world of thrilling rides, fairy-tale adventures, and unforgettable Disney charm.',
				fr: 'Entrez dans un monde magique avec des attractions, des aventures féeriques et le charme de Disney.',
			},
			collectionId: 254,
		},
		243: {
			collectionName: 'Eiffel Tower',
			subtexts: {
				en: "Enjoy sweeping Paris views from 300m high atop the city's most iconic symbol.",
				fr: 'Admirez la vue imprenable sur Paris depuis le sommet du symbole le plus emblématique de la ville.',
			},
			collectionId: 243,
		},
		252: {
			collectionName: 'Louvre Museum',
			subtexts: {
				en: 'The world’s largest art museum, home to the Mona Lisa and other treasures spanning centuries.',
				fr: "Le plus grand musée d'art du monde, où se trouve la Joconde et d'autres trésors séculaires.",
			},
			collectionId: 252,
		},
		269: {
			collectionName: 'Versailles',
			subtexts: {
				en: 'Walk through gilded halls, the iconic Hall of Mirrors, and gardens that epitomize French royalty.',
				fr: 'Explorez les salles dorées, la galerie des Glaces et les jardins qui incarnent la royauté française.',
			},
			collectionId: 269,
		},
		575: {
			collectionName: 'Arc De Triomphe',
			subtexts: {
				en: 'Admire intricate carvings and take in sweeping views from this iconic arch on the Champs-Élysées.',
				fr: 'Admirez les sculptures et profitez de la vue depuis cette arche emblématique des Champs-Élysées.',
			},
			collectionId: 575,
		},
		3514: {
			collectionName: 'Opera Garnier Paris',
			subtexts: {
				en: 'A 19th-century opera house, dazzling chandeliers, a Beaux-Arts ceiling, and a marble staircase.',
				fr: 'Admirez cet opéra du XIXe siècle, ses lustres, son plafond Beaux-Arts et son escalier de marbre.',
			},
			collectionId: 3514,
		},
		257: {
			collectionName: 'Moulin Rouge Paris',
			subtexts: {
				en: 'Experience Paris’s nightlife at this iconic cabaret, where dazzling can-can dances captivate all.',
				fr: 'Découvrez la vie nocturne de Paris dans ce fameux cabaret, où les danses cancan captivent le public.',
			},
			collectionId: 257,
		},
		2646: {
			collectionName: 'Parc Astérix Paris',
			subtexts: {
				en: 'A whimsical world, where daring rides and thrilling shows bring beloved comic adventures to life.',
				fr: 'Découvrez des attractions originales et des spectacles donnent vie aux célèbres personnages de BD.',
			},
			collectionId: 2646,
		},
		253: {
			collectionName: 'Paris Catacombs',
			subtexts: {
				en: 'Descend into Paris’s eerie underground, home to skeletal remains of over six million people.',
				fr: 'Descendez dans les sous-sols de Paris, où reposent les ossements de plus de 6 millions de personnes.',
			},
			collectionId: 253,
		},
		1305: {
			collectionName: 'Sainte Chapelle',
			subtexts: {
				en: 'A Gothic jewel where towering stained glass bathes the chapel in dazzling colors and biblical tales.',
				fr: 'Admirez les vitraux plongent la chapelle dans des couleurs éblouissantes et des récits bibliques.',
			},
			collectionId: 1305,
		},
		4208: {
			collectionName: 'Big Bus Paris Hop-On Hop-Off Tickets',
			subtexts: {
				en: 'Explore Paris at your pace with Big Bus tours, offering scenic routes and stops at iconic landmarks.',
				fr: 'Explorez Paris à travers des itinéraires de Big Bus et arrêtez-vous à des lieux emblématiques.',
			},
			collectionId: 4208,
		},
		238: {
			collectionName: 'Crazy Horse Paris Tickets',
			subtexts: {
				en: 'Experience a daring cabaret with avant-garde performances and stunning artistic lighting.',
				fr: 'Découvrez un cabaret osé, avec des spectacles avant-gardistes et des éclairages époustouflants.',
			},
			collectionId: 238,
		},
		486: {
			collectionName: 'Paradis Latin Tickets',
			subtexts: {
				en: 'A legendary cabaret by Gustave Eiffel, featuring dazzling performances and the iconic can-can.',
				fr: 'Un cabaret conçu par Gustave Eiffel, où vous verrez des spectacles éblouissants et le fameux cancan.',
			},
			collectionId: 486,
		},
		256: {
			collectionName: 'Notre-Dame Paris Tickets',
			subtexts: {
				en: 'Explore a Gothic masterpiece with soaring spires, intricate stained glass & centuries of history.',
				fr: "Découvrez un chef-d'œuvre gothique orné de flèches, de vitraux complexes et de siècles d'histoire.",
			},
			collectionId: 256,
		},
		471: {
			collectionName: 'Orsay Museum Tickets',
			subtexts: {
				en: 'View French masterpieces by Monet, Van Gogh, and Degas in a former railway station turned museum.',
				fr: "Admirez les chefs-d'œuvre de Monet, Van Gogh et Degas dans une ancienne gare transformée en musée.",
			},
			collectionId: 471,
		},
		1717: {
			collectionName: 'Paris Pantheon Tickets',
			subtexts: {
				en: 'Dive into French history at the Pantheon, former temple housing the tombs of legends like Voltaire.',
				fr: "Découvrez l'histoire de la France au Panthéon, ancien temple où reposent des figures historiques.",
			},
			collectionId: 1717,
		},
	},
	SINGAPORE: {
		521: {
			collectionName: 'Singapore Zoo',
			subtexts: {
				en: 'Iconic open-concept zoo with immersive habitats & encounters with wildlife from around the world.',
			},
			collectionId: 521,
		},
		522: {
			collectionName: 'Night Safari Singapore',
			subtexts: {
				en: "World's first nocturnal zoo, offering moonlit safaris and tropical wildlife adventures.",
			},
			collectionId: 522,
		},
		524: {
			collectionName: 'River Wonders Singapore',
			subtexts: {
				en: "Asia's only river-themed wildlife park, showcasing iconic river ecosystems & their diverse wildlife.",
			},
			collectionId: 524,
		},
		525: {
			collectionName: 'Bird Paradise Singapore',
			subtexts: {
				en: "Asia's largest bird park with 3,500+ birds thriving in rainforests, wetlands, and vibrant habitats.",
			},
			collectionId: 525,
		},
		517: {
			collectionName: 'Universal Studios',
			subtexts: {
				en: "Southeast Asia's top Hollywood theme park with thrilling rides & blockbuster-inspired adventures.",
			},
			collectionId: 517,
		},
		1173: {
			collectionName: 'Gardens by the Bay',
			subtexts: {
				en: 'Futuristic gardens with towering Supertrees, a vast glass greenhouse, and stunning floral displays.',
			},
			collectionId: 1173,
		},
		1492: {
			collectionName: 'Marina Bay Sands Skypark',
			subtexts: {
				en: 'A 57-story observation deck with sweeping views, an iconic infinity pool, and world-class dining.',
			},
			collectionId: 1492,
		},
		2889: {
			collectionName: 'ArtScience Museum',
			subtexts: {
				en: 'A lotus-shaped museum blending art, science, and tech with immersive exhibitions and unique displays.',
			},
			collectionId: 2889,
		},
		1537: {
			collectionName: 'Singapore Flyer',
			subtexts: {
				en: "Asia's largest observation wheel offering panoramic city views from 165 meters above ground.",
			},
			collectionId: 1537,
		},
		518: {
			collectionName: 'S.E.A Aquarium',
			subtexts: {
				en: 'Explore 100,000 marine animals from 1,000+ species in immersive exhibits and up-close encounters.',
			},
			collectionId: 518,
		},
	},
	DUBAI: {
		158: {
			collectionName: 'Burj Khalifa',
			subtexts: {
				en: "Ascend the world's tallest building for breathtaking views and a marvel of modern engineering.",
			},
			collectionId: 158,
		},
		2862: {
			collectionName: 'Dubai Miracle Garden',
			subtexts: {
				en: 'Stroll through a vibrant floral wonderland with millions of blooms arranged in stunning designs.',
			},
			collectionId: 2862,
		},
		2858: {
			collectionName: 'Dubai Safari Park',
			subtexts: {
				en: 'Experience diverse wildlife in themed habitats, interactive exhibits & thrilling safari adventures.',
			},
			collectionId: 2858,
		},
		4122: {
			collectionName: 'Global Village',
			subtexts: {
				en: 'Explore 90+ pavilions showcasing cultures, cuisines, and crafts from around the globe.',
			},
			collectionId: 4122,
		},
		367: {
			collectionName: 'Dubai Aquarium',
			subtexts: {
				en: 'See sharks, rays, and 140+ marine species at the world’s largest suspended aquarium in Dubai Mall.',
			},
			collectionId: 367,
		},
		388: {
			collectionName: 'IMG Worlds of Adventure',
			subtexts: {
				en: "Experience thrilling rides and attractions at the world's largest indoor theme park in Dubai.",
			},
			collectionId: 388,
		},
		1447: {
			collectionName: 'Dubai Frame',
			subtexts: {
				en: "Step into Dubai's iconic frame for panoramic city views and a journey through its past and future.",
			},
			collectionId: 1447,
		},
		3700: {
			collectionName: 'Museum of the Future',
			subtexts: {
				en: 'Explore the future of science, tech, and innovation at this visionary cultural institution.',
			},
			collectionId: 3700,
		},
		384: {
			collectionName: 'Aquaventure Waterpark',
			subtexts: {
				en: 'A premier waterpark with thrilling slides, river rides, and marine experiences at Atlantis The Palm.',
			},
			collectionId: 384,
		},
		295: {
			collectionName: 'Ski Dubai',
			subtexts: {
				en: "Escape to a snowy oasis with skiing, snowboarding, and penguins in Dubai's indoor ski resort.",
			},
			collectionId: 295,
		},
		262: {
			collectionName: 'Dubai Desert Safari Tours',
			subtexts: {
				en: 'Experience the iconic Dubai desert thrilling dune rides, camel treks & cultural performances.',
			},
			collectionId: 295,
		},
	},
	ROME: {
		220: {
			collectionName: 'Colosseum',
			subtexts: {
				en: "Rome's iconic amphitheater, where gladiators battled and 2,000 years of history come alive.",
				it: "L'iconico anfiteatro di Roma, dove 2.000 anni fa combattevano i gladiatori.",
			},
			collectionId: 220,
		},
		189: {
			collectionName: 'Vatican',
			subtexts: {
				en: "Discover art, history, and treasures spanning millennia in the Vatican's world-renowned galleries.",
				it: 'Arte, storia e tesori millenari sono custoditi nelle gallerie del Vaticano.',
			},
			collectionId: 189,
		},
		592: {
			collectionName: "St. Peter's Basilica",
			subtexts: {
				en: "The heart of Catholicism, this Renaissance basilica boasts Michelangelo's dome and stunning art.",
				it: "Cuore del cattolicesimo, la basilica vanta la cupola di Michelangelo e opere d'arte straordinarie.",
			},
			collectionId: 592,
		},
		2566: {
			collectionName: "Castel Sant'Angelo",
			subtexts: {
				en: 'A historic fortress offering panoramic views, rich history, and centuries of art and architecture.',
				it: 'Una storica fortezza che offre viste panoramiche, una ricca storia e secoli di arte e architettura.',
			},
			collectionId: 2566,
		},
		3665: {
			collectionName: 'Rome to Pompeii Tours',
			subtexts: {
				en: 'Discover Pompeii on tours from Rome, where ash-preserved streets & homes reveal ancient Roman life.',
				it: 'Scopri Pompei partendo da Roma e lasciati incantare dalle rovine sepolte dal Vesuvio.',
			},
			collectionId: 3665,
		},
		2637: {
			collectionName: 'Pantheon',
			subtexts: {
				en: 'This ancient temple-turned-church stuns with its massive dome and iconic oculus.',
				it: "Questo antico tempio, trasformato in chiesa, colpisce per l'imponente cupola e l'iconico oculus.",
			},
			collectionId: 2637,
		},
		2984: {
			collectionName: 'Sistine Chapel',
			subtexts: {
				en: "Admire Michelangelo's breathtaking ceiling and The Last Judgment in this Vatican treasure.",
				it: 'Ammira il soffitto mozzafiato di Michelangelo e il Giudizio Universale in questo tesoro Vaticano.',
			},
			collectionId: 2984,
		},
		1171: {
			collectionName: 'Roman Catacombs',
			subtexts: {
				en: 'Explore ancient burial tunnels that reveal the hidden and eerie history of early Christianity.',
				it: 'Scopri gli antichi tunnel funerari che rivelano la storia nascosta degli inizi del Cristianesimo.',
			},
			collectionId: 1171,
		},
		572: {
			collectionName: 'Borghese Gallery',
			subtexts: {
				en: 'Admire masterpieces by Bernini, Caravaggio, and more in this exquisite Roman art museum.',
				it: 'Ammira i capolavori di Bernini, Caravaggio e non solo in questo splendido museo.',
			},
			collectionId: 572,
		},
		2704: {
			collectionName: 'Bio Parco',
			subtexts: {
				en: "A family-friendly zoo in Rome's Villa Borghese, home to diverse wildlife and engaging exhibits.",
				it: 'Un coinvolgente zoo adatto alle famiglie nel cuore della splendida Villa Borghese.',
			},
			collectionId: 2704,
		},
	},
	LONDON: {
		167: {
			collectionName: 'London Theatre Tickets',
			subtexts: {
				en: 'See West End come alive with world-class musicals and plays in London’s iconic theatre district.',
			},
			collectionId: 167,
		},
		279: {
			collectionName: 'London Eye',
			subtexts: {
				en: 'Soar 135 meters above London and take in panoramic views of the city’s iconic landmarks from this towering observation wheel.',
			},
			collectionId: 279,
		},
		1516: {
			collectionName: 'Tower of London',
			subtexts: {
				en: 'Explore 1,000 years of history at the Tower of London, home to the Crown Jewels, royal history, and legendary Beefeaters.',
			},
			collectionId: 1516,
		},
		212: {
			collectionName: 'London to Stonehenge',
			subtexts: {
				en: 'Uncover the mystery of Stonehenge, the 5,000-year-old UNESCO site, on a guided day trip from London.',
			},
			collectionId: 212,
		},
		229: {
			collectionName: 'Harry Potter Tours',
			subtexts: {
				en: 'Step behind the scenes at Warner Bros. Studio Tour to experience the magic of Harry Potter and iconic movie sets.',
			},
			collectionId: 229,
		},
		1528: {
			collectionName: 'Madam Tussauds London',
			subtexts: {
				en: 'Meet lifelike wax figures of your favorite stars, world leaders, and superheroes at Madame Tussauds London.',
			},
			collectionId: 1528,
		},
		1493: {
			collectionName: 'Westminster Abbey',
			subtexts: {
				en: 'Discover British history at Westminster Abbey, the site of royal weddings, coronations, and memorials to poets like Eliot and Tennyson.',
			},
			collectionId: 1493,
		},
		548: {
			collectionName: 'The Shard',
			subtexts: {
				en: "Soak in 360-degree views from The Shard, Western Europe's tallest building, with world-class dining.",
			},
			collectionId: 548,
		},
		1621: {
			collectionName: 'Sea Life London Aquarium',
			subtexts: {
				en: 'Dive into the depths of the ocean at Sea Life London, home to 500+ species and interactive underwater experiences.',
			},
			collectionId: 1621,
		},
		1515: {
			collectionName: 'London to Windsor Castle',
			subtexts: {
				en: "Visit Windsor Castle, the world's oldest and largest royal home, with 1000 years of royal history.",
			},
			collectionId: 1515,
		},
		5673: {
			collectionName: 'Moco Museum London',
			subtexts: {
				en: 'See bold modern art by Banksy, Warhol, and Kusama at Moco Museum, a hub of contemporary creativity.',
			},
			collectionId: 5673,
		},
		1601: {
			collectionName: 'London Dungeon',
			subtexts: {
				en: 'Get spooked with London Dungeon, where spine-tingling historical events unfold in thrilling, immersive sets.',
			},
			collectionId: 1601,
		},
		5152: {
			collectionName: 'Frameless London',
			subtexts: {
				en: 'Experience mind-bending digital art and immersive VR adventures at Frameless London, where reality is redefined.',
			},
			collectionId: 5152,
		},
		1548: {
			collectionName: 'Tower Bridge',
			subtexts: {
				en: 'Walk across Tower Bridge and enjoy great views from its glass-floor walkways high above the Thames.',
			},
			collectionId: 1548,
		},
		3157: {
			collectionName: 'Up At the O2 Climb',
			subtexts: {
				en: 'Climb the O2 for thrilling 360° views of London, including Olympic Park and Greenwich, in just 90 minutes.',
			},
			collectionId: 3157,
		},
	},
	FLORENCE: {
		533: {
			collectionName: 'Uffiizi gallery',
			subtexts: {
				en: 'Step inside the Uffizi, Florence’s most famous art gallery, to see works by Botticelli, Michelangelo, and other Renaissance giants.',
			},
			collectionId: 533,
		},
		534: {
			collectionName: 'Accademia Gallery Tickets',
			subtexts: {
				en: 'See Michelangelo’s iconic David up close at the Accademia Gallery; a must-see masterpiece in Florence.',
			},
			collectionId: 534,
		},
		5417: {
			collectionName: 'Pitti Palace and Boboli Gardens',
			subtexts: {
				en: 'Walk through royal apartments at Pitti Palace, then explore Boboli Gardens, a sculpture-filled park overlooking Florence.',
			},
			collectionId: 5417,
		},
		1353: {
			collectionName: 'Florence To Chianti Tours',
			subtexts: {
				en: 'Leave the city behind for rolling hills, vineyard visits, and olive oil tastings in Tuscany’s Chianti region.',
			},
			collectionId: 1353,
		},
		535: {
			collectionName: 'Duomo Florence',
			subtexts: {
				en: 'Climb Florence’s cathedral to the top of Brunelleschi’s dome and take in views of the entire city skyline.',
			},
			collectionId: 535,
		},
		2574: {
			collectionName: 'Palazzo Vecchio',
			subtexts: {
				en: 'Step inside Florence’s town hall and uncover political power, Medici history, and Renaissance art in one grand building.',
			},
			collectionId: 2574,
		},
		2726: {
			collectionName: 'Medici Chapel',
			subtexts: {
				en: 'Visit the Medici Chapel to see exquisite sculptures and tombs of Florence’s powerful Medici family.',
			},
			collectionId: 2726,
		},
		2568: {
			collectionName: 'Florence to Leaning Tower of Pisa Tours',
			subtexts: {
				en: 'Hop over from Florence to see the Leaning Tower of Pisa, famous for its iconic four-degree lean.',
			},
			collectionId: 2568,
		},
		1348: {
			collectionName: 'Florence to Cinque Terre the Easy Way',
			subtexts: {
				en: 'From Florence, visit Cinque Terre, a UNESCO World Heritage site famed for scenic hillside villages.',
			},
			collectionId: 1348,
		},
		2722: {
			collectionName: 'Bargello National Museum',
			subtexts: {
				en: 'Discover Renaissance masterworks by Donatello, Verrocchio, and more at Florence’s Bargello Museum.',
			},
			collectionId: 2722,
		},
		1346: {
			collectionName: 'Florence To Pisa Tours',
			subtexts: {
				en: 'Explore the city of Pisa, home to the Leaning Tower, grand cathedrals, and historic squares.',
			},
			collectionId: 1346,
		},
		1347: {
			collectionName: 'Florence To Siena Tours',
			subtexts: {
				en: 'Take a day trip from Florence to Siena, a UNESCO medieval gem and top destination in Tuscany.',
			},
			collectionId: 1347,
		},
		1470: {
			collectionName: 'Florence To Tuscany Tours',
			subtexts: {
				en: 'Escape Florence to Tuscany, the birthplace of Italian Renaissance, and enjoy its famous wines.',
			},
			collectionId: 1470,
		},
		1686: {
			collectionName: 'Boboli gardens',
			subtexts: {
				en: 'A Renaissance park behind the Pitti Palace, famous for sculptures, fountains, and beautiful views.',
			},
			collectionId: 1686,
		},
		1687: {
			collectionName: 'Palazzo Pitti',
			subtexts: {
				en: 'A Florence Renaissance palace known for royal rooms and art galleries, including Palatine Gallery.',
			},
			collectionId: 1687,
		},
	},
	BARCELONA: {
		327: {
			collectionName: 'Sagrada Familia',
			subtexts: {
				en: 'Tour Barcelona’s most iconic building, a still-unfinished cathedral designed by Gaudí with towering spires and intricate facades.',
			},
			collectionId: 327,
		},
		325: {
			collectionName: 'Park Güell',
			subtexts: {
				en: 'Wander through mosaic benches, gingerbread-style houses, and sweeping city views at Gaudí’s Park Güell.',
			},
			collectionId: 325,
		},
		1376: {
			collectionName: 'Barcelona Flamenco Show Tickets',
			subtexts: {
				en: 'Feel the rhythm, passion, and precision of live flamenco in one of Barcelona’s intimate tablaos.',
			},
			collectionId: 1376,
		},
		1955: {
			collectionName: 'Palau de la Música Catalana Tickets',
			subtexts: {
				en: 'Tour this stunning modernist concert hall, known for its stained glass, mosaic pillars, and UNESCO-listed design.',
			},
			collectionId: 1955,
		},
		1748: {
			collectionName: 'Casa Batllo',
			subtexts: {
				en: 'Step into Gaudí’s dreamlike Casa Batlló, where curved walls, colorful tiles, and a dragon-like roof steal the show.',
			},
			collectionId: 1748,
		},
		3176: {
			collectionName: 'Montserrat Monastery',
			subtexts: {
				en: 'Ride up to a mountaintop abbey surrounded by jagged peaks and see the famous Black Madonna statue.',
			},
			collectionId: 3176,
		},
		283: {
			collectionName: 'Camp Nou Tours',
			subtexts: {
				en: 'Visit Camp Nou, the legendary home stadium of FC Barcelona and a must-see for any football fan.',
			},
			collectionId: 283,
		},
		1308: {
			collectionName: 'Casa Mila Tickets',
			subtexts: {
				en: 'Visit Casa Milà (La Pedrera), Gaudí’s sculptural stone residence with an iconic rooftop and artistic interiors.',
			},
			collectionId: 1308,
		},
		3681: {
			collectionName: 'Moco Museum Barcelona',
			subtexts: {
				en: 'Explore thought-provoking contemporary art, from Banksy to Kusama, in Barcelona’s boldest modern art museum.',
			},
			collectionId: 3681,
		},
		1510: {
			collectionName: 'Montjuic Cable Car',
			subtexts: {
				en: 'Glide above Barcelona on the Montjuïc Cable Car and enjoy sweeping views of the city and coastline.',
			},
			collectionId: 1510,
		},
		3510: {
			collectionName: 'Hola Barcelona Travel Card',
			subtexts: {
				en: 'Unlimited access to Barcelona’s entire public transport network, including airport transfers.',
			},
			collectionId: 3510,
		},
		1366: {
			collectionName: 'Portaventura World tickets',
			subtexts: {
				en: 'Thrilling rides, diverse themed areas, and unforgettable fun for the family, all in one epic park.',
			},
			collectionId: 1366,
		},
		3508: {
			collectionName: 'Barcelona Cathedral',
			subtexts: {
				en: 'Marvel at the Gothic architecture and serene courtyards of Barcelona Cathedral, nestled in the heart of the Gothic Quarter.',
			},
			collectionId: 3508,
		},
		2998: {
			collectionName: 'The World of Banksy Barcelona',
			subtexts: {
				en: 'See Banksy’s iconic works like Laugh Now, Flower Thrower, and more at Barcelona’s Banksy Museum.',
			},
			collectionId: 2998,
		},
		1954: {
			collectionName: 'Barcelona Zoo',
			subtexts: {
				en: 'Enjoy a day out at Barcelona Zoo, where you’ll find 400+ species of mammals, reptiles, and birds.',
			},
			collectionId: 1954,
		},
	},
};
