export const defaultIcon = 'www-mobile-2016478.png';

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
		case 'book.tickets-madrid.org':
			return 'tickets-madrid-favicon.png';
		default:
			return null;
	}
};

export const constructImgixSourceUrl = imageFile =>
	`https://cdn-imgix-open.headout.com/logo/${imageFile}`;

export const getFaviconUrl = ({ host, size = 16 }) => {
	if (host.includes('online-tickets.co')) {
		return 'https://cdn-imgix-open.headout.com/Microsite/Online+Tickets/favicon.png';
	}

	return getIcon({ host })
		? `${constructImgixSourceUrl(getIcon({ host }))}?w=${size}&h=${size}`
		: null;
};
