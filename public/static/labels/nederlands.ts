import { NL as NL_AQUA } from '@headout/aqua/src/constants/labels/nederlands';

export const NL = {
	...NL_AQUA,
	OR: 'of',
	AT: 'om',
	/* ************* City Page *************** */
	CTP_CFP_NOT_IN_YOUR_CITY: 'Niet in jouw stad?',
	CTP_CFP_FRET_NOT: 'Geen zorgen, we hebben een ruim aanbod',
	CTP_CFP_BESTSELLERS: {
		title: 'Bestseller',
		description: 'Bekijk nu onze populairste ervaringen',
	},
	CTP_CFP_COLLECTIONS: {
		title: 'Collecties',
		description: "Ontdek ervaringen gebaseerd op deze thema's",
	},
	CTP_CFP_TOP_TEN_EXP: 'Top 10 Ervaringen',
	CTP_CFP_TOP_EXP_IN_CITY: {
		title: 'De beste ervaringen in {0}',
		description: 'Zorgvuldig gekozen activiteiten speciaal voor jou',
	},
	CITY_PAGE_TOP_EXP: 'Topervaringen',
	CITY_PAGE_TOP_ATTR: 'Topbezienswaardigheden',
	ONE_EXP_TO_EXPLORE: '{0} ervaring om te ontdekken',
	TOTAL_EXPS_TO_EXPLORE: '{0} ervaringen om te ontdekken',
	BROWSE_BY_CATEGORIES: 'Zoeken per categorie',
	CTP_CFP_THIS_WEEK_ONLY: 'Alleen deze week geldig',
	CTP_CFP_RECENTLY_CHECKED: 'Recent bekeken',
	CTP_CFP_HEADOUT_PICKS: {
		title: 'Suggesties van Headout',
		description: 'Zorgvuldig gekozen activiteiten speciaal voor jou',
	},
	CTP_STAY_AT_HOME_GIFT: {
		title: 'Het perfecte cadeau om thuis voor te blijven',
		description:
			'Op zoek naar een geweldig cadeau voor jouw dierbaren dat gemakkelijk te kopen en veilig is? Graag gedaan!',
		CTA: 'Laten we gaan!',
	},

	/* ************* Tourlist Page *************** */
	// mobile categoryPage.jsx, image - https://imgur.com/MKkLkKK.jpg
	CP_SORT_POPULARITY: 'Populairst',
	CP_PICKED_FOR_YOU: 'Speciaal voor jou',
	CP_PRICE_LOW_HIGH: 'Prijs (laagste eerst)',
	CP_PRICE_HIGH_LOW: 'Prijs (hoogste eerst)',
	WHAT_CUSTOMERS_LOVE: 'Wat klanten geweldig vinden aan {0} in {1}',

	// mobile expandedCategoryPage.jsx
	CPEX_TITLE: 'Geen keuze kunnen maken? Kies uit onze samengestelde lijst',
	CPEX_VIEW_ALL: 'Bekijk alle Ervaringen',
	// filters.jsx , image - https://imgur.com/YOtHkS2.jpg
	CPF_TITLE: 'Filters',
	CPF_SORT_BY: 'Sorteren op',
	CPF_PRICE_RANGE: 'Prijsbereik',
	CPF_EVENT_TIME: 'Evenement Tijd',
	CPF_EVENT_DATE: 'Evenement Datum',
	CPF_CTA: 'Toepassen',
	CPF_RESET: 'Reset Filters',

	// timeFilters.jsx, image - https://imgur.com/eMd94jf.jpg
	CPTF_MORNING: 'Ochtend',
	CPTF_NOON: 'Middag',
	CPTF_EVE: 'Avond',
	CPTF_NIGHT: 'Nacht',
	TIME_ONWARDS: 'vanaf {0}',
	FROM_TO_TIME: '{0} tot {1}',

	// Mobile Sticky Footer, image - https://imgur.com/jgvZWiO.jpg
	STICKY_FOOTER: {
		HEADING: {
			PROFILE: 'Profiel',
			CITIES: 'Steden',
			EXPLORE: 'Ontdekken',
			COLLECTIONS: 'Collecties',
			SEARCH: 'Zoeken',
			HELP: 'Help',
			MORE: 'Meer',
			ACCOUNT: 'Account',
			CATEGORIES: 'Categorieën',
			GETHELP: 'Ondersteuning',
			COMPANY: 'Bedrijf',
			ACCEPTED_PAYMENTS: 'Betalingsopties',
		},
	},
	CFP_OUR_COLLECTIONS: 'Onze Collecties',
	CT_HEADER: 'Topsteden',

	/* ************* Product Page *************** */
	BBC_FROM: 'Van',
	BBC_BEST_DISCOUNT: 'Tot {0}% korting',
	BBC_SAVE_DISCOUNT: 'Je bespaart {0}%',
	BBC_CTA_SELECT_DATE: 'Kies een datum',
	BBC_CTA_PICK_DATE: 'Kies een datum',
	BBC_BEST_PRICE: 'Beste prijsgarantie',
	BBC_CASHBACK_INFO:
		'Je krijgt {0} cashback wanneer uw deze ervaring kiest. ' +
		'Je cashback zal automatisch worden bijgeschreven op je Headout account en kan worden gebruikt voor elke toekomstige reservering.',
	BBC_LOGIN_INFO:
		'Registreer en ontvang {0} cashback als Headout-credits. ' +
		'Gebruik ze voor je volgende ervaring bij ons. Onbeperkt geldig.',
	ONLINE: 'Online',
	LAST_ENTRY: 'Laatste toegang',
	CLOSED: 'Gesloten',
	OPERATING_HOURS: 'Openingstijden',
	SELECT_SCHEDULE: 'Kies een schema',
	OPEN_TODAY: 'Vandaag open: {0} - {1}',
	OPENS_ON: 'Opent {0} om {1} uur',

	//productCard.jsx
	//Newly Arrived
	PRODUCT_CARD: {
		SAVE: 'Bespaar {0}%',
		YOUR_PICK: 'Jouw keuze',
	},

	// contentBookButton.jsx
	CBB_CHECK_AVAIL: 'Controleer beschikbaarheid',
	CBB_BOOK_NOW: 'Reserveer nu',
	CBB_CTA: 'Laten we gaan',

	// supportcard.jsx, PPSC , pp-> Product page
	PPSC_CONTACT_TITLE: 'Vragen?',
	PPSC_CONTACT_DESC: 'Onze klantenservice is 24x7 beschikbaar',

	PPHP_PITCH_1:
		'Betrouwbaar platform dat maandelijks door 100K+ mensen wordt gebruikt',
	PPHP_PITCH_2: 'Krijg de laagste prijzen en last minute beschikbaarheid',
	PPHP_PITCH_3: 'Ontdek  en connect met 10,000+ ervaringen',
	PPHP_PITCH_4:
		"Browse door geverifieerde beoordelingen en professionele foto's",

	// productRating.jsx, PPPR,
	PPPR_SEE_TOP: 'Bekijk topwaarderingen',
	RATINGS: { singular: 'Waardering', plural: 'Waarderingen' },

	// productPageDescriptors.jsx, PPD
	PPD_MOBILE_TICKET: 'Mobiel ticket',
	PPD_HOTEL_PICKUP: 'Ophalen bij het Hotel',
	PPD_INSTANT_CONFIRMATION: 'Directe bevestiging',
	PPD_SKIP_LINE: 'Sla de rij over en bespaar tijd',
	PPD_FLEXI_DATE: 'Flexibele data',
	FLEXIBLE_DURATION: 'Flexibele duur',
	PPD_FLEXIBLE_DURATION: 'Verken in je eigen tempo',
	PPD_FLEXIBLE_DURATION_SUBTEXT: 'Flexibele toegangs- en bezoektijden',
	PPD_FREE_CANCEL: 'Gratis annulering',
	PPD_AUDIO_GUIDE: 'Audiogids',
	PPD_AUDIO_GUIDE_SUBTEXT: 'Verrijk je ervaring met meertalige audiogids',
	PPD_GUIDED_TOUR: 'Rondleiding',
	PPD_RETURN_TRANSFERS: 'Transfers inbegrepen',
	PPD_MEALS_INCLUDED: 'Inclusief maaltijden',
	PPD_MEALS_INCLUDED_SUBTEXT:
		'Geniet van een heerlijke maaltijd, inbegrepen bij deze ervaring',
	PPD_VALIDITY: 'Verlengde geldigheid',
	PPD_GROUP_SIZE: 'Groepsgrootte {0}',
	PPD_VIEW_TIMINGS: 'Bekijk openingstijden',
	PPD_OPEN_TODAY: 'Vandaag open',
	PPD_OPENS_TODAY: 'Vandaag open: {0} - {1}',
	PPD_OPENS_TOMORROW: 'Opent morgen',
	PPD_OPENS_ON: 'Opent {0}',
	PPD_CLOSES_AT: 'Sluit om {0}',
	PPD_EXTENDED_VALIDITY:
		'Er hoeft geen datum geselecteerd te worden. Het bezoek is op elk moment mogelijk tot {0}',
	GET_CASHBACK: 'Ontvang {0} cashback',
	GET_CASHBACK_LONG: 'Geniet van {0} cashback bij boeking van deze ervaring',
	GET_CASHBACK_HEADER: 'Ontvang {0} cashback in Headout credits',
	GET_CASHBACK_INFO:
		'Gebruik ze om nog meer te besparen op je volgende boeking',

	// productPage.jsx, PP
	PP_HEADING_HIGHLIGHTS: 'Hoogtepunten',
	PP_HEADING_INCLUSIONS: 'Insluitsels',
	PP_HEADING_EXCLUSIONS: 'Uitsluitsels',
	PP_HEADING_ADD_INFO: 'Extra Informatie',
	PP_HEADING_SIMILAR_PROD: 'Vergelijkbare ervaringen met {0}',
	PP_HEADING_MY_TICKETS: 'Mijn kaartjes',
	PP_HEADING_WHERE: 'Waar?',
	PP_LABEL_VIEW_GMAP: 'Bekijk in Google Maps',
	PP_TRENDING: 'Trending',
	PP_MACHINE_TRANSLATED_CALLOUT_HEADING_TRANSLATED:
		'Sommige delen van deze pagina zijn automatisch vertaald.',
	PP_MACHINE_TRANSLATED_CALLOUT_HEADING_ORIGINAL:
		'De inhoud op deze pagina is in de oorspronkelijke taal.',
	PP_MACHINE_TRANSLATED_CALLOUT_CTA_TEXT_ORIGINAL:
		'Bekijk de originele inhoud in het Engels',
	PP_MACHINE_TRANSLATED_CALLOUT_CTA_TEXT_TRANSLATED:
		'Bekijk de vertaalde inhoud in {0}',
	PP_SCROLL_TO_TOP: 'Scroll omhoog',
	// readMoreBox.jsx, PPRM
	PPRM_READ_MORE: '+ Lees meer',

	// reviewSection.jsx, image - https://imgur.com/bQPs06G.jpg
	PPRS_RATINGS_AND_REVIEWS: 'Waarderingen & Reviews',
	PPRS_REVIEWS_WITH_COUNT: 'Waarderingen & Reviews ({0})',
	PPRS_AGGREGATED_COUNTRIES:
		'Bezoekers uit <strong>{0}</strong> en <strong>{0} andere landen</strong> hebben genoten van deze ervaring',
	PPPR_SHOW_MORE_CTA: 'Toon meer recensies',
	PPPR_OUT_OF_5: 'van 5',
	RATING_LEVEL: {
		5: 'Uitstekend',
		4: 'Zeer Goed',
		3: 'Gemiddeld',
		2: 'Matig',
		1: 'Slecht',
	},
	PPPR_LOAD_MORE: 'Laad {0} meer reviews',
	CUSTOMER_REVIEWS: '{0} Klantenbeoordelingen',
	REVIEW_COUNT: '{0} beoordelingen',
	FILTER: 'Filteren',
	SORT_BY: 'Sorteren op',
	MOST_RELEVANT: 'Meest relevante',
	RATING_HIGH_TO_LOW: 'Beoordeling: hoog naar laag',
	RATING_LOW_TO_HIGH: 'Beoordeling: laag naar hoog',
	TOP_REVIEWS: 'Top beoordelingen',
	APPLY: 'Toepassen',
	RESET: 'Reset',
	SEE_MORE: 'Meer zien',
	SEE_LESS: 'Minder zien',
	READ_MORE: 'Lees meer',
	MORE_PHOTO: 'meer',
	MORE_PHOTOS: 'meer',
	VIEW_ALL_IMAGES: "Toon alle foto's",
	COOKIE_CONSENT: {
		BASIC_DESCRIPTION:
			'We gebruiken cookies en soortgelijke technologieën voor een aantal doeleinden, waaronder het verbeteren van je ervaring op onze site en voor advertenties,.',
		MANAGE_PREFERENCES: 'Instellingen',
		PREFERNCES_SAVED: 'Je instellingen zijn opgeslagen',
		ACCEPT: 'Oké',
		ALLOW_ALL: 'Alles toestaan',
		DENY_ALL: 'Alles weigeren',
		COOKIES: 'Cookies',
		HEADING: 'We hechten altijd waarde aan uw privacy',
		DESCRIPTION: `*   Cookies zijn kleine bestanden die door een website/platform op Uw computer, mobiele apparaat of een ander apparaat worden geplaatst en die onder andere de details van Uw surfgeschiedenis bevatten.
*   Wij gebruiken verschillende soorten cookies om Uw gebruik van Ons Platform bij te houden en bepaalde informatie op te slaan die ons verder helpt om U meer gepersonaliseerde diensten aan te bieden. Bepaalde cookies kunnen op Uw Apparaat worden geplaatst vanwege Uw gebruik van diensten die beschikbaar zijn op Ons Platform.
*   In grote lijnen gebruiken we hiervoor twee verschillende soorten technologieën:
    *   **Cookies of Browser Cookies.** het is een klein bestand dat automatisch op Uw Apparaat wordt geplaatst wanneer U toegang krijgt tot Ons Platform. U kunt Uw browser opdracht geven om alle Cookies te weigeren. In het geval dat U onze Cookies niet accepteert, is het mogelijk dat U sommige delen van Ons Platform niet kunt gebruiken.
    *   **Webbakens.** Ook wel clear gifs, pixeltags en single-pixel gifs genoemd, die worden toegevoegd aan verschillende onderdelen van Ons Platform en Onze e-mails, zodat we de activiteiten van Gebruikers kunnen volgen en begrijpen.
*   Deze Cookies die zijn opgeslagen op Uw Apparaat kunnen "permanente" of "sessiecookies" zijn. Permanente Cookies blijven op Uw Apparaat staan, zelfs wanneer U offline gaat, terwijl Sessiecookies automatisch worden verwijderd zodra U Uw webbrowser afsluit.
*   We gebruiken zowel sessiecookies als permanente cookies voor de hieronder beschreven doeleinden:
    *   Noodzakelijke / essentiële cookies
        *   _Type:_ Sessiecookies
        *   _Doel:_ Deze cookies zijn essentieel voor U om toegang te krijgen tot verschillende secties van het Platform en als deze niet toegestaan zijn, kan het zijn dat U geen toegang krijgt tot de diensten die beschikbaar zijn op het Platform. Deze cookies helpen ons verder om de Gebruikers te verifiëren en elke vorm van frauduleuze activiteiten op het Platform te voorkomen.
    *   Cookiesbeleid / Kennisgeving Acceptatie Cookies
        *   _Type:_ Persistente cookies
        *   _Doel:_ Deze cookies identificeren of gebruikers het gebruik van cookies hebben geaccepteerd.
    *   Functionaliteit Cookies
        *   _Type:_ Persistente cookies
        *   _Doel:_ Deze Cookies laten ons toe om keuzes te onthouden die U maakt wanneer U het Platform gebruikt, zoals het onthouden van Uw inloggegevens of taalvoorkeur. Het grotere doel van deze Cookies is om U een meer gepersonaliseerde ervaring te bieden telkens U het Platform gebruikt.

_Alle met een hoofdletter geschreven termen die hierboven worden gebruikt, worden gedefinieerd in het Privacybeleid. Raadpleeg voor een gedetailleerd begrip_ [_het Privacybeleid_](https://www.headout.com/privacy-policy/)`,
	},

	// productBottomTrustInfo.jsx PBTI
	PBTI_TITLE_1: '100% VEILIGE BETALINGEN',
	PBTI_TITLE_2: 'TRUSTPAY',
	PBTI_TITLE_3: 'VRAGEN?',
	PBTI_TITLE_4: 'Reserveer onderweg',
	PBTI_DESC_1: 'Alle bekende credit & debitkaarten worden geaccepteerd',
	PBTI_DESC_2: '100% Beschermde betaling en Beste prijsgarantie',
	PBTI_DESC_3:
		'Chat 24/7 live met onze lokale experts 24/7 of bekijk onze FAQs',
	PBTI_DESC_4: 'Download de app en ontvang app-only aanbiedingen',

	// missingAnyInfo.jsx
	YES: 'Ja',
	NO: 'Nee',
	PPMI_MISSING_ANY_INFO: 'Mis je informatie?',
	PPMO_LET_US_KNOW: 'Laat ons alsjeblieft weten wat er mist in de ',
	PPMI_CHAT: 'chat',
	PPMI_THANKS: 'Bedankt voor je feedback.',

	// common
	VP_SEAT: { singular: 'Plek', plural: 'Plekken' },
	VP_UNDO: 'ONGEDAAN MAKEN',
	VP_SEAT_REMOVED: 'is verwijderd',
	// image - https://imgur.com/AFMdJpF.jpg
	// selectScreen.jsx
	VP_TITLE_DATE: 'Evenement datum',
	VP_TITLE_SELECT_DATE: 'Kies een datum',
	VP_TITLE_TIME: 'Je aanvangstijd',
	VP_TITLE_SHOWTIME: 'Kies een aanvangstijd voor de show',
	VP_TITLE_SELECT_TIME: 'Kies je aanvangstijd',
	VP_TITLE_SELECT_TIME_SLOT: 'Kies een tijdslot',
	VP_TITLE_SELECT_PREFERENCE: 'Selecteer je voorkeur',
	BOOKING_PAGE_TIME: {
		HOUR: 'uur',
		HOURS: 'uur',
		MINUTE: 'min',
		MINUTES: 'min',
	},
	SOLD_OUT: 'Uitverkocht',
	REMOVE: 'Verwijder',
	//productMainSelect.jsx
	VP_TICKET_UNAVAILABLE: {
		normal: 'Kaartjes niet beschikbaar ',
		withDate: 'Kaartjes niet beschikbaar voor {0}',
	},
	// dateButton.jsx
	VPDB_TODAY: 'Vandaag',
	VPDB_TOM: 'Morgen',
	// timeSelector.jsx
	VPTS_SHOW_TIME: 'Laat de tijd zien',
	// seatmapSeatsColumn.jsx
	VPSM_SEATS: 'Plekken',
	VPSM_YOUR_SEATS: 'Selecteer een plek',
	VPSM_SEATS_SELECTED: {
		SINGLE: '{0} Plek geselecteerd',
		PLURAL: '{0} Plekken geselecteerd',
	},
	VPSM_LOADING_SEATS: 'Plekken laden ...',
	VPSM_SELECT_SEATS:
		'Selecteer plekken in de plekkenkaart om verder te gaan!',
	VPSM_SEAT_ADDED: 'Plek Toegevoegd',
	VPSM_SEAT_REMOVED: 'Plek Verwijderd',
	VPSM_SEAT_SOLD_OUT:
		'Plekken zijn uitverkocht. Probeer een andere datum/tijd',
	VPSM_ISI:
		'Ons intelligente systeem zal automatische de best beschikbare plekken selecteren in de sectie die je koos.',
	// horizontalDateList.jsx
	HORIZONTAL_DATE_LIST: {
		MORE_DATES: 'Meer Data',
		FOOTNOTE: 'Alle prijzen zijn in {0}',
		WHICH_DAY: 'Welke dag?',
	},
	TIMELIST_TIMEZONE_DISCLAIMER: '*De aanvangstijd in jouw tijdzone is om {0}',
	// timeListItem.jsx
	VPTLI_ENTER_INFO: 'Voer elk moment binnen de openingstijden in',

	// priceInfo.jsx
	VPPI_DISCOUNT: '{0}% Korting',

	// tourItem.jsx
	VPVI_TICKETS_LEFT: 'Slechts {0} kaartjes beschikbaar',
	VPVI_TICKET_LEFT: 'Slechts 1 kaartje nog beschikbaar',
	VPVI_SELLING_FAST: 'Schiet op, snelle uitverkoop!',
	VPVI_NEXT_AVAIL: 'Weer beschikbaar op',
	VPVI_FLEX_ENTRY: 'Flexibele toegang',
	VPVI_FREE_AUDIOGUIDE: 'Gratis audiotour',
	VP_DATE_CHANGED: 'De geselecteerde datum is veranderd in',

	// tourUtils.js
	VPVD_FIXED: 'Duur: {0}',
	VPVD_FIX_FLEXI: 'Duur: Flexibele uren',
	VPVD_FLEXI_FLEXI: 'Duur: zolang als je wilt',
	VPVS_STARTS: 'Opent: {0}',
	STARTS_AT: 'Begint om: {0}',
	OPENS_AT: 'Opent om: {0}',
	VPVS_CLOSES: 'Sluit: {0}',
	VPVS_CLOSES_AT: 'Sluit om: {0}',
	VPVS_OPERATING_HOURS: 'openingstijden:\n{0} - {1}',

	// FromPrice.jsx
	SAVE_PERCENT: 'Bespaar {0}%',
	SAVE_UPTO_PERCENT: 'Bespaar tot {0}%',

	// bottomBar.jsx
	NEXT: 'Volgende',
	PREVIOUS: 'Vorige',

	ITINERARY: {
		TAB: 'Reisplan',
		HEADING: 'Reisprogramma',
		VIEW_ITINERARY: 'Bekijk route',
		VIEW_DETAILS: 'Details',
		PASSES_BY_SECTION_HEADING: 'Komt langs',
		SUB_SECTION_HEADING: {
			HIGHLIGHTS: 'Hoogtepunten',
			NEARBY_THINGS_TO_DO: 'Ervaringen in de buurt',
			THINGS_TO_DO: 'Ervaringen',
		},
		STOP_CARD: {
			TITLE: {
				START: 'STARTPUNT',
				END: 'EINDPUNT',
				STARTING_POINT: 'STARTPUNT',
				STOP: 'STOPPUNT',
				ENDING_POINT: 'EINDPUNT',
				PASSING_BY: 'ROUTEGEDEELTE',
			},
			MULTI_POINTS_AVAILABLE: {
				START: '{0} startpunten beschikbaar',
				END: '{0} eindpunten beschikbaar',
			},
		},
		GET_DIRECTION: 'Cómo llegar',
		DESCRIPTORS: {
			DURATION: {
				FULL: '{0} uur {1} minuten',
				WITHOUT_HOURS: '{0} minuten',
				WITHOUT_MINS: '{0} uur',
			},
			ATTRACTIONS_COUNT: '{0} bezienswaardigheden',
			ACTIVITIES_COUNT: '{0} activiteiten',
			TOTAL_DURATION: 'Totale duur',
			FREQUENCY: 'Frequentie',
			FIRST_DEPARTURE: 'Eerste vertrek',
			LAST_DEPARTURE: 'Laatste vertrek',
			FIRST_DEPARTURE_TIME: 'Tijd eerste vertrek',
			LAST_DEPARTURE_TIME: 'Tijd laatste vertrek',
			MODE_OF_TRANSPORT: 'Vervoermiddel',
			FOOD_AND_DRINKS: 'Eten en drinken',
		},
		WALK_DURATION: '{0} lopen',
		MORE: '{0} meer',
		TIMELINE_VIEW: 'Planning',
		MAP_VIEW: 'Kaart',
		MAP_OVERLAY: 'Beweeg de kaart met CTRL/⌘ + scrolfunctie',
		VIEW_EXPERIENCE_MAPPED_OUT: 'Bekijk je ervaring op de kaart.',
		OPEN_MAP_VIEW: 'Kaart openen',
		START_POINT_SAME_AS_END_POINT:
			'Je eindpunt is hetzelfde als je startpunt',
		ROUTES: 'Routes',
	},
	/* ************** Booking Page ******************* */
	// orderCard.jsx
	BPOC_STATUS: {
		PENDING: {
			bookingProcessStatus: 'Reservering wordt gemaakt...',
			statusText: 'Kaartjes zijn verstuurd naar je email!',
		},
		COMPLETED: {
			bookingProcessStatus: 'Reservering verwerkt',
			statusText: 'Kaartjes zijn verstuurd naar je email',
		},
		CANCELLED: {
			bookingProcessStatus: 'Terugbetaald',
			statusText: 'Reservering Geannuleerd!',
		},
	},
	BPOC_VIEW_RESERVATION: 'Bekijk Reservering',
	// orderStatusSection.jsx
	BPOS_PAYMENT_CONFIRMED: 'Betaling Bevestigd',
	BPOS_PAYMENT_UNCAPTURED: {
		STATUS: 'In afwachting van betalingsbevestiging',
		DESCRIPTION: 'Uw betaling is nog niet bevestigd',
	},

	/* ************** Previous Reservation Details ******************* */
	// orderDetails.jsx
	ORDER_DETAILS_HEADERS: {
		DATE: 'DATUM VAN RESERVERING',
		CONTACT: 'CONTACTINFO',
		SENT: 'KAARTJES VERSTUURD NAAR',
		WILL_BE_SENT: 'KAARTJES WORDEN VERSTUURD NAAR',
		LOCATION: 'LOCATIE VAN ERVARING',
		PAYMENT: 'BETALINGSWIJZE',
	},

	/* ************** Checkout Page ******************* */
	CP_PERSON_TYPES: {
		ADULT: { singular: 'Volwassene', plural: 'Volwassenen' },
		CHILD: { singular: 'Kind', plural: 'Kinderen' },
		YOUTH: { singular: 'Jongere', plural: 'Jongeren' },
		INFANT: { singular: 'Baby', plural: 'Babies' },
		SENIOR: { singular: 'Gepensioneerde', plural: 'Gepensioneerden' },
		STUDENT: { singular: 'Student', plural: 'Studenten' },
		MILITARY: { singular: 'Militair', plural: 'Militairen' },
		MALE: { singular: 'Man', plural: 'Mannen' },
		FEMALE: { singular: 'Vrouw', plural: 'Vrouwen' },
		COUPLE: { singular: 'Stel', plural: 'Stellen' },
		GENERAL: { singular: 'Deelnemer', plural: 'Deelnemers' },
		EUR_STUDENT: { singular: 'EU-Student', plural: 'EU-Studenten' },
		NON_EUR_STUDENT: {
			singular: 'Non-EU Student',
			plural: 'Non-EU Studenten',
		},
		EUR_CHILD: { singular: 'EU-Kind', plural: 'EU-Kinderen' },
		EUR_ADULT: { singular: 'EU-Volwassene', plural: 'EU-Volwassenen' },
		NON_EUR_CHILD: { singular: 'Non-EU Kind', plural: 'Non-EU Kinderen' },
		NON_EUR_ADULT: {
			singular: 'Non-EU Volwassene',
			plural: 'Non-EU Volwassenen',
		},
		FAMILY: { singular: 'Familie', plural: 'Families' },
		RESIDENT_IN_CATALONIA: {
			singular: 'Inwoner van Catalonia',
			plural: 'Inwoners van Catalonia',
		},
		ADULT_REFUNDABLE: {
			singular: 'Volwassene Restitueerbaar',
			plural: 'Volwassenen Restitueerbaar',
		},
		CHILD_REFUNDABLE: {
			singular: 'Kind Restitueerbaar',
			plural: 'Kinderen Restitueerbaar',
		},
		GENERAL_REFUNDABLE: {
			singular: 'Algemeen Restitueerbaar',
			plural: 'Personen Restitueerbaar',
		},
		SENIOR_REFUNDABLE: {
			singular: 'Gepensioneerde Restitueerbaar',
			plural: 'Gepensioneerden Restitueerbaar',
		},
		RESIDENT: { singular: 'Inwoner', plural: 'Inwoners' },
		TOURIST: { singular: 'Toerist', plural: 'Toeristen' },
		DISCOUNTED_TICKETS: {
			singular: 'Tickets met korting',
			plural: 'Tickets met korting',
		},
		GROUP: { singular: 'Groep', plural: 'Groepen' },
		PRIVATE_GROUP: { singular: 'Privégroep', plural: 'Privégroepen' },
		SMALL_GROUP: { singular: 'Kleine groep', plural: 'Kleine groepen' },
		UNEMPLOYED: { singular: 'Werkloos', plural: 'Werklozen' },
		REDUCED_PRICE: {
			singular: 'Gereduceerde prijs',
			plural: 'Gereduceerde prijzen',
		},
		DISABLED_PERSON: {
			singular: 'Mindervalide persoon',
			plural: 'Mindervalide personen',
		},
		FAMILY_2_ADULT_1_CHILD: {
			singular: 'Familie (2 volwassenen + 1 kind)',
			plural: 'Families (2 volwassenen + 1 kind)',
		},
		FAMILY_2_ADULT_2_CHILDREN: {
			singular: 'Familie (2 volwassenen + 2 kinderen)',
			plural: 'Familie (2 volwassenen + 2 kinderen)',
		},
		FAMILY_2_ADULT_3_CHILDREN: {
			singular: 'Familie (2 volwassnenen + 3 kinderen)',
			plural: 'Families (2 volwassnenen + 3 kinderen)',
		},
		FAMILY_2_ADULT_4_CHILDREN: {
			singular: 'Familie (2 volwassenen + 4 kinderen)',
			plural: 'Families (2 volwassenen + 4 kinderen)',
		},
		SWISS_TRAVEL_PASS: {
			singular: 'Swiss Travel Pass',
			plural: 'Swiss Travel Passes',
		},
		SWISS_HALF_FARE_CARD: {
			singular: 'Swiss Half Fare pas of SBB G.A.',
			plural: 'Swiss Half Fare pas of SBB G.A.',
		},
		PRIMARY_STUDENT: {
			singular: 'Primary Student',
			plural: 'Primary Students',
		},
		SECONDARY_STUDENT: {
			singular: 'Secondary Student',
			plural: 'Secondary Students',
		},
		EURAIL_PASS_HOLDER: {
			singular: 'Eurail Pass Holder',
			plural: 'Eurail Pass Holders',
		},
		MALAYSIAN_ADULT: {
			singular: 'Malaysian Adult',
			plural: 'Malaysian Adults',
		},
		NON_MALAYSIAN_ADULT: {
			singular: 'Non-Malaysian Adult',
			plural: 'Non-Malaysian Adults',
		},
		MALAYSIAN_CHILD: {
			singular: 'Malaysian Child',
			plural: 'Malaysian Children',
		},
		NON_MALAYSIAN_CHILD: {
			singular: 'Non-Malaysian Child',
			plural: 'Non-Malaysian Children',
		},
	},
	CP_ABOVE_X_YEAR: 'Ouder dan {0} yrs',
	CP_X_TO_Y_YEAR: '{0} tot {1} yrs',
	CP_UNDER_X_YEAR: 'Jonger dan {0} yrs',
	CP_BREAKUP_SECTION_TYPES: {
		CASHBACK: {
			GUEST: 'Meld je aan om {0} cashback te ontvangen!',
			LOGGED_IN: 'Je ontvangt {0} cashback!',
		},
		CASHBACK_UNDERLINED: {
			GUEST: '<u>Meld je aan</u> en ontvang {0} cashback!',
			LOGGED_IN: 'Ontvang <u>{0} cashback</u>',
		},
		CASHBACK_BLOCK_HEADING: 'Je ontvangt {0} als Headout credits',
		CASHBACK_BLOCK_SUBHEADING:
			'Gebruik je cashback om ervaringen te boeken in 80+ steden wereldwijd!',
		COUPON_DISCOUNT: 'Coupon Korting',
		DISCOUNT: 'Korting',
		WALLET: 'Portemonnee credits',
		FEES: 'Vergoedingen',
		FEES_FOR: 'Kosten voor {0}',
		HEADOUT_PRO_DISCOUNT: 'Headout Pro korting',
	},
	CP_FEES_DESC: 'Hier wat dummytekst',
	CP_SELECT_NUMBER_OF_TIX: 'Selecteer het aantal kaartjes',
	SELECT_SCREEN_PROMOCODE_NOTE:
		'Je kunt de promocode gebruiken op de betaalpagina.',
	MIN_PAX_MESSAGE: 'Selecteer een minimale hoeveelheid van {0} tickets.',
	CP_ANY_AGE: 'Elke leeftijd',
	CP_PAX_RATIO_VALIDATION_TEXT:
		'Je hebt minimaal {0} deelnemers nodig voor deze ervaring.',
	CP_VALIDATION_TEXT: {
		SINGULAR: 'Selecteer in elk geval 1 kaartje om verder te gaan',
		PLURAL: 'Selecteer in elk geval {0} kaartjes om verder te gaan',
	},
	CP_USER_DETAILS_FORM: 'Voeg gastgegevens toe',
	CP_SUBTEXT_DETAILS_FORM:
		'Wanneer u voor iemand anders reserveert, vermeld hun gegevens',
	CP_CONFIRM_BOOKING: 'BEVESTIG MIJN RESERVERING',
	CP_CTA: 'NAAR DE LAATSTE STAP',
	CP_YOU_PAY: 'Je betaalt {0}',

	// bookingSummaryCard.jsx
	CP_RECEIVE_CASHBACK: 'Je ontvangt {0} cashback',
	CP_CASHBACK_DESCRIPTION: {
		line1: 'Deze ervaring komt met een cashback beloningsaanbieding ter waarde van',
		line2: 'Je cashback zal automatisch worden bijgeschreven op je Headout account en kan worden gebruikt voor elke toekomstige reservering.',
		line3: 'Je moet ingelogd zijn om deze aanbieding te verzilveren.',
	},
	CP_BILLABLE: {
		CURRENCY: 'Uw kaart wordt belast in {0}',
		DESCRIPTION:
			'De hier getoonde prijs in {0} volgt de huidige conversieratio. Uw kaart wordt in rekening gebracht in {1}.',
	},
	CP_TOTAL_PAYABLE: 'Totaal te betalen',

	// trustIcons.jsx, image- https://imgur.com/K0tyAht.jpg
	CPTI_ENCRYPTION: '256-bit Versleuteling',
	CPTI_BEST_PRICE: 'Beste Prijsgarantie',
	CPTI_SUPPORT: '24/7 klantenservice',
	CPTI_GENUINE: 'Authentieke Ervaringen',

	// checkoutDetailsComponent.jx
	CPCD_PROMO_CODE_APPLIED: 'Promotiecode Toegepast',

	// press.jsx , image- https://imgur.com/K0tyAht.jpg
	CPPT_ENTRIES: [
		{
			title: 'Apple',
			description: '"Aanbevolen als een van de Beste Reisapps van 2016"',
		},
		{
			title: 'CNN Money',
			description: '"De Go-to app voor last minute activiteiten."',
		},
		{
			title: 'TechCrunch',
			description:
				'"De Reisapp waarmee je een conciërge in je zak stopt."',
		},
	],

	// promoCode.jsx
	CPPC_HAVE_COUPON: 'Heb je een promotiecode?',
	CPPC_ENTER_PROMO: 'Voer de promotiecode in',
	CPPC_COUPON_CODE_COPIES: 'Coupon code gekopieerd!',
	CPPC_COPY_CODE: 'KOPIEER CODE',
	COPY: 'KOPIËREN',
	COPIED: 'GEKOPIEERD',
	CPPC_COPY_DISCOUNT_CODE: 'KOPIEER KORTINGSCODE',
	CPPC_TAP_TO_CODE: 'TIK OM TE KOPIËREN',
	CPPC_USE_CODE: {
		withTitle: '{0} Gebruik code {1} bij het uitchecken',
		withoutTitle: 'Gebruik code <strong>{0}</strong> bij het uitchecken',
	},
	CPPC_USE_CODE_CHECKOUT: {
		WITH_TITLE: '{0} Gebruik code {1} bij het uitchecken',
		WITHOUT_TITLE: 'Gebruik code <strong>{0}</strong> bij het uitchecken',
	},
	CPPC_USE_CODE_DISCOUNT: {
		WITH_TITLE: '{0} Gebruik code {1} voor korting.',
		WITHOUT_TITLE: 'Gebruik code <strong>{0}</strong> voor korting',
	},
	CPPC_APPLY: 'PAS TOE',
	CPPC_HURRY_OFFER_ENDS_IN: 'Schiet op, het aanbod eindigt om',
	CPPC_HURRY_LIMITED_TIME: 'Wees snel, het aanbod is beperkt geldig.',
	CPPC_LOGIN_BUTTON: 'Ga verder met Facebook om de coupon te gebruiken',
	CPPC_DISCOUNT_CASHBACK_APPLIED:
		'Toegepast {0}. U bespaart {1} en krijgt {2} aanvullende cashback',
	CPPC_DISCOUNT_APPLIED: 'Toegepast {0}. U bespaart {1}',
	CPPC_CASHBACK_APPLIED: 'Toegepast {0}. U ontvangt {1} aanvullende cashback',

	CPUD_YOUR_DETAILS: 'Voeg gastgegevens toe',
	CPUD_ENTER_DETAILS: 'Gegevens van de gast',
	LEAD_GUEST_DETAILS: 'Gegevens hoofdgast',
	CPUD_EMAIL: {
		description: 'Je bestelgegevens worden hier naartoe verzonden',
		confirmationLabel: 'Bevestig Email',
		confirmationError: 'Emailaddressen komen niet overeen',
	},
	CPUD_YOUR_TICKETS_SENT_HERE:
		'Je bestelgegevens worden hier naartoe verzonden',
	CPUD_MENTION_COUNTRY: 'Gelieve de landcode te vermelden',
	CPUD_ERROR_NAME: 'Voer een geldige volledige naam in',
	CPUD_ERROR_EMAIL: 'Voeg een geldige email ID toe',
	CPUD_ERROR_EMAIL_INVALID_CHARACTERS: 'De e-mail bevat ongeldige tekens',
	CPUD_DROPDOWN_HELP: 'Zoek of kies jouw optie',
	CPUD_NAME_HELPER_TEXT: 'Zoals op identiteitsbewijs',
	USER_FIELDS_NAME_DESCRIPTION: 'Zoals vermeld op de identiteitskaart',
	USER_FIELDS_UNQIUE_NAME: 'Gastennamen mogen niet identiek zijn.',
	PMPCMN_ADD_PMPCMN_FULL_NAME: 'Voer je voor- én achtenaam in',
	CPUD_ERROR_WEIGHT: 'Voer een geldig gewicht in',
	CPUD_ERROR_MAX_PAX: 'Er zijn maximaal {0} mensen toegestaan bij deze tour',
	CARD_HOLDER_NAME_ERROR: 'Voeg de naam toe zoals geprint op de kaart',
	CPUD_ENTER_VALID_CARD: 'Voeg een geldige kaart toe',
	CPUD_MIN_CVV_ERROR: 'Minimaal 3 tekens verplicht',
	CPUD_EXPIRED_CARD_ERROR: 'Deze kaart is verlopen, probeert u een andere',

	PHONE_INPUT_FIELD: {
		displayname: 'Telefoonnummer',
		prompt: 'Gelieve de landcode te vermelden',
		COUNTRY_CODE_PLACEHOLDER: 'Voer land of landcode in',
		SEARCH_COUNTRY_CODE: 'Landcode zoeken',
	},
	CPCF_FIRST_NAME: { displayname: 'Voornaam', prompt: '' },
	CPCF_LAST_NAME: { displayname: 'Achternaam', prompt: '' },

	CPUD_ERROR_VALUE: 'Vul a.u.b. een geldige waarde in', // text input
	ERROR_IS_REQUIRED: 'Dit veld moet ingevuld zijn',
	CPUD_CARD_ERROR_NAME: 'Vul a.u.b. een geldige naam van de kaarthouder in',
	CPUD_CARD_ERROR_NUMBER: 'Vul a.u.b. een geldig kaartnummer in',
	CPUD_CARD_ERROR_MONTH: 'Ongeldige maand',
	CPUD_CARD_ERROR_YEAR: 'Ongeldig jaar',
	CPUD_CARD_ERROR_CVV: 'Ongeldige CVV',
	SIGN_IN_TO_APPLY: {
		message: '{0} aan om deze kortingscode te gebruiken.',
		sign_in: 'Meld je',
	},

	//checkoutScreen.jsx
	CPPM_CONTEXT_ERROR_BOARD: {
		title: 'Damn, deze plaats/deze prijs is niet meer beschikbaar',
		description:
			'Het lijkt erop dat er veel vraag is naar deze ervaring. Probeer opnieuw te reserveren.',
		ctxtext: 'RESERVEER OPNIEUW',
	},

	/* ***************** Checkout Page ************** */
	PMPCMN_RATING: '{0} sterren waardering door {1} klanten',
	PMPCMN_FREE_CANCELLATION: 'Gratis annulering tot 24 uur na betaling',
	PMPCMN_ENTER_PAYMENT_DETAILS: 'Voeg betalingsgegevens toe',
	PMPCMN_BOOK_TEXT: 'Reserveer je voor een vriend? Voeg hun gegevens toe',
	GUESTS: 'Gasten',
	PMPCMN_WALLET_USED: 'Gebruikt bedrag uit portemonnee',
	PMPCMN_ENTER_DETAILS: 'Voeg je gegevens toe',
	PMPCMN_NO_TICKETS_ERROR: 'Selecteer minstens 1 kaartje om verder te gaan.',
	PMPCMN_NO_TICKETS_MESSAGE: 'Geen kaartje geselecteerd',
	PMPCMN_CONFIRM_EMAIL: 'Bevestig e-mailadres',
	PMPCMN_VERIFY_EMAIL_ERROR: `Oeps! De email IDs komen niet overeen`,
	PMPCMN_PHONE_NO_ERROR: 'Voer een geldig mobiel nummer in',
	PMPCMN_NUMBER_ERROR: 'Voer een geldige numerieke waarde in',
	PMPCMN_FULL_NAME: 'Volledige naam',
	PMPCMN_CARD_SECURE_TEXT:
		'Uw kaartgegevens zijn beveiligd met 2048-bits SSL-codering.',
	CPUD_EMAIL_HELPER_TEXT: 'We sturen je kaartjes hierheen',
	CPUD_CONFIRM_EMAIL_HELPER_TEXT: 'Zo weten we zeker dat deze klopt',
	PHONE_HELPER_TEXT: {
		DEFAULT: 'We kunnen hier contact opnemen voor updates',
		WHATSAPP: 'We kunnen updates sturen via SMS/WhatsApp',
	},
	CPUD_ERROR: 'Foutmelding : ',
	CPUD_ERROR_PHONE: 'Voer een geldig telefoonnummer in',
	CP_CONFIRM_NAVIGATION:
		'Je boeking wordt verwerkt en zal worden verstoord als je deze pagina verlaat.',

	PMPCMN_PAYMENT_DETAILS: 'Voeg betaalgegevens toe',
	PMPCMN_LIKELY_TO_SELL_OUT: 'Waarschijnlijk snel uitverkocht',
	TERMS_AND_CONDITION:
		'Door verder te gaan, ga je akkoord met de {0} en de {1}.',
	PMPCMN_TERMS_1: "Door op '{0}' te klikken stemt u in met ons ",
	PMPCMN_TERMS_2: 'algemene voorwaarden',
	PMPCMN_TERMS_3: 'en ',
	PMPCMN_TERMS_4: 'privacybeleid',
	PMPCMN_TERMS_5: 'Headout-creditsbeleid',
	PMPCMN_PAY_PRICE: 'BETAAL {0}',
	PMP_TRUST_ENCRYPTION:
		'Uw gevoelige kaartgegevens worden gecodeerd met SSL voordat ze naar onze beveiligde betalingsdienstaanbieder worden verzonden.',
	PMP_HEADOUT_PROMISE: {
		title: 'Headout Belofte',
		description:
			'Bij Headout garanderen we ervaringen van hoge kwaliteit, de beste prijzen en een geweldige klantervaring. Elke keer.',
	},
	PMP_CTA_CONFIRM: '{0} | BEVESTIG',

	// paymentCardComponent.jsx
	PMP_CARD_NUMBER: {
		title: 'Kaartnummer',
		hint: 'Voer uw kaartnummer in',
	},
	PMP_CARD_EXPIRY: { title: 'Vervaldatum', hint: 'MM/JJ' },
	PMP_CARD_CVV: { title: 'CVV', hint: '' },
	PMP_HOLDER_NAME: {
		title: 'Naam op de kaart',
		hint: 'Voer de naam van de kaarthouder in',
	},
	PAYMENT_CARD: {
		ERROR: {
			INCOMPLETE: 'Onvolledig',
			EXPIRED: 'Verlopen',
		},
	},

	/* ********** Confirmation Page ******************* */
	CONFIRMATION_PAGE_TITLE: 'Headout: Bevestigingspagina',
	// common
	BOOKING_ID: 'RESERVERING ID',
	CNFCM_THIS_IS_NOT_FINAL_TICKET:
		'Dit is niet je definitieve kaartje. U ontvangt een definitieve e-mailbevestiging op',
	CNFCM_SHARE_EXPERIENCE: 'Deel deze ervaring',
	CNFCM_SHARE: {
		FB: 'Deel op Facebook',
		TWITTER: 'Deel op Twitter',
		EMAIL: 'Deel via Email',
	},
	// addTocalender.jsx
	CNF_ADD_TO_CALENDER: 'Voeg aan Kalender toe',
	CNF_ADD_TO_GOOGLE_CALENDER: 'Voeg toe aan Google Calendar',
	CNF_ADD_TO_I_CALENDER: 'Voeg toe aan iCalendar',
	CNF_CONTINUE: {
		TITLE: {
			FACEBOOK: 'Ga verder met Facebook',
			GOOGLE: 'Ga verder met Google',
			APPLE: 'Ga verder met Apple',
			EMAIL: 'Ga door met je email',
		},
		DESCRIPTION:
			'Krijg toegang tot de bestelstatus, verlanglijstjes en nog veel meer extra cashbacks',
	},
	UPCOMING_MONTHS_STRIP: 'Data niet beschikbaar in {0}',
	UPCOMING_MONTHS_STRIP_SINGLE_MONTH: 'Datums niet beschikbaar in {0}',
	LIMITED_DATES_AVAILABLE: 'Beperkte datums beschikbaar',
	NO_EARLY_DATES: 'Eerdere datums niet beschikbaar',
	// headerLoginBox.jsx
	HEADER_LOGIN_BOX: {
		WHY_JOIN_HEADOUT: 'Waarom lid worden van Headout?',
		LOGIN_PITCH_1:
			'Ontvang exclusieve aanbiedingen en kortingen die alleen beschikbaar zijn voor onze leden',
		LOGIN_PITCH_2:
			'Maak je eigen alerts en verlanglijstjes zodat je nooit iets mist',
		LOGIN_PITCH_3:
			'Ontvang gepersonaliseerde aanbevelingen en betaal sneller',
	},
	// seatmapConfirmation.jsx
	CNFSM_YOU_GOT_CASHBACK: 'Yay! Je krijgt {0} cashback.',
	// cashbackMissed.jsx
	JUST_MISSED_CASHBACK: 'Je hebt net een cashback van {0}',
	CLAIM_CASHBACK: 'Claim je cashback',
	CASHBACK_SIGN_IN: 'Krijg het terug door in te loggen met een enkele tik.',
	// cashbackEligible.jsx
	CNF_CASHBACK_CONGRATS: 'Gefeliciteerd {0}!',
	CNF_CASHBACK_ELIGIBLE: 'Je komt in aanmerking voor {0} cashback',
	/* ********** Generic ******************* */
	// whyHeadoutStrip.jsx
	GMHS_WHY_HEADOUT: 'Waarom Headout?',
	GWHS_TITLE_DESKTOP:
		'We hebben meer dan 32 miljoen gasten geholpen en we staan voor je klaar',
	GWHS_TITLE_MOBILE: 'Waarom op Headout vertrouwen?',
	GWHS_ITEMS_DESKTOP: [
		{
			title: 'Meer dan 32 miljoen',
			description:
				'Tevreden klanten met gezamenlijk meer dan 10.000 ervaringen',
		},
		{
			title: '',
			description:
				'5.000+ geverifieerde beoordelingen met een uitstekende score van 90%',
		},
		{
			title: 'In de media',
			description: 'Uitgelicht en aanbevolen door de beste merken',
		},
		{
			title: '24 x 7 Hulpcentrum',
			description:
				'Heb je een vraag? Chat live met lokale experts overal en altijd',
		},
	],
	GWHS_ITEMS_MOBILE: [
		{
			title: 'Meer dan 31 miljoen',
			description: 'Tevreden klanten met meer dan 10.000 ervaringen',
		},
		{
			title: '',
			description:
				'28.000+ geverifieerde beoordelingen met een uitstekende score van 90%',
		},
		{
			title: 'In de media',
			description: 'Uitgelicht en aanbevolen door de beste merken',
		},
	],

	//* ---------Desktop--------- *//
	/* ********** Category Page ******************* */
	// ProductNotFound.jsx
	DPCP_PRODUCT_NOT_FOUND: {
		withFilter: 'Geen producten met deze filters.',
		withoutFilter: 'Geen producten hier.',
	},
	DPCP_SIDE_BAR_ALL_EXP: 'Alle Ervaringen',
	DPCP_SIDE_BAR_BEST_SELLING: 'Bestselling Ervaringen',
	DPCP_SIDE_BAR_TRENDING_NOW: 'Nu Trending',
	/* ********** Profile Page ******************* */
	PROFILE_PAGE: {
		MARKUP_SECTION: {
			TITLE: 'Markup Soort',
			UPDATE_DESC: 'Update Markup Waarde/Soort',
			PERCENTAGE: 'Markup Percentage',
			AMOUNT: 'Markup Hoeveelheid',
			TYPES: {
				ABSOLUT: 'Absoluut',
				PERCENTAGE: 'Percentage',
			},
		},
		INVITE_SECTION: {
			TITLE: 'Deel en nodig je vrienden uit!',
			TEXT: 'Geef een vriend $10 op Headout en ontvang $10 wanneer ze bij ons reserveren.',
			INVITE_FRIENDS: 'Nodig Vrienden uit',
		},
		HELP_SECTION: {
			DESC:
				'Hulp is slechts een klik verwijderd.' +
				'We kunnen jouw vragen ook beantwoorden via onze helpsectie.',
			LINK: 'Krijg Hulp',
		},
		CREDITS_SECTION: {
			EMPTY_CREDITS: {
				TITLE: 'Headout Credits',
				NOTE: 'Je hebt nul credits. Begin met het kopen van ervaringen op Headout en ontvang credits. Zo simpel is het!',
				MESSAGE:
					'Boek je volgende ervaring om te beginnen met het verdienen van credits.',
			},
			INFO: {
				TITLE: 'Hoe werken Headout-credits?',
				DESC:
					'Je kunt deze credits gebruiken om elke ervaring op Headout overal ter wereld te kopen en geld te besparen. ' +
					'Ze worden automatisch toegepast bij het uitchecken. Dus waar wacht je op?',
				MESSAGE:
					'Je credits zijn 1 jaar geldig vanaf de datum van uitgifte.',
			},
			EXPLORE: 'Verken Topsteden',
			BROWSE: 'Verken Headouts Tips',
		},
		NO_RESERVATIONS: 'Je hebt nog geen boekingen gemaakt',
		EXPLORE_NEW: 'Ontdek nieuwe activiteiten',
		CITY: 'Stad',
	},
	DPWL_DESCRIPTION: 'Deze ervaring is toegevoegd aan je verlanglijst.',
	DPWL_LOVE_THIS:
		'Vind je dit geweldig? Het enige dat je nu hoeft te doen, is in te loggen met Facebook, en we hebben je verlanglijst binnen de kortste keren klaar.',
	DPWL_PERSONALISE:
		'Je kunt je lijsten personaliseren door hieronder een aangepaste verlanglijst te maken.',
	/* ************** Booking Page ******************* */
	DPBPOC_STATUS: {
		PENDING: {
			subStatusText: 'We hebben je een bevestiging gestuurd op {0}',
			statusText: 'Reservering bevestigd!',
		},
		COMPLETED: {
			subStatusText: 'We hebben je een bevestiging gestuurd op {0}',
			statusText: 'Reservering bevestigd',
		},
		CANCELLED: {
			subStatusText: 'Reservering Geannuleerd!',
			statusText: 'Reservering Geannuleerd!',
		},
	},
	DPBPOC_TEXT: {
		PENDING:
			'Je reserveringsgegevens worden kort na aankoop naar je gemaild.',
		CANCELLED:
			'Het bedrag wordt binnen 2 tot 7 dagen ontvangen, afhankelijk van je bank.',
	},
	DBPOC_OPEN_UNTIL: 'Open tot {0}',
	/* ************** Confirmation Page ******************* */
	//productMainConfirmation.jsx

	DPCP_ALL_SET: '{0}, je bent helemaal klaar!',
	DPCP_HOW_IT_WORKS: 'Dit is hoe het werkt??',
	DPCP_HANDPICK_ACTIVIY: {
		title: 'Andere ervaringen uitgekozen voor jou',
		description: 'Omdat een van alles nooit genoeg is.',
	},

	// timesHeader.jsx
	VPTP_CHOOSE_ONE_OF_THE_BELOW: 'Kies een van de onderstaande opties',

	/* ************** Checkout Page ******************* */
	// checkoutBookButton.jsx
	CPCB_ON_REQUEST: 'OP VERZOEK',
	CPCB_PENDING: 'IN AFWACHTING',
	CPCB_CONFIRM_N_PAY: 'Bevestig & betaal',
	CPCB_COMPLETE_MY_BOOKING: 'VOLTOOI MIJN RESERVERING',
	// conceirgeOnRequest.jsx
	CPCOR_LIMITED_AVAILABILITY: {
		header: 'Kaartjes voor deze datum zijn bijna uitverkocht',
		content: {
			line1: 'Vanwege de grote vraag naar dit evenement kunt u contact opnemen met ons speciale contactcentrum via de onderstaande opties',
			line2: 'Ons vriendelijke team kan bevestigen welke kaartjes nog beschikbaar zijn en dit voor je kunnen reserveren',
			line3: 'Er is geen wachttijd als je belt',
		},
	},

	// customFields.jsx
	CPCF_EMAIL: {
		displayname: 'E-mailadres',
		prompt: 'Je bestelgegevens worden hierheen verzonden',
		confirmationPrompt: 'Gelieve je email te bevestigen',
		confirmationLabel: 'Bevestig Email',
		confirmationError: 'KOMT NIET OVEREEN',
	},

	/* ************** Review Page ******************* */
	RP_REVIEWED_IN: 'Beoordeeld in {0}',
	RP_SHOW_ALL_REVIEWS: 'Laat alle recensies zien',
	RP_REVIEWS_FOR: 'Gebruikersrecensies voor ',
	BROWSE_PRODUCT: 'Doorzoek product',
	RP_OUT_OF_FIVE: 'Uit 5',
	CPGNP_TICKETS: 'Kaartjes',

	/* ************** Header ******************* */
	HD_CHANGE_PLANS: 'Gewijzigde plannen? Geen probleem.',
	HD_FREE_CANCELLATION:
		'GRATIS annulering tot {0} voor aanvang van je ervaring',
	HD_BEST_SELLERS: 'Bestsellers',
	HD_BROWSE_BY: 'Browese door',
	HD_HEADOUT_PICKS: 'Headouts Tips',

	/* ************** Footer ******************* */
	FT_HEADOUT_EXPERIENCE:
		'Headout bouwt aan de toekomst van hoe we onze steden ervaren.',
	FT_CONTACT_EMAIL: 'Neem gerust contact op via e-mail',
	FT_BUY_GIFT: 'Cadeaubonnen',
	FT_PRIVACY_POLICY: 'Privacybeleid',
	FT_TERMS_USE: 'Gebruikersvoorwaarden',
	FT_HUB: 'Partner hub',
	FT_JOIN_HEADOUT: 'Sluit je aan bij Headout',
	FT_MADE_WITH_LOVE_IN_HEADOUT: 'Met ❤️\u00A0gemaakt over de hele 🌎',
	FT_BLOG: 'Reisblog',
	FT_SP_SUPPORT: 'Partner support',
	FT_STUDENT_GRADUATE_DISCOUNT: 'Student Beans',
	/* Section-1 */
	FT_HELP_CENTER: 'Helpcentrum',
	FT_CHAT: 'Chat met ons',
	FT_CALL: 'Bel +13478970100',
	FT_SUPPORT_MAIL: 'support@headout.com',
	/* Section-3 */
	FT_ABOUT_US: 'Over ons',
	FT_OUR_STORY: 'Over ons',
	FT_CAREERS: 'Carrière',
	FT_PRESS_MEDIA: 'Pers & media',
	FT_NEWSROOM: 'Nieuws',
	FT_COMPANY_BLOG: 'Onze blog',
	FT_TRAVEL_BLOG: 'Reisblog',
	/* Section-4 */
	FT_HUB_SUPPLY: 'Hub | Supply Partner',
	FT_EXP_PARTNERS: 'Ervaringspartners',
	FT_EXP_PROVIDERS: 'Aanbieders van ervaringen',
	FT_AFFILIATES_PORTAL: 'Aangesloten ondernemingen',
	CREATORS_AND_INFLUENCERS: 'Ontwerpers en influencers',
	CREATOR_PARTNERSHIPS: 'Samenwerkingen met influencers',

	//* ---------Common (Header/footer/extras)--------- *//
	CMN_GO_HOME: 'Ga naar Homepage',
	CMN_ABOUT_US: 'Over ons',
	CMN_SIGN_IN: 'Inloggen',
	CMN_DOWNLOAD_APP: 'Download de app',
	CMN_BACK: 'TERUG',
	CMN_AWESOME: 'Geweldig!',
	CMN_NOTIFY_YOU: 'We zullen je informeren.',
	CMN_SEE_ALL: 'Bekijk Alles',
	CMN_EDIT: 'BEWERK',
	CMN_HEADOUT_CREDITS: 'Headout Credits',
	CMN_MODIFY: 'Wijzig',
	CMN_PROMO_CODE: 'Promotiecode',
	CMN_HEADOUT_DISCOUNT: 'Headout Korting',
	CART_DISCOUNT: '10 % korting in de winkelwagen',
	CMN_HEADOUT_WALLET: 'Headout Portemonnee',
	CMN_FB_SIGN_IN: 'Log in om sneller te reserveren',
	CMN_LIVE_CHAT: 'Heb je een vraag? Live chat 24/7 met onze experts',
	CMN_NEED_HELP: 'HULP NODIG?',
	CMN_NEWLY_ARRIVED: 'Nieuw',
	CMN_LOADING: 'Laden ... ',
	CMN_UNAVAILABLE: 'Niet beschikbaar',
	FROM: 'Van',
	CMN_SAVE_UPTO_PERCENT: 'Bespaar tot {0}%',
	CMN_MORE: 'Meer',
	CMN_NOW: 'Nu',
	CMN_NOTE: 'NOTITIE:',
	CMN_PROCESSING: 'Verwerken',
	CMN_NEXT: 'VOLGENDE',
	CMN_SELECT: 'SELECTEER',
	CMN_SOLD_OUT: 'UITVERKOCHT',
	CMN_BOOK: 'RESERVEER',
	CMN_DETAILS: { view: 'Details weergeven', hide: 'Verberg gegevens' },
	CMN_COPY_LINK: 'Kopieer deze link',
	CMN_PARTNERS: 'Onze partners',
	CMN_DOWNLOAD_HEADOUT: 'Download de Headout app',
	CMN_CONTACT: {
		help: 'Help',
		text: 'Contact',
		chat: 'Chat',
		chatWithUs: 'Chat with us',
		liveChat: 'Live Chat',
		call: 'Bel {0}',
		callUs: 'Call us',
		callUsAt: 'Bel ons op {0}',
		callOurHelpline: 'Call us on our 24/7 helpline',
		email: 'Email',
		emailUs: 'Email ons',
		facebookMessenger: 'Facebook Messenger',
		whatsapp: 'WhatsApp',
	},
	CMN_NEW: 'Nieuw',
	HELP: 'Help',
	CMN_CLOSE: 'Sluit',
	PRODUCT_META_DESCRIPTION:
		"Reserveer nu je {0} {1} kaartjes! De beste prijzen en aanbiedingen voor {0}. Vind hier meer informatie, tijdstippen, recensies en foto's.",
	COLLECTIONS_SITEMAP_META_TITLE_BASE: 'Topactiviteiten op Headout',
	COLLECTIONS_SITEMAP_META_TITLE_FILTER_PAGE:
		'Topactiviteiten op Headout | {0} | pg. {1}',
	COLLECTIONS_SITEMAP_META_DESCRIPTION:
		'Ontdek en boek topactiviteiten wereldwijd op Headout. Van iconische trekpleisters tot unieke ervaringen, van items op je bucketlist tot de nieuwste shows in de stad.',
	CITIES_SITEMAP_META_TITLE_WORLD_BASE:
		'Bezoek de mooiste steden ter wereld - Headout',
	CITIES_SITEMAP_META_TITLE_FILTER_PAGE:
		'Topsteden in {0} – Headout – pg. {1}',
	CITIES_SITEMAP_META_DESCRIPTION:
		'Hier vind je de beste steden die je zeker moet bezoeken. Je volgende avontuur vol iconische bezienswaardigheden en unieke ervaringen wacht op je.',
	TICKETS: 'Kaartjes',
	TOURS: 'Tours',
	CATEGORIES: 'Categorieën',
	DEALS: 'Aanbiedingen',
	REVIEWS: { singular: 'Recensie', plural: 'Recensies' },
	SIGHTSEEING: 'Sightseeing',
	BEST_PRICE: 'Beste Prijs',
	CPGNP_GROUP_SIZE: 'Groepsgrootte',
	INVENTORY_UNAVAILABLE: {
		HEADING: 'Oh oh! We hebben een probleem',
		MESSAGE: `Sorry! Alle ervaringen op deze datum zijn uitverkocht of niet beschikbaar. Maar we hebben er wel heel veel beschikbaar op andere datums. We vragen je wel om flexibel te zijn.`,
		CTA: 'Bekijk alle datums',
	},
	INVENTORY_ALERT: {
		ALERT_HEADER: 'Deze ervaring is niet beschikbaar',
		ALERT_CONTENT:
			'We laten het je meteen weten wanneer deze tickets weer online komen.',
		BUTTON_TEXT: 'Geef me een seintje',
		INPUT_PLACEHOLDER: 'Je email',
	},
	// Download Section
	DOWNLOAD_SECTION: {
		TITLE: 'Met Headout onderweg',
		SUBTITLE:
			'Download onze mobiele app om gemakkelijker en sneller af te rekenen. We kunnen je de downloadlink sturen om meteen aan de slag te gaan!',
	},

	LANGUAGE: 'Talen',
	CURRENCY: 'Valuta',
	POPULAR_CURRENCIES: 'Populaire valuta',
	MORE_CURRENCIES: 'Meer valuta',
	SELECT_LANGUAGE: 'Taal selecteren',
	SELECT_CURRENCY: 'Valuta selecteren',

	// Search Bar
	SEARCH_BAR: {
		CTA: 'Laten we gaan',
		PLACEHOLDER: 'Zoek naar ervaringen',
		SELECT: 'Selecteer Stad',
	},
	WHERE_HEADING: 'Waar ga je heen?',

	// User Profile Page
	UPP_TABS: {
		RESERVATIONS: 'Mijn boekingen',
		CREDITS: 'Credits',
		SIGN_OUT: 'Uitloggen',
		UPCOMING_RESERVATIONS: 'Aankomende reserveringen',
		PREV_RESERVATIONS: 'Vorige reserveringen',
		UPCOMING: 'Aankomend',
		PREV: 'Vorige',
		MANAGE: 'Beheer je eerdere en aanstaande reserveringen',
		SETTINGS: 'Instellingen',
		LEGAL: 'Juridische informatie',
		FAQ_SHORT: 'Veelgestelde vragen',
		MY_ACCOUNT: 'Mijn account',
	},
	// CVR Boosters
	CVRB: {
		TRUST_ELEMENT: 'Reken veilig af en boek nu de beste prijs!',
		ONLY: 'Slechts',
		SEAT_LEFT: 'plek over!',
		SEATS_LEFT: 'plekken over!',
		SELL_OUT_SOON: 'Waarschijnlijk snel uitverkocht',
		NO_ADDITIONAL_FEE: 'Geen extra kosten',
		FREE_CANCELLATION: 'Gratis Annulering tot {0}',
		PAPER_LESS: 'Ga papierloos! Ontvang het M-Ticket op je telefoon',
		PEOPLE_WATCHING: 'andere mensen kijken hier nu naar',
		GET_TICKETS: 'KOOP KAARTJES',
	},
	RESET_PASSWORD: {
		OLD_PASSWORD: 'OUDE WACHTWOORD',
		NEW_PASSWORD: 'NIEUWE WACHTWOORD',
		CONFIRM_NEW_PASSWORD: 'BEVESTIG NIEUW WACHTWOORD',
		ERROR_TEXT: 'KOMT NIET OVEREEN',
	},

	VIEW_TICKETS: 'BEKJK KAARTJES',

	// SEATMAP_SELECT_PAGE
	SEATMAP_SELECT_PAGE: {
		CONFIRM_PAY: 'BEVESTIG & BETAAL',
		SEATS: 'PLEKKEN',
		SELECT_DATE: 'KIES DATUM',
		SELECT_SEATS: 'KIES PLEKKEN',
		TIME: 'Tijd',
		DATE: 'Datum',
	},

	// Free Tours
	FREE_TOUR_CONTENT: {
		HEADING: 'KRIJG GRATIS EEN WALKING TOUR TER WAARDE VAN {0}',
		INFORMATION:
			'Verken {0} met een gratis walking tour met gids ter waarde van {1}.' +
			'Kies simpelweg een datum en bereid je voor om de geheimen te ontdekken achter enkele van de meest populaire attracties in {2}.',
		CTA: 'NU',
		POPUP_COPY: 'KOPIEER CODE',
		MOBILE_BANNER_TITLE: 'Ontvang je gratis tour',
	},
	// Dubai Free Sim
	FREE_SIM_CONTENT: {
		HEADING: 'KRIJG GRATIS EEN SIM-KAART VAN 5 AED',
		INFORMATION:
			'Claim je gratis simkaart met een spreektijd van 5 AED terwijl je landt in Dubai bij Terminal 1 en 3!',
		CTA: 'NU',
	},
	//friendsInvite.jsx
	FI_WAIT: 'Een ogenblik geduld terwijl we je aanmelden.',
	FI_TRY: 'Problemen? Voel je vrij om contact met ons op te nemen.',
	// World Wide Search
	SEARCH_LIST_PAGE: {
		SHOW_MORE: 'Laat meer zien',
		WORLD_COLLECTION: 'Wereldwijde Collecties',
		WORLD_EXPERIENCES: 'Wereldwijde Ervaringen',
		SHOWING_RESULTS: 'Toon resultaten voor',
		NOTHING_FOUND: 'Geen resultaten gevonden voor {0}',
		NO_RESULT_FOUND: 'Geen resulaten gevonden',
		NO_RESULT_SUBTEXT:
			'We konden geen ervaringen vinden die aan je zoekopdracht voldeden.',
		GO_HOME: 'Terug naar de hoofdpagina',
	},
	// Browser not supported popup
	NOT_SUPPORTED_POPUP: {
		TITLE: 'Oh oh, deze browser wordt niet ondersteund.',
		DESC:
			'Helaas ondersteunen we deze browser niet.\n' +
			'Download de nieuwste versie van Google Chrome, Safari, Firefox of Microsoft Edge voor de beste ervaring.',
	},
	//svgTourWrapper.jsx
	SVG_FLOW_VIEW_DESC: 'je plekken bieden een onbeperkt zicht',
	//bookingSummaryCard.jsx, bookingSummarySeatmapCard.jsx
	YOU_SAVED: 'Je bespaart',
	//variantCardList.jsx
	SELECT_DATE_AND_TIME: 'Kies een datum en tijdstip',
	//singleDate.jsx
	NOT_AVAILABLE: 'Niet beschikbaar',

	//svgTourScreen.jsx
	SCREEN_TITLE: {
		DATE: 'DATUM',
		SHOWTIME: 'SHOWTIME',
		PREFERENCE: 'VOORKEUR',
		START_TIME: 'Aanvangstijd',
	},
	//bookingCardBooking.jsx
	CARD_BOOKING_TITLE: {
		BOOKING_DETAILS: 'Reserveringsgegevens',
		DATE: 'Datum',
		TIME: 'Tijd',
		SEATS: 'Plekken',
	},
	// Selector Modal
	SELECTOR_MODAL: {
		CURRENCY_CHANGE: 'Valuta gewijzigd in {0}',
		LANGUAGE_CHANGE: 'Taal gewijzigd naar {0}',
	},
	// Checkout Page
	CHECKOUT_PAGE: {
		PAY_WITH_CARD: 'Met kaart betalen',
		SELECT_PAYMENT_OPTION: 'Selecteer uw betaaloptie',
		SUBSCRIPTION_TEXT:
			"Je krijgt exclusieve toegang tot 'insider-only-deals', persoonlijke aanbiedingen en updates. Je kunt je op elk moment uitschrijven.",
		UNSUB_CHECKBOX_TEXT: {
			DEFAULT: 'Ik wil geen updates en aanbiedingen meer ontvangen',
			WHATSAPP:
				'Ik wil geen aanbiedingen en aanbevelingen per e-mail en updates via Whatsapp ontvangen',
		},
		BOOK_WITH: 'Book with ',
	},
	// Don't change the keyNames as API provides that
	SEATMAP_SEATS_SELECTION: {
		UNAVAILABLE: 'Deze plek is niet langer beschikbaar',
		SIDE_SEAT_LEFT_NOT_SELECTED:
			'Je huidige selectie laat een enkele lege plek ernaast achter. Kies een andere plek.',
		SIDE_SEAT_RIGHT_NOT_SELECTED:
			'Je huidige selectie laat een enkele lege plek ernaast achter. Kies een andere plek.',
		ERROR_MESSAGE: 'Deze selectie is niet beschikbaar. Kies een andere',
		NON_CONTINUOUS_SELECTED:
			'Selecteer aangrenzende zitplaatsen om door te gaan met boeken.',
		INVALID_QUANTITY_SELECTED:
			'De gekozen plaatsen kunnen momenteel niet worden geboekt. Kies een andere combinatie van stoelen.',
	},
	PRICE_MARKUP: {
		BUTTON_STATE: {
			APPLYING: 'Toepassen',
			APPLY: 'Pas toe',
		},
		SUCCESS_MESSAGE: 'Prijs  Markup succesvol toegepast',
		ERROR_MESSAGE: 'Prijs Markup kan niet lager zijn dan 0',
	},
	EXTRA_CHARGES: {
		SERVICE_FEE: {
			TEXT: 'Servicekosten',
			TOOLTIP_TEXT:
				'De kosten omvatten verwerkingskosten en aan aanbod gerelateerde kosten. Het helpt ons om 24/7 support te bieden en een veilige, wereldwijde marktplaats te coördineren.',
			TOOLTIP_MESSAGE:
				'De uitgaven zijn de kosten voor het verwerken van de betaling en het aanbieden van de ervaring.',
			INCL: 'incl. {0} servicekosten',
		},
	},
	// COVID-19 SANITARY ALERT
	SANITARY_ALERT: {
		TITLE: 'Jouw veiligheid is onze prioriteit',
		DESCRIPTION:
			'We hebben belangrijke stappen gezet om de hygiëne te verbeteren door inzet van ontsmettingsmiddelen voor uitgebreide en regelmatige oppervlaktereiniging. Groepen worden ook gecontroleerd om opstoppingen te voorkomen.',
		READ_MORE: 'Lees meer',
	},
	EMERGENCY_BANNER: {
		MAIN_HEADING: 'Update over COVID-19',
		SUB_HEADING:
			'600+ attracties wereldwijd zijn nu open en veilig om te bezoeken. Bekijk onze Global Travel Reopening Tracker voor meer updates.',
		READ_MORE: 'Lees meer',
	},
	FREE_CANCELLATION_BANNER: {
		CANCELLATION_BEFORE_X_HOURS:
			'Gratis annulering tot {0} uur voor aanvang van uw ervaring',
		CANCELLATION_BEFORE_X_DAYS:
			'Gratis annuleren tot {0} dagen voor aanvang van je ervaring',
		CANCELLATION_ANYTIME:
			'Gratis annulering op elk moment voor het begin van uw ervaring',
	},
	LOGIN_MODAL: {
		TITLE: 'Welkom bij Headout',
		SUBTITLE:
			'Meld je aan of registreer je voor exclusieve deals, persoonlijke aanbevelingen en nog veel meer',
		CONTINUE_BROWSING: 'Browse verder',
	},
	EMAIL_LOGIN: {
		PLACEHOLDER: 'E-mailadres',
		INPUT_ERROR: 'Voer een geldig e-mailadres in',
		INVALID: 'Ongeldig emailadres',
		FIELD_DESC: 'We sturen je een link per mail die je direct aanmeldt',
		SEND_LINK: 'Link verzenden',
		CHECK: 'Check je email!',
		EMAIL_SENT: 'Email Verstuurd',
		INSTRUCTIONS:
			'Tik om in te loggen op de knop in de e-mail die we naar {0} hebben gestuurd',
	},
	ATTRACTION_TRACKER_PAGE: {
		HEADING: 'Live status: Belangrijke Attracties over de hele Wereld',
		CONTENT: {
			TOP: 'Dit is een lijst met alle belangrijke attracties en culturele hotspots in de wereld en hun huidige status. Themaparken, musea en attracties in onder andere Japan, Australië, Italië en meer beginnen zich open te stellen met nieuwe ticketing- en veiligheidsrichtlijnen.',
			MIDDLE: 'Hoewel sommige iconische hotspots nog gesloten zijn, kunnen we niet wachten tot ze groen licht krijgen om weer te openen. En als dat het geval is, kun je er zeker van zijn dat Headout er is om je te helpen het beste ervan te ervaren.',
			END: 'Blijf tot die tijd veilig en gezond.',
		},
		OPEN_IN_NEW_TAB: 'Open in een nieuw tabblad',
		LIVE: 'Live Status Updates',
		TRACK_ATTRACTION: 'Bekijk Attractie Status',
	},
	NON_EXPERIENCE: {
		CONFIRMATION_PAGE: {
			HEADING: 'Betaling Bevestigd',
			SUB_HEADING: 'Je hebt een reservering gekocht',
		},
	},
	TOTAL_PAID: 'Totaal Betaald',
	FAQ: 'Veelgestelde vragen',
	WALLET_PAGE_BUY_CREDITS: {
		HEADING: 'Ontvang 25% bonus credits!',
		SUB_TEXT:
			'Je kunt ook Headout-credits kopen en tot 25% bonuscredits krijgen.',
		CTA_TEXT: 'Koop Nu',
		BASE_CURRENCY: 'Ter waarde van',
		VALIDITY: 'Je credits zijn 1 jaar geldig vanaf de datum van uitgifte.',
	},
	CITY_DROPDOWN: {
		DEFAULT_TEXT: 'Waarheen?',
		SEARCH_BAR: 'Zoek naar ervaringen',
		CAROUSEL_HEADING: 'Topbestemmingen',
	},
	CITY_SEARCH_PAGE: {
		HEADING: ' Waar wil je heen?',
		HEADING_MOBILE: 'Zoek ervaringen',
		SEARCH_INPUT_PLACEHOLDER: 'Vind hier je volgende avontuur',
		CLOSE_CITIES: 'Nabije bestemmingen',
		ALL_LOCATION: 'Alle bestemmingen',
		RECENT_SEARCHES: 'Recent gezocht',
		USE_MY_LOCATION: 'Gebruik mijn locatie',
		TOP_LOCATION: 'Topbestemmingen',
		EXPLORE_LOCATIONS: 'Verken alle bestemmingen',
		SEARCHING: 'Zoekende...',
	},
	HOME_PAGE: {
		CITIES_HEADING: 'Populaire steden',
	},
	HEADER: {
		MORE_ELEMENTS_SECTION: {
			AFFILIATE_LOGIN: 'Login voor aangesloten ondernemingen',
			BLOG: 'Blog',
			PARTNER: 'Partner',
			ABOUT_US: 'Over ons',
			DOWNLOAD_APP: 'Download app',
		},
	},
	SELECT_OPTION: 'Selecteer een optie',
	PLEASE_SELECT: 'Maak a.u.b. een selectie',

	COLLECTIONS_IN: 'Collecties in {0}',
	EXPERIENCES_IN: '{0} Ervaringen in {1}',
	TOP_COLLECTIONS_IN: 'Topcollecties in {0}',
	TOP_COLLECTIONS: 'Topcollecties',

	DOWNLOAD_APPS: {
		TITLE: 'De wereld binnen handbereik',
		SUB_HEADING:
			'Download de Headout-app om tickets te ontvangen op je mobiel en toegang te krijgen tot app-only deals. Ontdekken loont zich!',
	},
	ALL_CATEGORIES: 'Alle categorieën',
	VIEW_ALL: 'Bekijk alles',
	COLLECTIONS_PAGE: {
		TOP_EXPERIENCES: 'Topervaringen',
		COMPARISON_TABLE: {
			SELECT_DATE: 'Selecteer een datum',
			DURATION: 'Duur',
			FLEXIBLE_DURATION: 'Flexibel',
			INCLUSIONS: 'Inclusief',
			MORE_DETAILS: 'Meer details',
			FREE_CANCELLATION: {
				HEADING: 'Gratis annuleren',
				NO_CANCELLATION:
					'Dit ticket kan niet worden geannuleerd, maar kan op verzoek worden verplaatst',
				PARTIAL_CANCELLATION:
					'Je kunt tot {0} uur van tevoren annuleren voor een volledige terugbetaling.',
				FULL_CANCELLATION:
					'Annuleren kan op elk moment voor de tour begint.',
			},
			MORE_INCLUSIONS: 'Meer inclusies',
			LESS_INCLUSIONS: 'Minder inclusies',
			NEXT_AVAILABLE: 'Volgende beschikbare optie',
		},
		PINNED_CARD_READ_MORE: 'Meer info over de ervaring',
	},
	TOP_ATTRACTION: {
		GLOBAL: 'Top attracties en bezienswaardigheden',
		CITY: 'Top dingen om te doen in de {0}',
		NO_CITY: 'Topactiviteiten',
	},
	PLACES_TO_VISIT: {
		NAME: 'Bezienswaardigheden',
		TITLE: 'Bezienswaardigheden in {0}',
		SLUG: 'bezienswaardigheden',
	},
	THINGS_TO_DO: {
		CITY: 'Zoek op thema',
	},
	CATEGORY_PAGE: {
		RESET: 'Reset',
		ALL: 'alle',
		FILTER: 'filters',
		APPLY: 'Pas toe',
		CATEGORIES_CITY: 'Categorieën in {0}',
		CATEGORIES_GLOBAL: 'Categorieën wereldwijd',
		WORLDWIDE: 'Wereldwijd',
		NUMBERS_OF_EXPERIENCES: '{0} ervaringen',
		NUMBERS_OF_EXPERIENCE: '{0} ervaring',
		NO_RESULTS_FOUND: 'Geen resultaten gevonden',
		ALL_CATEGORIES: 'Alle categorieën',
		MIN_PRICE: 'Minimale prijs',
		MAX_PRICE: 'Maximale prijs',
	},
	SHOW_MORE: 'Toon meer',
	COLLAPSE_ALL: 'Verberg alles',
	BREADCRUMB_HOME: 'Thuis',
	WORLDWIDE: 'Wereldwijd',
	NEARBY_DESTINATION: 'Bestemmingen in de buurt',
	IN: 'in',
	PAYMENT_METHOD: {
		CARD: 'Creditcard of betaalpas',
	},

	// Wishlist
	MY_WISHLIST_SINGULAR: 'Mijn wenslijst',
	MY_WISHLIST_PLURAL: 'Mijn wenslijsten',
	LISTING_SINGULAR: '{0} lijst',
	LISTING_PLURAL: '{0} lijsten',
	WISHLIST_CREATE_NEW: 'Maak een nieuwe wenslijst',
	WISHLIST_CREATE_BUTTON: 'Maak',
	EXPLORE_MORE: 'ONTDEK MEER',
	WISHLIST_EMPTY_WISHLIST:
		'Oeps! Het lijkt erop dat je vergeten bent om je wenslijst in te vullen.',
	// Wishlist toast notifs
	WISHLIST_TOAST_NEW_LIST: 'Nieuwe wenslijst gemaakt',
	WISHLIST_TOAST_ADDED_TO_LIST: 'Toegevoegd aan wenslijst',
	WISHLIST_TOAST_REMOVED_FROM_LIST: 'Verwijderd van wenslijst',
	ADD_TO_WISHLIST: 'Voeg toe aan verlanglijstje',
	// product page
	WISHLIST_BTN_SAVED: 'bespaard',
	WISHLIST_BTN_SAVE: 'Bewaar',

	// Loading spinner
	LOADING: 'Laden...',
	// Welcome toast
	WELCOME_TOAST: 'Welkom {0}', // {0} -> user's name
	//collection page/footer
	PLUS_MORE: '+{0} meer',
	MORE: 'meer',

	ALL_DATES: 'Alle datums',
	TODAY: 'Vandaag',
	TOMORROW: 'Morgen',

	AVAILABLE_ONLY_ON_DATE: 'Deze ervaring is alleen beschikbaar op deze datum',
	AVAILABLE_ONLY_ON_TIME:
		'Deze ervaring is alleen beschikbaar op dit tijdstip',
	AVAILABLE_ONLY_IN_LANGUAGE: 'Deze rondleiding is alleen beschikbaar in het',
	AVAILABLE_ONLY_ON_DATE_TIME:
		'Deze ervaring is alleen beschikbaar op deze datum en tijd',
	SHOW_TIMINGS: 'Showtijden',
	PART_ONE: 'Deel 1',
	PART_TWO: 'Deel 2',
	DURATION: 'Duur',
	TWO_PART_SHOW: {
		SELECTED_SEATS_DESCRIPTION:
			'De gekozen zitplaatsen gelden voor beide delen van de voorstelling',
		PLAY_INFO: 'Deze voorstelling bestaat uit twee delen',
	},
	UNAVAILABLE_ON_DATE: 'Niet beschikbaar op deze datum',
	SELECT_TICKET: 'Kies ticket',
	PROCEED_TO_PAYMENT: 'Ga verder naar betalen',
	HERE: 'Hier',
	SELECT_TICKET_TYPE: 'Selecteer je type ticket',
	ITINERARY_ID: 'Code reisroute',
	SELECT_PREFERRED_DATE: 'Kies je gewenste datum',
	SELECT_PREFERRED_TIME: 'Kies je gewenste tijd',
	SELECT_PREFERRED_LANGUAGE: 'Kies je taal',

	CHOOSE_LANGUAGE: 'Kies een taal',
	CHOOSE_OPTION: 'Choose option',
	SINGLE_TIME: 'Tijd',
	SELECT_TIME: 'Selecteer tijd',
	GROUP_PRICE_DISPLAYED: 'De weergegeven prijs is het totaal voor de groep',
	GROUP_OF: 'Groep van {0}',
	ENTER_DETAILS: 'Voer de gegevens in',
	PRIMARY_GUEST: 'Hoofdgast',
	LEAD_GUEST: 'Hoofdgast',
	GUEST_NUMBER: 'Gast {0}',
	NUMBER_OF_HOURS: '{0} uren',
	SHOW_ALL: 'Show all',
	SELECTED: 'Geselecteerd',
	NEXT_AVAILABLE: 'Volgende beschikbaar op',
	PREV_AVAILABLE: 'Eerstvolgende beschikbaarheidsdatum:',

	// Long Form Content
	LFC_FALLBACK_SUFFIX: '{0} Gids',

	BOOSTERS: {
		COMBO: 'Combo',
		SELLING_OUT_FAST: 'Snel uitverkocht',
	},
	CHECKOUT_INACTIVITY_DESCRIPTION:
		"We're holding your tickets for the next {0}",

	REQUEST_TIMEOUT_TRY_AGAIN:
		'Aanvraag duurde te lang. Probeer het over enige tijd nog eens.',

	// Choose Alternative Slots
	CHOOSE_ALTERNATIVE: {
		INVALID_LINK:
			'Looks like this link is invalid.\n' +
			'Please reply back to the original email with slots that work for you.',

		PLEASE_SELECT_VALID_SLOT: 'Selecteer een geldig slot',
		SLOT_UPDATED_SUCCESS:
			'Het slot is succesvol bijgewerkt. U zou uw tickets binnenkort moeten ontvangen.',
	},

	PAGE_NO_UI: '— Pagina {0}',
	PAGE_NO_META: ' (Pagina {0})',

	BANNER: {
		HEADING: 'Het beste wat de wereld te bieden heeft wacht op je.',
		SUBHEADING:
			'Vind uitzonderlijke real-life ervaringen samengesteld door experts. Krijg last minute kortingen, bespaar geld met cashback en nog veel meer.',
	},
	BANNER_CITY: {
		HEADING: 'De beste ervaringen in {0} wachten op jou',
		VIDEO_HEADING: 'Ontdek de leukste bezienswaardigheden in {0}',
		SUB_HEADING:
			'Ontdek de beste aanbiedingen in {0}, samengesteld door experts. Ontvang last-minute kortingen, directe tickets, cashback en nog veel meer.',
	},

	COMBO_OF: 'Combinatie van {0}',
	PLAN_YOUR_COMBO: 'Plan Je Combo',
	WHO_ALL: 'Wie komt er allemaal?',
	WHAT_TIME: 'Welk tijdstip prefereer je?',
	COMBO_SUMMARY: 'Your Combo Summary',
	PAYMENT_VERIFICATION_FAILED: 'Payment Verification Failed',
	SELECT_DATE_TO_PROCEED: 'Kies een datum om verder te gaan',
	SELECT_DATE: 'Kies een datum',

	// Cancellation page
	CANCELLATION_CONFIRMATION_TEXT:
		'Bevestig of je wilt annuleren en je geld terug wilt krijgen.',
	CANCELLATION_BUTTON_TEXT: 'Boeking annuleren',
	CANCELLATION_CONFIRMED_TEXT:
		'Je boeking is geannuleerd. Je ontvangt een e-mail ter bevestiging van de terugbetaling in de komende 30 minuten.',

	EARLIER_DATE_UNAVAILABLE: 'De datum die je eerder koos is niet beschikbaar',
	THINGS_TO_DO_IN_CITY: 'Dingen om te doen in {0}',
	CITY_TOURIST_ATTRACTIONS: 'Toeristische attracties in {0}',
	TOP_EXPERIENCES_IN_CITY: 'De beste ervaringen in {0}',
	TOURIST_ATTRACTIONS: 'Toeristische attracties',
	IMPORTANT_INFORMATION: 'Belangrijke informatie',
	POPULAR_THINGS_TO_DO: 'Populaire ervaringen',

	PAYMENT_FAILURE_ERROR_MESSAGES: {
		'PAY-0700':
			'Er is een onbekende fout opgetreden met de betalingsgateway',
		'PAY-0701': 'Kaart niet gevonden, probeer een andere kaart',
		'PAY-0740':
			'Uw bank heeft deze transactie geweigerd. Dit kan gebeuren wanneer u reist of wanneer u meer uitgeeft dan normaal. Neem contact op met uw bank om de transactie te bevestigen of gebruik een andere kaart.',
		'PAY-0741':
			'Uw kaart is niet geconfigureerd voor deze transactie. Bel uw bank om de transactie te bevestigen of gebruik een andere kaart.',
		'PAY-0742':
			'Uw kaart heeft niet voldoende saldo. Gebruik een andere kaart.',
		'PAY-0743':
			'CVV-nummer was onjuist. Probeer het opnieuw met het juiste nummer.',
		'PAY-0744':
			'Uw kaartgegevens zijn ongeldig. Probeer het opnieuw of gebruik een andere kaart.',
		'PAY-0745':
			'Volgens uw bank heeft u de opnamelimiet voor deze kaart overschreden. Probeer het met een andere kaart.',
		'PAY-0746':
			'Uw bank heeft deze transactie geweigerd. Dit kan gebeuren wanneer u reist of wanneer u meer uitgeeft dan normaal. Neem contact op met uw bank om de transactie te bevestigen of gebruik een andere kaart.',
		'PAY-0752':
			'Je gebruikt een oudere versie van de app. Werk de app bij of ga naar www.headout.com om je tickets te boeken.',
		'PAY-0753':
			'Betaling mislukt: het emailadres dat voor deze boeking is gebruikt, kan door onze betalingsgateway op de zwarte lijst worden gezet. Probeer het opnieuw met een ander emailadres.',
		'PAY-0300': 'Valuta niet ondersteund.',
	},

	INVALID_CARD_DETAILS: 'Ongeldige kaartgegevens',
	TRANSACTION_PROCESSING: 'We zijn je transactie aan het verwerken.',
	DO_NOT_REFRESH: 'Sluit of ververs deze pagina a.u.b. niet.',
	TRANSACTION_FAILED: 'Transactie mislukt',
	RETRY: 'Opnieuw proberen',
	FAILED_PAYMENT_RETRY:
		'Probeer het opnieuw of kies een andere betaalmethode om je boeking te voltooien.',
	PAYMENT_FAILED_RETRY:
		'Betaling mislukt, probeer het opnieuw of gebruik een andere methode.',
	THREE_DS_FAILURE:
		'Probeer het opnieuw of kies een andere betaalmethode om je boeking te voltooien.',

	MUST_DO_THINGS_IN_CITY: 'Niet te missen in {0}',
	SEE_TICKETS: 'Zie tickets',
	PARTNERS_SECTION_HEADING: 'We werken samen met de beste partners',
	CANCELLATION_POLICY_HEADING: 'Annuleringsbeleid',
	CANCELLATION_POLICY: {
		HEADING: 'Wijzigingsbeleid',
		NON_CANCELLABLE_NON_RESCHEDULABLE:
			'Deze tickets kunnen niet geannuleerd of verschoven worden.',
		VALID_UNTIL_DATE:
			'Deze tickets kunnen niet geannuleerd worden. Je kunt ze echter op elk moment gebruiken tot {0}.',
		VALID_WITHIN_NEXT_DAYS:
			'Deze tickets kunnen niet geannuleerd worden. Je kunt ze echter op elk moment binnen de komende {0} dagen gebruiken.',
		VALID_WITHIN_NEXT_MONTHS:
			'Deze tickets kunnen niet geannuleerd worden. Je kunt ze echter op elk moment binnen de komende {0} maanden gebruiken.',
		EXTENDED_BUT_UNKNOWN_VALIDITY:
			'Deze tickets kunnen niet geannuleerd worden. Ze zijn echter voor een langere periode geldig.',
		NON_CANCELLABLE_BUT_RESCHEDULABLE:
			'Deze tickets kunnen niet geannuleerd worden. Ze kunnen echter verschoven worden tot {0} uur voor de belevenis begint.',
		CANCELLABLE_HOURS:
			'Je annuleert deze tickets tot {0} uur voor de belevenis begint en krijgt een volledige terugbetaling.',
		CANCELLABLE_DAYS:
			'Je kunt deze tickets tot {0} dagen voor het begin van de ervaring annuleren en een volledige terugbetaling krijgen.',
		CANCELLABLE_UNTIL_DATE: 'Je kunt gratis annuleren tot {0} op {1}.',
		NON_REFUNDABLE_TICKETS: 'Strikte annulering',
		NON_CANCELLABLE_BUT_RESCHEDULABLE_BEFORE_TIME:
			'Deze tickets kunnen niet geannuleerd worden. Ze kunnen echter verplaatst worden vóór {0} plaatselijke tijd op {1}.',
		CANCELLABLE_UNTIL_TIME:
			'Je kunt gratis opzeggen tot {0} plaatselijke tijd op {1}.',
	},
	VALIDITY: {
		HEADING: 'Geldigheid ticket',
		UNTIL_DATE: 'Deze tickets zijn geldig tot {0}.',
		UNTIL_DAYS_FROM_PURCHASE:
			'Deze tickets zijn geldig gedurende {0} dagen vanaf de datum van aankoop.',
		UNTIL_MONTHS_FROM_PURCHASE:
			'Deze tickets zijn geldig voor {0} maanden vanaf de datum van aankoop.',
		EXTENDED_BUT_UNKNOWN_VALIDITY:
			'Deze tickets zijn geldig voor een langere duur. De precieze details staan op het ticket.',
		NO_EXTENDED_VALIDITY:
			'Deze tickets zijn uitsluitend geldig voor de gekozen datum en tijd.',
		VALID_UNTIL: 'Geldig tot: {0}',
		VALID_FOR_MONTHS: 'Geldig voor: {0} maanden',
		VALID_FOR_DAYS: 'Geldig voor: {0} dagen',
	},
	NEARBY_CITIES_TO_EXPLORE: 'Steden in de buurt om te verkennen',
	PAYPAL: {
		PAY_WITH: 'Betaal met',
	},
	SIMILAR_EXPERIENCES: 'Soortgelijke ervaringen die je leuk zou vinden',
	NUMBER_OF_PAYMENT_METHODS: '{0} opties beschikbaar',
	SELECT_PAYMENT_METHOD: 'Selecteer een betaalmethode om verder te gaan.',

	RESCHEDULE_PAGE: {
		RESCHEDULE_IN_PROGRESS: 'Wijziging in uitvoering',
		RESCHEDULE_IN_PROGRESS_PARAGRAPH:
			'Ons reserveringsteam is ermee bezig. Verwacht een update binnen een uur. Dit zijn je gevraagde wijzigingen:',
		RESCHEDULE_SHEET_CTA: 'Oké',
	},
	// ****************** Voucher Page ************************
	VOUCHER: {
		DUMMY_CALLOUT_COPY:
			'Dit ticket is alleen voor interne testdoeleinden. Niet beschikbaar voor gebruik.',
		BOOKING_ID: 'Bestellings-ID',
		DOWNLOAD_AND_SHOW: 'Download je ticket en laat het zien',
		YOUR_TICKET: 'Jouw ticket',
		CONFIRMATION_NUMBER: 'Laat bevestigingsnummer zien',
		SCAN_TICKETS: 'Scan Tickets',
		DOWNLOAD_TICKETS: 'Download ticket',
		CLAIM_TICKETS: 'Tickets ontvangen',
		ACCESS_TRACKING_LINK: 'Toegang tot trackinglink',
		TRACKING_LINK: 'Volglink',
		ACCESS_DRIVER_AND_RIDE_DETAILS:
			'Hier krijgt u toegang tot de details van de chauffeur en informatie over de ontmoetingsplaats.',
		DOWNLOAD_AND_SHOW_PARAGRAPH: 'Download en laat tickets op locatie zien',
		ESCORTED_ENTRY_CALLOUT: {
			TITLE: 'Belangrijk',
			PARAGRAPH:
				'Ga zodra je aankomt naar je ontmoetingspunt, niet naar de locatie. Je plaatselijke host neemt het daarna over! Scroll voor meer informatie over de ontmoetingsplaats.',
		},
		EXCHANGE_TICKET_NOTE:
			'Wissel deze voucher in bij de locatie om fysieke tickets op te halen.',
		BOOKING_DETAILS: 'Details boeking',
		IMPORTANT_INSTRUCTIONS: 'Important Instructions',
		CANCELLATION_POLICY: 'Annuleringsbeleid',
		NEED_HELP: 'Hulp nodig?',
		VISIT_HELP_PAGE: 'Bezoek onze hulp pagina',
		URGENT_CALLS: 'Heb je een probleem? Bel ons 24x7',
		SCAN_CODES: 'Scan Codes',
		GRID: {
			PURCHASED_BY: 'Gekocht door',
			GUEST: 'Gasten',
			SEATS: 'Zitplaatsen',
			TIME: 'Tijd',
			EXPERIENCE_DATE: 'Datum van ervaring',
			DURATION: 'duurt',
			START_TIME: 'Starttijd',
			CLOSING_TIME: 'Sluitingstijd',
			OPENING_TIME: 'Openingstijd',
			END_TIME: 'Eindtijd',
			VALID_UNTIL: 'Geldig tot',
			LOCATION_REACH_HERE: 'Locatie (Hier bekijken)',
			PICKUP_LOCATION: 'Ophaallocatie',
			DIRECTIONS: 'Routebeschrijving',
			LOCAL_PARTNER_DETAILS: 'Lokale partner details',
			PARTNER_REF_NUMBER: 'Partner referentie nummer',
		},
		COMMON_HELP_NOTE:
			'Let op: als je vragen hebt over deze activiteit of vragen over je reservering, bezoek dan ons',
		COMMON_HELP_CENTER: 'Hulpcentrum.',
		PENDING: {
			EVENT_DETAILS: 'Eventinformatie',
			STATUS_PENDING: 'Status: In afwachting',
			RESERVATION_UNDER_PROGRESS:
				'De reservering wordt verwerkt. Je kaartjes worden binnenkort naar je mail gestuurd.',
			KINDLY_REFRESH: 'Refresh deze pagina om je kaartjes te zien.',
		},
		PSEUDO_OPEN_DATED: {
			HEADING: 'Boek een tijdslot voor uw bezoek',
			RESERVE_MESSAGE: {
				FIRST_HALF: 'om uw voorkeursslots te reserveren ten minste',
				HOURS_BEFORE: 'uur voorafgaand aan',
				SECOND_HALF: 'uw geplande bezoek.',
			},
			CHECK_SLOT_MESSAGE: 'om de beschikbare slots te controleren.',
			CLICK_HERE: 'Klik hier',
		},
		CANCEL_RESERVATION_PENDING: 'Je reservering is geannuleerd',
		TICKET_PAX_COUNT: 'Ticket {0} van {1}',
		PURCHASE_DATE: 'Aankoopdatum',
		DISCLAIMER_HEADING: 'Disclaimer',
		PRICE: 'Prijs',
		DISCLAIMER_PARAGRAPH: `Dit ticket geeft één persoon toegang tot het (de) hierboven aangegeven park(en) of evenement.  Het is alleen geldig voor de aangegeven datum of data.
		Een ticket zonder datum garandeert geen toegang tot het/de park(en) in het geval dat het park op die dag overvol is.
		De persoon is verantwoordelijk voor het naleven van het reglement van elke zone dat bij de ingang is opgehangen.
		Het is verboden om het ticket door te verkopen, tenzij hiervoor toestemming is gegeven.
		Bovendien mogen de tickets, tenzij anders overeengekomen, niet worden aangeboden of gebruikt voor reclame- of promotiedoeleinden, d.w.z. loterijgebruik.
		Een ticket zonder serienummer van Disneyland® Paris is ongeldig.
		EURO DISNEY ASSOCIÉS S.A.S. - SIREN 397471822 - RCS MEAUX - €2.875.978.999,40 - Licenties L-D-2019-335, L-R-2022-678, 681, 684, 686, 689, 695,696, 700, 702, 707, 712, 725, 730, 731 en 4484, L-D-2022-3405, 3420, 3421, 3422 en 3454.`,
	},
	BROWSE_BY_THEMES: {
		CATEGORY_SUB_IN_CITY: '{0} in {1}',
		VIEW_ALL_CATEGORY: 'Laat alle {0} zien',
		VIEW_ALL_CATEGORY_SUB_IN_CITY: 'Bekijk alle {0} in {1}',
	},
	// ****************** Vox Audio Guide Help Page ************************
	HOW_TO_ACCESS_AUDIO_GUIDE: 'Hoe krijg je toegang tot de audiogids?',
	FOLLOW_INSTRUCTIONS:
		'Volg deze instructies om toegang te krijgen tot de audiogidsen',
	STAP: 'Stap',
	NUMERIC_ONE: '1',
	INSTALL_OUR_APP: 'De app installeren',
	INSTALL_OUR_APP_DESC:
		'Download en installeer de Headout-app op je smartphone.',
	NUMERIC_TWO: '2',
	GO_TO_ACCOUNT_PAGE: 'Toegang tot je account',
	GO_TO_ACCOUNT_PAGE_DESC:
		'Klik op het accounticoontje in de navigatiebalk van de app.',
	NUMERIC_THREE: '3',
	LOGIN_TO_ACCOUNT: 'Inloggen op je account',
	LOGIN_TO_ACCOUNT_DESC:
		'Gebruik het e-mailadres dat aan je boeking is gekoppeld om in te loggen.',
	NUMERIC_FOUR: '4',
	GO_TO_AUDIO_GUIDE: 'Toegang tot audiogidsen',
	GO_TO_AUDIO_GUIDE_DESC: `Ga in het accountscherm en kies 'Audiogidsen' in het menu.`,
	NUMERIC_FIVE: '5',
	START_THE_GUIDE: 'Gids starten',
	START_THE_GUIDE_DESC:
		'Zoek je geboekte ervaring en druk op de knop `audiogids afspelen`',
	HAPPY_HEADOUTING: 'Happy Headouting💜',
	WE_HOPE_YOU_ENJOY_EXPERIENCE:
		'We hopen dat je geniet van je ervaring met ons. Tot weerziens!',
	BOOK_NOW_GO_LATER_BANNER: {
		HEADER: 'Wij houden van flexibiliteit',
		DESCRIPTION: {
			WITHOUT_VALIDITY:
				'Boek in alle vrijheid zonder een datum te hoeven kiezen',
			WITH_VALIDITY:
				'De ervaring kan op elk moment op of voor deze datum worden gedaan',
			TRAVEL_BEFORE: 'Te gebruiken tot:',
		},
	},
	B1G1: 'Buy 1 Get 1 Free',

	LESS_IS_MORE_TITLE: 'Het allerbeste',
	LESS_IS_MORE_TEXT:
		'Bij Headout vind je alleen het beste. Laat het harde werk aan ons over.',
	GREED_IS_GOOD_TITLE: 'We denken aan je portemonnee',
	GREED_IS_GOOD_TEXT:
		'Naast kwaliteit ook de laagste prijzen, last-minute beschikbaarheid en 24/7 ondersteuning.',
	WE_DONT_JUDGE_TITLE: 'Prikkel je zintuigen',
	WE_DONT_JUDGE_TEXT:
		'Apart of mainstream, tour of show, spel of museum - voor ieder wat wils.',
	NO_PAIN_ONLY_GAIN_TITLE: 'Geen pijn, enkel gewin',
	NO_PAIN_ONLY_GAIN_TEXT:
		'Vond je het niet leuk? Geld terug. Niet verwaand, gewoon zelfzeker.',
	HOME_PAGE_BANNER_HEADING:
		"'s Werelds beste ervaringen speciaal voor jou samengesteld",
	SEARCH_RESULTS: 'Zoekresultaten',
	SEE_MORE_RESULTS_FOR: 'Meer resultaten voor',
	SPECIAL_OFFER: 'Speciale aanbieding',
	REVIEW_LOC: {
		VIEW_ORIGINAL: 'Bekijk originele review in het {0}',
		VIEW_ORIGINAL_NO_LANG:
			'Deze review is vertaald. Toon originele review.',
		TRANSLATE: 'Vertaal review in het {0}',
		LANGUAGES: {
			EN: 'engels',
			ES: 'spaans',
			FR: 'frans',
			IT: 'italiaans',
			DE: 'duits',
			PT: 'portugees',
			NL: 'nederlands',
		},
	},
	CONTINUE: 'Ga verder',
	PICK_ANOTHER_DATE: 'Kies een andere datum',
	LIVE_PRICE: {
		PRICE_DECREASE: {
			TITLE: 'Gefeliciteerd, je hebt zojuist een extra {0} bespaard! 🎉',
			SUB_TEXT:
				'De prijs voor deze ervaring is gedaald. Geniet van de korting en bedankt voor je boeking.',
		},
		PRICE_INCREASE: {
			TITLE: 'Let op! De prijs van de ervaring is veranderd.',
			SUB_TEXT:
				'De prijs is verhoogd met {0}. Soms veranderen lokale partners de prijzen op het laatste moment, maar dit is nog steeds de laagste prijs voor de datum en tijd die je hebt gekozen.',
		},
		DISCLAIMER: {
			TITLE: 'Dynamische prijzen',
			DESCRIPTION:
				'De prijzen voor deze ervaring kunnen op het moment van boeken veranderen als gevolg van last-minutewijzigingen door de lokale partner.',
		},
	},
	COMBO_UPSELL: {
		SCREEN_TITLE: 'Boek samen en krijg tot',
		SCREEN_TITLE_OFF_PERCENT: '{0}% korting',
		SCREEN_SUBTEXT:
			'Ben je een reis naar {0} aan het plannen? Kies uit de volgende ervaringen om meer herinneringen te creëren en aantrekkelijke kortingen vrij te spelen.',
		PRODUCT_MORE_DETAILS: 'Meer details',
		SELECT_A_DATE: 'Kies een datum',
		SELECT_A_TIME: 'Kies een tijdstip',
		SELECT_PAX: 'Kies het aantal personen',
		OFF_WITH_PERCENT: '{0}% KORTING',
		RATINGS_TEXT: '{0} Waarderingen',
		UPGRADE: 'Upgrade je ervaring',
		CTA: {
			PROCEED_TO_CHECKOUT: 'Bevestigen en betalen',
			SKIP: 'Sla over',
			SELECT_PRODUCT: 'Kies ervaring',
			OKAY: 'Oké',
			CONFIRM_TIME: 'Bevestig tijdstip',
			CONFIRM_PAX: 'Bevestig aantal personen',
		},
		FARE_BREAKUP: 'Prijsgegevens',
		MORE_DETAILS: 'Meer tonen',
		PROCEED_TO_CHECKOUT: 'Ga verder naar afrekenen',
		FAILED_TO_LOAD: 'De pagina kan niet worden geladen',
		TRY_AGAIN:
			'Probeer het opnieuw of neem contact op met ons ondersteuningsteam.',
		UH_OH: 'Oeps',
		INTERNET_DISCONNECTED:
			'Je lijkt niet verbonden te zijn met het internet.',
		TRY_AGAIN_CTA: 'Probeer het opnieuw',
		CONFIRM_SELECTION: 'Bevestig keuze',
		TOTAL: 'Totaal',
		ERROR_MSGS: {
			ALL_MISSING: 'Kies datum, tijd en aantal gasten om door te gaan',
			DATE_AND_PAX_MISSING:
				'Kies datum en aantal gasten om verder te gaan',
			TIME_AND_PAX_MISSING: 'Kies tijd en aantal gasten om door te gaan',
			PAX_MISSING: 'Kies het aantal gasten om door te gaan',
		},
		SELECT_PRODUCT: 'Kies ervaring',
		OKAY: 'Begrepen',
		WHO_COMING: 'Kies het aantal gasten',
		PRICE_BREAKUP: 'Overzicht prijzen',
	},
	SEAT_SELECTION: 'Stoelkeuze',
	TRAVELER_MEDIA: 'Snapshots van onze gasten',
	LTT: {
		SELECT_TIME: 'Kies een tijdstip',
		AVAILABLE_TIME: 'Beschikbare tijden',
		EXPERIENCE_AVAILABLE_ONLY_AT:
			'Deze ervaring is alleen beschikbaar tijdens de volgende uren',
		TWO_PART_SHOW: 'Voorstelling in twee delen',
		INTERVAL: 'Pauze',
		EDIT: 'Wijziging',
		CLEAR_ALL: 'Alles verwijderen',
		SELECTION_CLEARED: 'Verwijderd',
		UNDO: 'Annuleren',
		TOTAL: 'Totaal',
		VIEW_SELECTED_SEATS: 'Gekozen plaatsen weergeven',
		BACK_TO_SEATMAP: 'Terug naar zitplaatsoverzicht',
		SEATS_SELECTED: {
			SINGLE: '{0} gekozen plaats',
			PLURAL: '{0} gekozen plaatsen',
		},
		SESSION_EXPIRED: {
			HEADING: 'Oeps! Sessie verlopen.',
			SUBTEXT:
				'Misschien heb je meer tijd nodig om je keuze te bevestigen. Kies opnieuw zitplaatsen om door te gaan met je boeking.',
			CTA: 'Kies opnieuw de zitplaatsen',
		},
	},
	REVIEW_SECTION: {
		HEADING: 'Miljoenen zijn dol op Headout',
	},
	PERSONA_AFFINITY: {
		SECTION_HEADING: '{0}, op jouw manier',
	},
	USE_COUPON_CODE: 'GEBRUIK KORTINGSCODE',
	MINIMUM_10_OFF: 'Minstens 10% korting als je boekt via de Headout-app',
	SCAN_ME: 'Scan me',
	BOOK_IN_APP: 'Boek in de app',
	APP_PAGE: {
		CITY_LINE: 'Je tickets voor de {0} belevenis wachten op je!',
		DOWNLOAD_APP_TO_ACCESS_TICKETS:
			'Download de app om nu toegang te krijgen tot je tickets.',
		ACCESS_TICKET_OFFLINE: 'Offline toegang tot je ticket',
		SCAN_TO_DOWNLOAD: 'Scannen om te downloaden',
		GET_REAL_TIME_INFO: 'Ontvang onderweg real-time updates',
		GET_APP_ONLY_DEALS: 'Krijg exclusieve app-only deals',
		AVAILABLE_ON: 'Beschikbaar op',
	},
	// select page revamp
	SELECT_PAGE_REVAMP: {
		SELECT_DATE: 'Keuze',
		MORE_DETAILS: 'Meer details',
		PHOTO_GALLERY: 'Fotogalerij',
		GOT_IT: 'Begrepen',
		HEADOUT_GALLERY: 'Headout galerij',
		GUEST_SNAPSHOTS: 'Kiekjes van gasten',
	},
	LIVE_INVENTORY: {
		SLOT_UNAVAILABLE: 'Dit tijdslot is niet langer beschikbaar',
		DIFFERENT_SLOT: 'Kies een ander tijdslot',
		CTA: 'Boek een ander tijdslot',
	},
	GUIDED_TOUR_POPUP: {
		LEVEL_UP_ALT: 'Bespaar {0} en neem een gids mee',
		LEVEL_UP: 'Upgrade naar een rondleiding voor {0} extra',
		DETAIL: 'Ga op weg naar een unieke ervaring. Onze zorgvuldig uitgekozen deskundige gidsen zorgen voor een onvergetelijk en ontspannen uitje met geweldige verhalen, tips, snelle toegang en meer.',
		ERROR: {
			VARIANT_NOT_SELECTED: 'Kies een taal om verder te gaan.',
			TIME_NOT_SELECTED: 'Kies een starttijd om verder te gaan.',
			DATE_CHANGED_AUTOMATICALLY: 'De datum is bijgewerkt tot {0}',
		},
		CTA: {
			SKIP: 'Ik sla over',
			PROCEED: 'Ga verder',
			INCLUSIONS_CTA: 'Bekijk wat er is inbegrepen',
		},
		HEAR_FROM_OUR_GUESTS: 'Onze gasten zeggen',
		GUIDED_TOUR_REVIEWS: [
			'Onze gids Angela was geweldig en had veel kennis van de locatie',
			'De gids beantwoordde graag vragen over de tour',
			'Onze gids was geweldig en ze gaf ons zelfs een geweldige lunchaanbeveling',
			'De organisatie en onze gids maakten de ervaring zeer aangenaam',
			'Veel leerzame inhoud, ik zal het zeker nog eens doen met mijn kinderen',
			'De tour was goed georganiseerd en had precies de juiste tijdsduur',
			'Goede gids en goede organisatie! Zal aanraden!!!',
			'De leuke weetjes van onze gids hielden ons allemaal bezig en geïnteresseerd',
			'De tour ging in een goed tempo en voelde niet gehaast',
			'Onze gids Maria wist plekken te bemachtigen voor ons beste uitkijkpunt',
			'Onze gids heeft ons bezoek meer verrijkt dan we zelf hadden kunnen doen',
			'',
			'',
			'',
		],
	},
	COOKIE_BANNER: {
		DESKTOP:
			'Headout gebruikt cookies om je een betere gebruikerservaring te bieden.',
		MOBILE: 'Wij gebruiken cookies.',
		LEARN_MORE: 'Meer info',
	},
	SEARCHBAR_TEXTS: {
		SEARCH_FOR: 'Zoeken:',
		EXPERIENCES_AND_CITIES: 'ervaringen en steden',
		BURJ_KHALIFA: 'Burj Khalifa',
		DUBAI: 'Dubái',
		VATICAN_MUSEUMS: 'Vaticaanse Musea',
		ROME: 'Rome',
		EIFFEl_TOWER: 'Eiffeltoren',
		PARIS: 'Parijs',
	},
	TOP_100: 'Top 100',
	ASIA: 'Azië',
	AFRICA: 'Afrika',
	EUROPE: 'Europa',
	NORTH_AMERICA: 'Noord-Amerika',
	SOUTH_AMERICA: 'Zuid-Amerika',
	OCEANIA: 'Oceanië',
	DISCOVER_ALL_CITIES_WORLDWIDE: 'Ontdek alle steden wereldwijd ',
	DISCOVER_TOP_THINGS_WORLDWIDE:
		'Ontdek de leukste dingen om te doen wereldwijd',
	BROADWAY_SELECT: {
		HEADERS: {
			DATUM_SELECTIE_HEADER: 'Kies voorstellingsdatum',
			TIME_SELECTION_HEADER: 'Kies voorstellingstijd',
			PAX_SELECTION_HEADER: 'Aantal tickets',
			SEAT_SELECTION_HEADER: 'Kies zitplaats',
		},
		BUTTON_CONFIRM: 'Bevestigen',
		BUTTON_PROCEED_TO_PAYMENT: 'Betalen',
		BUTTON_GET_SEATS: 'Zitplaatsen bevestigen',
		BUTTON_CANCEL: 'Annuleren',
		BEST_AVAILABLE: 'Beste zitplaats reserveren',
		PROCEED_WITH_SELECTION: 'Wil je doorgaan met je keuze?',
		SLOT_UNAVAILABLE: 'Niet beschikbaar',
		BEST_SEAT_DISCLAIMER:
			'Jij kiest het vak en de prijs, wij kiezen de best beschikbare plaatsen. Tickets die samen zijn gekocht zullen samen worden geplaatst',
		COUNTDOWN_TIMER_TEXT: 'Reserveringstijd:',
		YOUR_SEATS: 'Jouw zitplaatsen',
		RELEASE_SEATS_CONFIRMATION_HEADING: 'Zitplaatsen vrijgeven?',
		RELEASE_SEATS_CONFIRMATION_TEXT:
			'Als je je bestelling wijzigt, geef je je huidige zitplaatsen op. Deze zitplaatsen worden dan beschikbaar gemaakt voor andere klanten',
		RELEASE_SEATS_CONFIRM_CTA_TEXT: 'Vrijgeven',
		RELEASE_SEATS_DENY_CTA_TEXT: 'Houden',
		TIMEOUT_HEADING: 'De boekingsperiode is verstreken!',
		TIMEOUT_TEXT:
			'We konden je plaatsen niet langer vasthouden. Selecteer je tickets opnieuw voordat de gewenste plaatsen zijn uitverkocht.',
		TIMEOUT_CTA_TEXT: 'Selecteer tickets',
		SOLDOUT_HEADING: 'Uitverkocht',
		SOLDOUT_TEXT:
			'Het gekozen gebied is uitverkocht. Kies een andere datum of een ander gebied om verder te gaan. ',
		SOLDOUT_CTA_TEXT: 'Oké',
		LOADER_HEADING:
			'Een ogenblik geduld alstublieft, we zoeken de beste plaatsen voor je!',
		LOADER_TEXT: 'Sluit of herlaad deze pagina niet',
	},
	SELECT_GUESTS: 'Kies deelnemers',
	ROW: 'Rij',
	SECTION: 'Vak',
	SELECTION_LABEL: 'De beste zitplaatsen naast elkaar',
	SELECTION_LABEL_SINGULAR: 'De best beschikbare stoel in dit vak',
	TICKET: 'Ticket',
	CLICK_ON_SEATMAP: 'Tik en toon zitplaatsen',
	EXTERNAL_SEATMAP: {
		RESERVATION_FAILED:
			'Deze plaatsen zijn niet langer beschikbaar. Kies een andere zitplaats.',
		FETCH_FAILED:
			'Het was niet mogelijk om de zitplaatsen te selecteren. Kies de gewenste voorstellingstijd opnieuw.',
		LOADING_TEXT: 'Bevestiging van zitplaatsen',
	},

	SHARED_AIRPORT_TRANSFER: {
		ONE_WAY: 'Enkele reis',
		ROUND_TRIP: 'Heen en terug',
		FROM: 'Van',
		TO: 'Naar',
		STANDARD_TICKET: 'Standaardticket',
		FIRST_CLASS: 'Eerste klas',
		SECOND_CLASS: 'Tweede klas',
		BUSINESS_FIRST_CLASS_TICKET: '1e klas business ticket',
		DAY_TRANSFER: 'Transfer overdag',
		NIGHT_TRANSFER: "Transfer 's nachts",
		TRAVEL_ANY_TIME:
			'Reizen zijn mogelijk op elk moment tijdens kantooruren',
		ONE_WAY_TRANSFER: 'Enkele reis',
		ROUND_TRIP_TRANSFER: 'Heen- en terugreis',
		WHERE_FROM: 'Start',
		WHERE_TO: 'Bestemming',
		TICKET_TYPE_UNAVAILABLE: 'Niet beschikbaar',
		NO_TRIPS_FOUND: 'Geen reizen gevonden',
		TRY_RESETTING_FILTERS:
			'Probeer de filters opnieuw in te stellen om resultaten te zien',
		RESET_FILTERS: 'Filters terugzetten',
		READ_LESS: 'Lees minder',
		SELECT_YOUR_TICKET: 'Kies je ticket',
		ONLY_ONE_TICKET_TYPE_AVAILABLE: 'Slechts 1 ticketsoort beschikbaar',
		ONLY_ONE_DESTINATION_AVAILABLE: 'Slechts 1 bestemming beschikbaar',
		ONLY_ONE_AIRPORT_AVAILABLE: 'Slechts 1 luchthaven beschikbaar',
	},

	PRIVATE_AIRPORT_TRANSFER: {
		SEARCH: 'Zoeken',
		SELECT_PICKUP: 'Kies ophaalplaats',
		SELECT_DROPOFF: 'Kies afzetplaats',
		ENTER_DESTINATION: 'Voer je bestemming in',
		PICKUP_DATE: 'Ophaaldatum',
		SELECT_DATE: 'Datum kiezen',
		PICKUP_TIME: 'Ophaaltijd',
		SELECT_TIME: 'Tijd kiezen',
		GUESTS: 'Gasten',
		GUEST: 'Gast',

		ADD_GUESTS: 'Gasten toevoegen',
		ADULT_CHILD: 'Volwassenen/Kinderen',

		SHOWING_TRANSFERS_FOR: 'Transfers voor',
		BEST_VALUE: 'Beste aanbieding',

		ALL_TRANSFERS_INCLUDE: 'Alle transfers zijn inclusief',
		AIRCON_VEHICLES: 'Voertuigen met airconditioning',
		FREE_HOUR_WAITING: 'Gratis wachttijd van 1 uur',
		ENG_SPEAKING_DRIVER: 'Engelssprekende chauffeurs',
		HOW_THIS_WORKS: 'Zo werkt het',
		BOOK_ONLINE: 'Boek online',
		RECIEVE_CONFIRMATION:
			'Ontvang bevestiging en informatie over de chauffeur',
		MEET_DRIVER: 'Ontmoet de chauffeur',
		ENJOY_RIDE: 'Geniet van de rit',
	},

	CREDITS_PAGE_LOGIN_SECTION: {
		ACCESS_CREDITS: 'Toegang tot je tegoeden met Headout-portemonnee',
		CREDITS_SECURE_WITH_EMAIL:
			'Uw credits worden veilig opgeslagen in uw Headout-portemonnee. Log in om uw saldo te controleren met: ',
		CREDITS_SECURE:
			'Je tegoeden staan ​​veilig opgeslagen in je Headout-portemonnee. Log in om je portemonneesaldo te bekijken.',
	},

	PAYABLE_PER_PERSON: 'Prijs per persoon',
	// City SiteMap
	UPCOMING_DESTINATIONS: 'Aankomende bestemmingen',
	// SELECT_PAGE_EXPERIMENT
	NEW_SELECT_PAGE: {
		SELECT_OPTIONS: 'Opties',
		READ_MORE: 'Meer tonen',
		READ_LESS: 'Minder tonen',
		STAY_INFORMED: 'Goed om te weten',
		SINGLE_TIME: 'Beschikbaar tijdslot',
		VISIT_ANYTIME: 'Toegang mogelijk op elk moment',
		UNAVAILABLE_DATE: 'Deze datum is onbeschikbaar',
		SELECT_PAX: 'Selecteer gasten',
		GUEST: 'gast',
		GUESTS: 'gasten',
		HIDE_INCLUSIONS: 'Inbegrepen diensten weergeven',
		VIEW_INCLUSIONS: 'Inbegrepen diensten verbergen',
	},

	MWEB_CHECKOUT_PAGE: {
		REVIEW_AND_PAY: 'Controleren en betalen',
		AMOUNT_SAVED: 'Hoera, je hebt {0} bespaard!',
		ORDER_DETAILS: 'Bestelgegevens',
		BILLABLE_CURRENCY_WARNING:
			'Je betaalt in {0} en het totaal is {1}. Het totaal dat je betaalt kan iets afwijken, afhankelijk van de wisselkoersen van je bank.',
		VIEW_MORE: 'Toon meer',
		VIEW_LESS: 'Toon minder',
		EMAIL_DESTINATION: 'Je tickets worden verzonden naar {0}',
		UNAVAILABLE_OPTION: 'Geen optie beschikbaar',
		COUPON_APPLIED_SUCCESS: '{0} succesvol toegepast',
		YAY: 'Hoera!',
		WITH: 'met',
		PAY_WITH_CARD_TYPE: 'Betaal met credit- of debetkaart',
		GOT_A_PROMO_CODE: 'Heb je een promocode?',
		ENTER_PROMO_CODE: 'Kortingscode invoeren',
		PROMO_CODE: 'Kortingscode',
	},
	RECOMMENDED_DURATION: 'Aanbevolen duur',
	ADDRESS: 'Adres',
	ALSO_KNOWN_AS: 'Ook bekend als',
	YEAR_OPENED: 'Openingsjaar',
	FOUNDED_BY: 'Opgericht door',
	VISITORS_PER_YEAR: 'Bezoekers per jaar',
	EXPECTED_WAIT_TIME_STANDARD: 'Verwachte wachttijd - Standaard',
	UNESCO_STATUS: 'UNESCO-status',
	ARCHITECTURE_STYLE: 'Architectuurstijl',
	PEAK_OFF_PEAK_WAIT_TIME: '{0} (Piekuren), {1} (Daluren)',
	GREAT_FOR: 'Ideaal voor',
	ABOUT_POI_NAME: 'Over {0}',
	WHY_VISIT_POI_NAME: 'Waarom {0} bezoeken?',
	HIGHLIGHTS: 'Hoogtepunten',
	SEE_MORE_DESCRIPTION: 'Meer',
	FUN_FACTS_ABOUT_POI: '{0}: leuke weetjes',
	PRO_TIPS_TO_PICK: 'Tips om een keuze te maken',
	PLAN_YOUR_VISIT: 'Plan je bezoek',
	GETTING_THERE: 'Bereikbaarheid',
	LOCATION: 'Locatie',
	ENTRANCES: 'Ingangen',
	TIMINGS: 'Openingstijden',
	AMENITIES: 'Voorzieningen',
	ACCESSIBILITY: 'Toegankelijkheid',
	RESCTRICTED_ITEMS: 'Beperkingen',
	DRESS_CODE: 'Kledingvoorschriften',
	GUEST_RESTRICTIONS: 'Beperkingen',
	NEAREST_MODE: 'Dichtstbijzijnde {0}',
	NEAREST_BUS_STOP: 'Dichtstbijzijnde bushalte',
	NEAREST_METRO_STATION: 'Dichtstbijzijnde metrostation',
	NEAREST_TRAIN_STATION: 'Dichtstbijzijnde treinstation',
	NEAREST_PARKING: 'Dichtstbijzijnde parkeerplaats',
	NEAREST_AIRPORT: 'Dichtstbijzijnde vliegveld',
	NOT_ALLOWED: 'Niet toegestaan',
	DID_YOU_KNOW: 'Wist je dat?',
	GUEST_GUIDELINES: 'Leuke weetjes',
	NEAREST_TRAM_STATION: 'Dichtstbijzijnde tramstation',
	HOHO: {
		STOPS_AND_ATTRACTIONS: 'Stops en attracties in de buurt',
		HOP_ON_OFF_AT: 'Stap in en uit bij elk elk van deze {0} stops',
		TIMINGS_FREQUENCY: 'Vertrektijden en frequentie',
		TOUR_DURATION: 'Duur van de tour',
		EVERY_X_MINS: 'Every {0}',
		VIEW_LOCATION: 'Bekijk locatie',
		TOP_ATTRACTIONS: 'Topattracties die aan bod komen',
		ROUTES_SCHEDULES: 'Routes & Schedule',

		SELECT_PREFFERED_TOUR: 'Selecteer de tour van jouw voorkeur',
		SELECT_A_TOUR: 'Selecteer een tour',
		SELECT_TOUR_TO_CONTINUE: 'Selecteer een tour om verder te gaan',
		HOP_ON_OFF_ANYTIME: 'Stap in en uit op elk gewenst moment',
		SELECT_PREFFERED_TIME: 'Selecteer de tijd van je voorkeur',
		SELECT_TIMESLOT: 'Selecteer een tijdslot',
		SELECT_TIMESLOT_TO_CONTINUE: 'Selecteer een tijdslot om verder te gaan',
		SHOW_ALL_PHOTOS: 'Show all photos',
		NEXT_ON: 'Next on',
		OFF_PERCENT: '{0}% korting',

		CONTENT_TABS: {
			Inclusions: 'Inclusies',
			Routes: 'Routes',
			Details: 'Details',
			Reviews: 'Reviews',
		},
	},

	BROADWAY_FEE: 'De prijs is inclusief servicekosten van {0}',

	FEE_TYPES: {
		CANCELLATION_INSURANCE_FEE: 'Annuleringsverzekering',
		CONVENIENCE_FEE: 'Administratiekosten',
		HELIPORT_FEE: 'Heliportvergoeding',
		PRIORITY_BOARDING: 'Prioritair instappen',
		SERVICE_CHARGE: 'Servicekosten',
		SERVICE_TAX: 'Servicebelasting',
		TAX: 'Belasting',
		VAT: 'BTW',
		VENDOR_SERVICE_FEE: 'Servicekosten verkoper',
		INTREPID_MEUSEUM: 'Intrepid Museum',
		SEAT_RESERVATION_FEE: 'Stoelreservering',
		FEE: 'Kosten',
	},
	CITY_BANNER_SUBTEXT: {
		PARIS: 'Wandel door charmante straatjes, proef macarons aan de Seine en bewonder de fonkelende Eiffeltoren.',
		DUBAI: 'Beklim Burj Khalifa, scheur door woestijnen, shop in souks en relax op de stranden van Jumeirah.',
		ROME: 'Verken de Trevifontein en het Colosseum of smul van een gelato bij de Spaanse Trappen.',
		SINGAPORE:
			'Dwaal door Marina Bay, geniet van streetfood in hawkercenters en bewonder futuristische tuinen.',
		BARCELONA:
			'Wandel langs Las Ramblas, bewonder de Sagrada Familia, eet tapas en geniet van de zon.',
	},
	COMMON_PAX_AVAILABILITY:
		'Shared inventory across pax-types: Je kunt maximaal {0} tickets voor deze ervaring boeken.',
	PAX_AVAILABILITY:
		'Je kunt maximaal {0} tickets van {1} boeken voor deze ervaring.',

	RECOMMENDATIONS_PAGE: {
		REMOVE_FROM_ORDER: 'Remove item from order?',
		ORDER: 'ORDER',
		DISCOUNT_REMOVAL_WARNING: 'Ben je zeker? Je mist {0}% korting.',
		MISS_OUT_WARNING: 'Mis het beste van deze stad niet!',
		SKIP_TO_PAYMENT: 'Ga naar betaling',
		UNLOCK_DISCOUNT: 'Voeg ervaring toe voor {0}% extra korting',
		DISCOUNT_UNLOCKED_SUCCESSFULLY: 'Joepie! Je hebt {0}% extra bespaard!',
		SAVED_BANNER: 'Bespaar $ {0} op je hele bestelling',
		ADD_BESTSELLER:
			'Voeg je bestseller toe en ontvang korting op je hele bestelling.',
		POWERED_BY: 'powered by',
		ADD_MORE_EXPERIENCES: 'Voeg meer ervaringen toe',
		SELECT_PREFERENCE: 'Kies je favoriete ervaring',
		EXPERIENCE_ADDED: 'Ervaring toegevoegd',
		ADD: 'Ervaring toevoegen',
		ADD_GUESTS: 'Gasten toevoegen',
		ADD_TO_ORDER: 'Toevoegen',
		COULD_NOT_ADD_EXP: 'Er ging iets mis. Probeer opnieuw',
		REMOVE_EXPERIENCE: 'Ervaring verwijderen',
		EXPERIENCE_REMOVED: 'Ervaring verwijderd',
		REVIEW_PAY: 'Snel even controleren en betalen.',
		YOU_ARE_SAVING_X: 'Je bespaart {0} met Headout',
		ALL_DONE: 'Helemaal klaar! We gaan naar {0}.',
		VIEW_DETAILS: 'Details weergeven',
		HIDE_DETAILS: 'Details verbergen',
		SELECT: 'Selecteer',
		ORDER_DETAILS: 'Overzicht',
		REMOVE_ADD_ON: 'Add-on verwijderen?',
		NO_LONGER_A_PART: 'De add-on wordt verwijderd uit de boeking',
		ELEVATE_YOUR_EXP_WITH: 'Verrijk je ervaring met',
		ADD_ONS: 'Add-ons',
		ADD_ONS_HEADING: 'Add-ons',
		ORDER_SUMMARY: 'BOEKINGSOVERZICHT',
		ADD_NOW_SAVE_BIG:
			'Je zult nog meer zien en beleven in {0}. Boek nu en bespaar.',
		LIMITED_OFFER: 'Aanbieding alleen vandaag geldig',
		OFFER_DISCOUNT: 'Kortingsaanbod',
	},
	TOTAL_PAX_BROADWAY: {
		SINGULAR: 'Totaal voor {0} ticket',
		PLURAL: 'Totaal voor {0} ticketss',
	},
	CHALLENGE_MODAL_HEADER: 'Betalingscontrole',

	DISCOUNT: {
		CREDITS: 'Headout-credits',
		PROMO: 'Kortingscode',
	},
	GOOGLE_AUTH_ERRORS: {
		SIGNIN_CANCELLED:
			'Inloggen mislukt. Het inlogvenster is gesloten. Probeer het opnieuw.',
		ACCOUNT_DISABLED:
			'Je Google-account is gedeactiveerd of niet toegankelijk. Controleer je accountstatus of probeer in te loggen met een andere account.',
		PERMISSION_DENIED:
			'Je hebt de vereiste toestemmingen geweigerd. Verleen toestemming bij het inloggen om door te gaan.',
	},

	USER_FIELDS: {
		SUB_HEADING_PRIMARY: 'Boek je voor een vriend? Vul hun gegevens in.',
		SUB_HEADING_REMAINING:
			'Voeg de namen van alle gasten toe voor een vlotte toegang.',
	},
	DAY_TRIPS: {
		BANNER: {
			TITLE_PREFIX: 'Van',
			TITLE: '{0} naar {1}',
			TITLE_POSTFIX: 'met gemak',
			SUBTEXT: `Vergeet de stress van het reizen. Wij zorgen voor alle details: routebeschrijving, comfortabel vervoer en gidsen. Het is de beste manier om een bezoek te brengen zonder gedoe.`,
		},
		WHY_WITH_HO: {
			TITLE: 'Met Headout boek je met een gerust hart',
			CURATED_EXPERIENCES: {
				TITLE: 'Het is makkelijker om te beslissen met zorgvuldig uitgekozen ervaringen.',
				DESCRIPTION:
					'Wij zorgen voor elk detail om je een onvergetelijke reis te bezorgen.',
			},
			EXPERT_GUIDES: {
				TITLE: 'Ervaar de reis door de ogen van een lokale expert.',
				DESCRIPTION:
					'Onze gidsen brengen rijke informatie en bijzondere verhalen mee op elke reis.',
			},
			FLEXI_CANCELLATION: {
				TITLE: 'Geniet van gemoedsrust en maximale flexibiliteit',
				DESCRIPTION:
					'Onvoorziene gevallen gebeuren, maar wij bieden gratis annulering en herschikking.',
			},
			GUEST_SUPPORT: {
				TITLE: '24-uurs service altijd tot je beschikking',
				DESCRIPTION:
					'Ons team staat telefonisch of per e-mail voor je klaar.',
			},
		},
		JUMP_LINK_ITEMS: {
			TESTIMONIALS: {
				TITLE: 'Meer dan 32 miljoen reizigers houden van ons',
				SUBTITLE_WITH_REVIEWS:
					'Ontdek wat onze reizigers te zeggen hebben',
				SUBTITLE_WITHOUT_REVIEWS:
					'We bieden de best mogelijke ervaring',
			},
			HEADOUT_VERIFIED: {
				TITLE: 'Waarom bij ons boeken?',
				SUBTITLE: 'Reis met een gerust hart. Lees meer.',
			},
		},
		NEAR_BY_DESTINATIONS_TITLE: 'Ontdek meer bestemmingen vanuit {0}',
	},
	MANAGE_BOOKING_TITLE: 'Headout: Boekingsbeheerpagina',
	CROSS_SELL_DISCOUNT: {
		PREFIX: '{0} bespaard',
		SUFFIX: '{0}% korting toegepast!',
	},
};
