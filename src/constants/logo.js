export const defaultLogo = 'www-desktop-8743256.png';

export const defaultIcon = 'www-mobile-2016478.png';

export const domainsWithDefaultLogo = ['book.tickets-london.co.uk'];

export const getLogo = ({ host }) => {
	if (domainsWithDefaultLogo.includes(host)) {
		return defaultLogo;
	}

	switch (host) {
		case 'book.versailles-palace-tickets.com':
			return 'versailles-powered-logo.png';
		case 'book.vaticantickets.org':
			return 'vatican-logo.png';
		case 'eiffel.headout.com':
		case 'eiffel.localhost.com':
			return 'eiffel-desktop.png';
		case 'book.broadway-show-tickets.com':
		case 'schoolofrock.broadway-show-tickets.com':
		case 'aladdin.broadway-show-tickets.com':
		case 'anastasia.broadway-show-tickets.com':
		case 'chicago.broadway-show-tickets.com':
		case 'carousel.broadway-show-tickets.com':
		case 'wicked.broadway-show-tickets.com':
		case 'donna-summer.broadway-show-tickets.com':
		case 'spongebob.broadway-show-tickets.com':
		case 'hellodolly.broadway-show-tickets.com':
		case 'beautiful.broadway-show-tickets.com':
		case 'thelionking.broadway-show-tickets.com':
		case 'comefromaway.broadway-show-tickets.com':
		case 'phantom.broadway-show-tickets.com':
		case 'frozen.broadway-show-tickets.com':
		case 'playthatgoeswrong.broadway-show-tickets.com':
		case 'waitress.broadway-show-tickets.com':
		case 'kinkyboots.broadway-show-tickets.com':
		case 'thebookofmormon.broadway-show-tickets.com':
		case 'a-bronx-tale.broadway-show-tickets.com':
		case 'meangirls.broadway-show-tickets.com':
		case 'prettywoman.broadway-show-tickets.com':
		case 'avenue-q.broadway-show-tickets.com':
		case 'thephantomoftheopera.broadway-show-tickets.com':
			return 'www-broadway-show-tickets-desktop.png';
		case 'book.london-theater-tickets.com':
		case 'aladdin.london-theater-tickets.com':
		case 'phantom.london-theater-tickets.com':
		case 'wicked.london-theater-tickets.com':
		case 'thebookofmormon.london-theater-tickets.com':
		case 'mamma-mia.london-theater-tickets.com':
		case 'thelionking.london-theater-tickets.com':
		case 'lesmiserables.london-theater-tickets.com':
		case 'kinkyboots.london-theater-tickets.com':
		case '42ndstreet.london-theater-tickets.com':
		case 'chicago.london-theater-tickets.com':
		case 'matilda.london-theater-tickets.com':
		case 'dreamgirls.london-theater-tickets.com':
		case 'thriller-live.london-theater-tickets.com':
		case 'schoolofrock.london-theater-tickets.com':
		case 'motown.london-theater-tickets.com':
		case 'motownthemusical.london-theater-tickets.com':
		case 'thephantomoftheopera.london-theater-tickets.com':
			return 'london-theater-tickets-desktop.png';
		case 'sagradafamiliatickets.com':
		case 'book.sagradafamiliatickets.com':
			return 'sagrada-desktop-74536554.png';
		case 'moulin-rouge.cabaret-paris.com':
			return 'cabaret-desktop-454513423.png';
		case 'seine-river-cruises.com':
		case 'book.seine-river-cruises.com':
			return 'seine-desktop-454513423.png';
		case 'thames-river-cruise.com':
		case 'book.thames-river-cruise.com':
			return 'thames-desktop-454513423.png';
		case 'evanevans.localhost.com':
		case 'evanevans.headout.com':
			return 'evanevans-desktop.png';
		case 'tickets-barcelona.org':
		case 'book.tickets-barcelona.org':
			return 'tickets-barcelona.png';
		case 'eiffeltickets.com':
		case 'book.eiffeltickets.com':
			return 'Eiffel.png';
		case 'colosseum-rome-tickets.com':
		case 'book.colosseum-rome-tickets.com':
			return 'Colosseum.png';
		case 'accademia-tickets.com':
		case 'book.accademia-tickets.com':
			return 'accademia.png';
		case 'borghesegallerytickets.com':
		case 'book.borghesegallerytickets.com':
			return 'Borghese.png';
		case 'uffizi-tickets.org':
		case 'book.uffizi-tickets.org':
			return 'Uffizi.png';
		case 'last-supper-milan.com':
		case 'book.last-supper-milan.com':
			return 'Last%20supper.png';
		case 'pompeii-tickets.com':
		case 'book.pompeii-tickets.com':
			return 'Pompeii.png';
		case 'parkguelltickets.org':
		case 'book.parkguelltickets.org':
			return 'Park%20Guell.png';
		case 'notre-dame-tickets.com':
		case 'book.notre-dame-tickets.com':
			return 'Notre.png';
		case 'duomo-florence.com':
		case 'book.duomo-florence.com':
			return 'Duomo%20Florence.png';
		case 'gondola-rides-venice.com':
		case 'book.gondola-rides-venice.com':
			return 'Gondola.png';
		case 'doge-palace-tickets.com':
		case 'book.doge-palace-tickets.com':
			return 'Doge.png';
		case 'st-marks-basilica.com':
		case 'book.st-marks-basilica.com':
			return 'st%20Marks.png';
		case 'stonehenge-london-tours.com':
		case 'book.stonehenge-london-tours.com':
			return 'Stonehenge.png';
		case 'budapest-cruises.com':
		case 'book.budapest-cruises.com':
			return 'Budapest.png';
		case 'canal-cruise-amsterdam.com':
		case 'book.canal-cruise-amsterdam.com':
			return 'Canal%20Amsterdam.png';
		case 'duomo-milan.com':
		case 'book.duomo-milan.com':
			return 'Duomo%20Milan.png';
		case 'rome-city-pass.com':
		case 'book.rome-city-pass.com':
			return 'rome-pass.png';
		case 'book.tickets-rome.com':
			return 'tickets-rome-logo.png';
		case 'margotickets.localhost.com':
		case 'margotickets.headout.com':
			return 'margo.png';
		case 'lovinglondon.headout.com':
		case 'book.lovinglondon.headout.com':
		case 'loving-london.headout.com':
		case 'book.loving-london.headout.com':
			return 'll.png';
		case 'loving-lasvegas.headout.com':
		case 'book.loving-lasvegas.headout.com':
			return 'llv.png';
		case 'lovingnewyork.headout.com':
		case 'book.lovingnewyork.headout.com':
		case 'loving-newyork.headout.com':
		case 'book.loving-newyork.headout.com':
			return 'lny.png';
		case 'book.tickets.co.uk':
			return 'ticketsUK.png';
		case 'barcelonapass.headout.com':
		case 'barcelonapass.localhost.com':
			return 'barcelonapass.png';
		case 'grand-canyon-helicopters.com':
		case 'book.grand-canyon-helicopters.com':
			return 'Grand-Canyon-Helicopters-Header.png';
		case 'sevilletickets.com':
		case 'book.sevilletickets.com':
			return 'seville-logo.png';
		case 'paris-tickets.org':
		case 'book.paris-tickets.org':
			return 'paris-tickets-logo.svg';
		case 'tickets-naples.com':
		case 'book.tickets-naples.com':
			return 'naples-tickets-logo.png';
		default:
			return defaultLogo;
	}
};

export const getPoweredByLogo = () =>
	'powered-by-headout-desktop-33467732.png?w=240&h=40&fit=fill';

export const getIcon = ({ host }) => {
	switch (host) {
		case 'versailles-palace-tickets.com':
		case 'book.versailles-palace-tickets.com':
			return 'versailles-mobile.png';
		case 'vaticantickets.org':
		case 'book.vaticantickets.org':
			return 'vatican-mobile.png';
		case 'eiffel.headout.com':
			return 'eiffel-mobile.png';
		case 'sagradafamiliatickets.com':
		case 'book.sagradafamiliatickets.com':
			return 'sagrada-mobile-97262784.png';
		case 'moulin-rouge.cabaret-paris.com':
			return 'cabaret-mobile-2016478.png';
		case 'seine-river-cruises.com':
		case 'book.seine-river-cruises.com':
			return 'seine-mobile-2016478.png';
		case 'thames-river-cruise.com':
		case 'book.thames-river-cruise.com':
			return 'thames-mobile-2016478.png';
		case 'evanevans.localhost.com':
		case 'evanevans.headout.com':
			return 'evanevans-mobile.png';
		case 'tickets-barcelona.org':
		case 'book.tickets-barcelona.org':
			return 'tickets-barcelona-m.png';
		case 'eiffeltickets.com':
		case 'book.eiffeltickets.com':
			return 'Eiffel-m.png';
		case 'colosseum-rome-tickets.com':
		case 'book.colosseum-rome-tickets.com':
			return 'Colosseum-m.png';
		case 'accademia-tickets.com':
		case 'book.accademia-tickets.com':
			return 'accademia-m.png';
		case 'borghesegallerytickets.com':
		case 'book.borghesegallerytickets.com':
			return 'Borghese-m.png';
		case 'uffizi-tickets.org':
		case 'book.uffizi-tickets.org':
			return 'Uffizi-m.png';
		case 'last-supper-milan.com':
		case 'book.last-supper-milan.com':
			return 'Last%20supper-m.png';
		case 'pompeii-tickets.com':
		case 'book.pompeii-tickets.com':
			return 'Pompeii-m.png';
		case 'parkguelltickets.org':
		case 'book.parkguelltickets.org':
			return 'Park%20Guell-m.png';
		case 'notre-dame-tickets.com':
		case 'book.notre-dame-tickets.com':
			return 'Notre-m.png';
		case 'duomo-florence.com':
		case 'book.duomo-florence.com':
			return 'Duomo%20Florence-m.png';
		case 'gondola-rides-venice.com':
		case 'book.gondola-rides-venice.com':
			return 'Gondola-m.png';
		case 'doge-palace-tickets.com':
		case 'book.doge-palace-tickets.com':
			return 'Doge-m.png';
		case 'st-marks-basilica.com':
		case 'book.st-marks-basilica.com':
			return 'st%20Marks-m.png';
		case 'stonehenge-london-tours.com':
		case 'book.stonehenge-london-tours.com':
			return 'Stonehenge-m.png';
		case 'budapest-cruises.com':
		case 'book.budapest-cruises.com':
			return 'Budapest-m.png';
		case 'book.tickets-rome.com':
			return 'tickets-rome.png';
		case 'canal-cruise-amsterdam.com':
		case 'book.canal-cruise-amsterdam.com':
			return 'Canal%20Amsterdam-m.png';
		case 'duomo-milan.com':
		case 'book.duomo-milan.com':
			return 'Duomo%20Milan-m.png';
		case 'rome-city-pass.com':
		case 'book.rome-city-pass.com':
			return 'rome-pass-m.png';
		case 'margotickets.localhost.com':
		case 'margotickets.headout.com':
			return 'margo-m.png';
		case 'lovinglondon.headout.com':
		case 'book.lovinglondon.headout.com':
		case 'loving-london.headout.com':
		case 'book.loving-london.headout.com':
			return 'll-m.png';
		case 'loving-lasvegas.headout.com':
		case 'book.loving-lasvegas.headout.com':
			return 'llv-m.png';
		case 'lovingnewyork.headout.com':
		case 'book.lovingnewyork.headout.com':
		case 'loving-newyork.headout.com':
		case 'book.loving-newyork.headout.com':
			return 'lny-m.png';
		case 'book.tickets.co.uk':
			return 'ticketsUK-cropped.png';
		case 'grand-canyon-helicopters.com':
		case 'book.grand-canyon-helicopters.com':
			return 'Grand-Canyon-Helicopters-Favicon.png';
		case 'sevilletickets.com':
		case 'book.sevilletickets.com':
			return 'seville-logo-favicon.png';
		case 'paris-tickets.org':
		case 'book.paris-tickets.org':
			return 'paris-tickets-favicon.png';
		case 'tickets-naples.com':
		case 'book.tickets-naples.com':
			return 'naples-tickets-favicon.png';
		default:
			return null;
	}
};

export const constructImgixSourceUrl = imageFile =>
	`https://cdn-imgix-open.headout.com/logo/${imageFile}`;

export const getLogoUrl = ({ host }) =>
	`${constructImgixSourceUrl(getLogo({ host }))}?w=300&h=50&fit=fill`;

export const getFaviconUrl = ({ host, size = 16 }) =>
	getIcon({ host })
		? `${constructImgixSourceUrl(getIcon({ host }))}?w=${size}&h=${size}`
		: null;
