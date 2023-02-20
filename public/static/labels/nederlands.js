import { NL as NL_AQUA } from '@headout/aqua/src/constants/labels/nederlands';

export const NL = {
	...NL_AQUA,
	OR: 'of',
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
	BROWSE_BY_CATEGORIES: 'Zoeken per categorie',
	CTP_CFP_THIS_WEEK_ONLY: 'Alleen deze week geldig',
	CTP_CFP_HEADOUT_PICKS: {
		title: 'Headouts Suggesties',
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
	CP_SORT_POPULARITY: 'Populariteit',
	CP_OUR_RECOMMENDATION: 'Onze aanbevelingen',
	CP_PRICE_LOW_HIGH: 'Prijs (Laag naar Hoog)',
	CP_PRICE_HIGH_LOW: 'Prijs (Hoog naar Laag)',
	WHAT_CUSTOMERS_LOVE: 'Wat klanten geweldig vinden aan {0} in {1}',

	// mobile expandedCategoryPage.jsx
	CPEX_TITLE: 'Geen keuze kunnen maken? Kies uit onze samengestelde lijst',
	CPEX_VIEW_ALL: 'Bekijk alle Ervaringen',
	// filters.jsx , image - https://imgur.com/YOtHkS2.jpg
	CPF_TITLE: 'Filters',
	CPF_SORT_BY: 'Sorteer op',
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
			EXPLORE: 'Verken',
			COLLECTIONS: 'Collecties',
			SEARCH: 'Zoeken',
			HELP: 'Help',
			MORE: 'Meer',
			ACCOUNT: 'Account',
		},
	},
	CFP_OUR_COLLECTIONS: 'Onze Collecties',
	CT_HEADER: 'Topsteden',

	/* ************* Product Page *************** */
	// bookButtonCard.jsx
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

	//productCard.jsx
	//Newly Arrived
	PRODUCT_CARD: {
		SAVE: 'Bespaar {0}%',
	},

	// contentBookButton.jsx
	CBB_CHECK_AVAIL: 'Controleer beschikbaarheid',
	CBB_BOOK_NOW: 'Reserveer nu',
	CBB_CTA: 'Laten we gaan',

	// supportcard.jsx, PPSC , pp-> Product page
	PPSC_CONTACT_TITLE: 'Vragen?',
	PPSC_CONTACT_DESC: 'Onze klantenservice is 24x7 beschikbaar',

	// headoutPitch.jsx, PPHP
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
	PPD_FREE_CANCEL: 'Gratis annulering',
	PPD_DURATION: 'Duur: {0}',
	PPD_AUDIO_GUIDE: 'Audiogids',
	PPD_GUIDED_TOUR: 'Rondleiding',
	PPD_RETURN_TRANSFERS: 'Transfers inbegrepen',
	PPD_MEALS_INCLUDED: 'Inclusief maaltijden',
	PPD_VALIDITY: 'Verlengde geldigheid',
	PPD_GROUP_SIZE: 'Groepsgrootte {0}',
	GET_CASHBACK: 'Ontvang {0} cashback',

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

	// readMoreBox.jsx, PPRM
	PPRM_READ_MORE: '+ Lees meer',

	// reviewSection.jsx, image - https://imgur.com/bQPs06G.jpg
	PPRS_RATINGS_AND_REVIEWS: 'Waarderingen & Reviews',
	PPRS_REVIEWS_WITH_COUNT: 'Waarderingen & Reviews ({0})',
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
	RECENT: 'Recent',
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

	// productBottomTrsutInfo.jsx PBTI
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
	VP_YOUR_STARTING_TIME: 'Je aanvangstijd',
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
		FOOTNOTE: '* Alle prijzen zijn in {0}',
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

	// fromPrice.jsx
	SAVE_PERCENT: 'Bespaar {0}%',
	SAVE_UPTO_PERCENT: 'Bespaar tot {0}%',

	// bottomBar.jsx
	NEXT: 'Volgende',
	PREVIOUS: 'Vorige',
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
		GENERAL: { singular: 'General', plural: 'General' },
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
		COUPON_DISCOUNT: 'Coupon Korting',
		DISCOUNT: 'Korting',
		WALLET: 'Portemonnee credits',
		FEES: 'Vergoedingen',
	},
	CP_FEES_DESC: 'Hier wat dummytekst',
	CP_SELECT_NUMBER_OF_TIX: 'Selecteer het aantal kaartjes',
	SELECT_SCREEN_PROMOCODE_NOTE:
		'Je kunt de promocode gebruiken op de betaalpagina.',
	MIN_PAX_MESSAGE: 'Selecteer een minimale hoeveelheid van {0} tickets.',
	CP_ANY_AGE: 'Elke leeftijd',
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
	CPUD_ENTER_DETAILS: 'Voeg gastgegevens toe',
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
	CPUD_DROPDOWN_HELP: 'Zoek of kies jouw optie',
	CPUD_NAME_HELPER_TEXT: 'Hetzelfde als op je ID',
	PMPCMN_ADD_PMPCMN_FULL_NAME: 'Voeg volledige naam toe',
	CPUD_ERROR_WEIGHT: 'Voer een geldig gewicht in',
	CPUD_ERROR_MAX_PAX: 'Er zijn maximaal {0} mensen toegestaan bij deze tour',
	CPUD_ENTER_CREDIT_CARD_EROR: 'Voeg de naam toe zoals geprint op de kaart',
	CPUD_ENTER_VALID_CARD: 'Voeg een geldige kaart toe',
	CPUD_MIN_CVV_ERROR: 'Minimaal 3 tekens verplicht',
	CPUD_EXPIRED_CARD_ERROR: 'Deze kaart is verlopen, probeert u een andere',

	CPCF_PHONE: {
		displayname: 'Mobiele nummer',
		prompt: 'Gelieve de landcode te vermelden',
	},
	CPCF_FIRST_NAME: { displayname: 'Voornaam', prompt: '' },
	CPCF_LAST_NAME: { displayname: 'Achternaam', prompt: '' },

	CPUD_ERROR_VALUE: 'Vul a.u.b. een geldige waarde in', // text input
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
	PMPCMN_CONFIRM_EMAIL: 'Bevestig Je Email',
	PMPCMN_VERIFY_EMAIL_ERROR: `Oeps! De email IDs komen niet overeen`,
	PMPCMN_PHONE_NO_ERROR: 'Voeg een geldig mobiel nummer toe',
	PMPCMN_FULL_NAME: 'Volledige naam',
	PMPCMN_CARD_SECURE_TEXT:
		'Uw kaartgegevens zijn beveiligd met 2048-bits SSL-codering.',
	CPUD_EMAIL_HELPER_TEXT: 'We sturen je kaartjes hierheen',
	CPUD_CONFIRM_EMAIL_HELPER_TEXT: 'Zo weten we zeker dat het correct is',
	PHONE_HELPER_TEXT: {
		DEFAULT: 'We kunnen hier contact opnemen voor updates',
		WHATSAPP: 'We kunnen updates sturen via SMS/Whatsapp',
	},
	CPUD_ERROR_PHONE: 'Voer een geldig telefoonnummer in',
	CP_CONFIRM_NAVIGATION:
		'Je boeking wordt verwerkt en zal worden verstoord als je deze pagina verlaat.',

	PMPCMN_PAYMENT_DETAILS: 'Voeg betaalgegevens toe',
	PMPCMN_LIKELY_TO_SELL_OUT: 'Waarschijnlijk snel uitverkocht',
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
		'We hebben meer dan 15 miljoen gasten geholpen en we staan voor je klaar',
	GWHS_TITLE_MOBILE: 'Waarom op Headout vertrouwen?',
	GWHS_ITEMS_DESKTOP: [
		{
			title: 'Meer dan 15 miljoen',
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
			title: 'Meer dan 15 miljoen',
			description: 'Tevreden klanten met meer dan 10.000 ervaringen',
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
				MESSAGE: 'Je credits zijn voor altijd geldig.',
			},
			EXPLORE: 'Verken Topsteden',
			BROWSE: 'Verken Headouts Tips',
		},
		NO_RESERVATIONS: 'Je hebt nog geen boekingen gemaakt',
		EXPLORE_NEW: 'Ontdek nieuwe activiteiten',
		CITY: 'Stad',
	},
	//wishListModal.jsx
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
		displayname: 'Email',
		prompt: 'Je bestelgegevens worden hierheen verzonden',
		confirmationPrompt: 'Gelieve je email te bevestigen',
		confirmationLabel: 'Bevestig Email',
		confirmationError: 'KOMT NIET OVEREEN',
	},

	// paymentCardComponent.jsx
	DCPPD_CARD_EXPIRY: 'Vervaldatum',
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
	FT_CAREERS: 'Carrières',
	FT_PRIVACY_POLICY: 'Privacybeleid',
	FT_TERMS_USE: 'Gebruikersvoorwaarden',
	FT_HUB: 'Partner hub',
	FT_JOIN_HEADOUT: 'Sluit je aan bij Headout',
	FT_MADE_WITH_LOVE_IN_HEADOUT: 'Met ❤️\u00A0gemaakt over de hele 🌎',
	FT_ABOUT_US: 'Over ons',
	FT_BLOG: 'Reisblog',
	FT_COMPANY_BLOG: 'Bedrijfsblog',
	CREATOR_PARTNERSHIPS: 'Samenwerkingen met influencers',
	FT_AFFILIATES_PORTAL: 'Aangesloten ondernemingen',
	FT_SP_SUPPORT: 'Partner support',
	FT_STUDENT_GRADUATE_DISCOUNT: 'Student Beans',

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
	CMN_HEADOUT_GIFT_CREDITS: 'Headout Cadeaubon',
	CMN_MODIFY: 'Wijzig',
	CMN_PROMO_CODE: 'Promotiecode',
	CMN_HEADOUT_DISCOUNT: 'Headout Korting',
	CMN_HEADOUT_WALLET: 'Headout Portemonnee',
	CMN_FB_SIGN_IN: 'Log in om sneller te reserveren',
	CMN_CONTIUE_AS_GUEST: 'Of ga verder als Gast',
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
	CMN_DETAILS: { view: 'Bekijk Gegevens', hide: 'Verberg gegevens' },
	CMN_COPY_LINK: 'Kopieer deze link',
	CMN_PARTNERS: 'Onze partners',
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
	TICKETS: 'Kaartjes',
	TOURS: 'Tours',
	CATEGORIES: 'Categorieën',
	DEALS: 'Aanbiedingen',
	REVIEWS: 'Recensies',
	SIGHTSEEING: 'Sightseeing',
	BEST_PRICE: 'Beste Prijs',
	CPGNP_GROUP_SIZE: 'Groepsgrootte',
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

	LANGUAGE: 'Taal',
	CURRENCY: 'Valuta',
	SELECT_LANGUAGE: 'Taal selecteren',
	SELECT_CURRENCY: 'Valuta selecteren',

	// Search Bar
	SEARCH_BAR: {
		CTA: 'Laten we gaan',
		PLACEHOLDER: 'Zoek naar ervaringen',
		SELECT: 'Selecteer Stad',
	},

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
		WISHLISTS: 'Wenslijsten',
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

	//MICROAUTH_PAGE
	MICROAUTH_PAGE: {
		VERIFY_OWNERSHIP: {
			HEADING: 'Verifieer dat u de kaarteigenaar bent',
			TEXT:
				'Onze betalingsverwerker heeft deze transactie gemarkeerd voor aanvullende verificatie. ' +
				'Dit wordt gedaan om de kaarthouder te beschermen en ervoor te zorgen dat deze kaart rechtmatig is gebruikt voor deze reservering.\n',
			CHARGE_TEXT:
				'\nWe hebben een kleine verificatiekost op uw kaart in rekening gebracht die automatisch wordt terugbetaald. ' +
				'Mogelijk heeft u een SMS/e-mailbericht van deze afschrijving ontvangen. U zou deze online op uw kaartafschrift moeten kunnen zien. ' +
				'Om te bevestigen dat u de kaarthouder bent, voert u het exacte bedrag van de afschrijving in het veld "Bedrag invoeren" hieronder in.',
		},
		VERIFY_MICROAUTH: {
			HEADING: 'Verifieer de extra kosten',
			FAIL_HEADING:
				'Sorry, het ingevoerde bedrag voor de verificatie was onjuist!',
			TEXT: 'Voer het exacte verificatiebedrag in dat van uw kaart is afgeschreven.',
			NOTE_TEXT:
				'U moet de extra kosten opgeven die op uw kaart zijn gemaakt voor de verificatie en niet de oorspronkelijke betaling die u voor de ervaring heeft gedaan.',
			FAIL_TEXT:
				'Omdat het opgegeven bedrag onjuist was, konden we de legitimiteit van deze transactie niet verifiëren.' +
				' Je reservering is geannuleerd en het volledige bedrag is teruggestort.' +
				' THet bedrag wordt binnen 24 uur op uw rekening weergegeven.',
			INVALID: 'Voer een geldig bedrag in',
			SUCCESS: 'Verificatie Geslaagd',
			FAIL: 'Verificatie Mislukt',
		},
		VERIFY_EMAIL: {
			HEADING: {
				OR: 'Of verifieer per e-mail',
				FAIL: 'Verifieer per e-mail',
			},
			TEXT:
				'Als u geen toegang heeft tot het overzicht of als de afschrijving niet in het overzicht wordt weergegeven, ' +
				'heeft u de mogelijkheid om de afschrijving binnen de komende 24 uur te verifiëren. ' +
				'Als alternatief kunt u ons ook enkele aanvullende documenten verstrekken waarmee wij uw identiteit als kaarthouder kunnen bevestigen. ' +
				'We hebben u een e-mail gestuurd met een link om het in rekening gebrachte bedrag te verifiëren ' +
				'evenals de documenten die nodig zijn om het eigenaarschap handmatig te verifiëren als dat uw voorkeur heeft. ' +
				'U kunt ook contact opnemen met ons ondersteuningsteam als u extra hulp nodig heeft.',
			FAIL_TEXT:
				'We hebben u een e-mail gestuurd met informatie over de documenten die nodig zijn om het eigenaarschap handmatig te verifiëren. ' +
				'Volg de stappen die in de e-mail worden vermeld om het kaartverificatieproces te voltooien.',
		},
		WHATS_THIS: {
			HEADING: 'Wat houdt dit in?',
			TEXT:
				'We doen er alles aan om de integriteit van betalingen op ons platform te handhaven.' +
				'Deze specifieke transactie is gemarkeerd door onze betalingsverwerker voor aanvullende verificatie. ' +
				'De extra beveiligingsstap zal ons helpen om de kaarthouder te beschermen en ervoor te zorgen dat deze kaart rechtmatig is gebruikt voor deze reservering.',
		},
		MONEY: {
			HEADING: 'Wat is er gebeurd met mijn geld?',
			TEXT:
				'Weest u er bewust van dat uw kaart NIET is belast met het reserveringsbedrag en dat we uw kaartjes niet hebben vergrendeld.' +
				'Zodra de verificatie is voltooid, worden uw tickets verwerkt. ' +
				'Als de verificatie echter mislukt of u deze niet binnen 48 uur kunt voltooien, betalen we het volledige bedrag terug.',
		},
		FIND_CHARGE: {
			HEADING: 'Waar kan ik deze afschrijving vinden?',
			TEXT:
				'Om de afschrijving van de verificatiekosten te vinden:\n' +
				'Log in op de website van uw kaartverstrekker en zoek naar een tijdelijke autorisatie op uw kaart.\n' +
				'OF\t' +
				'Mogelijk hebt u een tekst/e-mailbericht ontvangen met het afgeschreven bedrag.',
		},
		INPUT_SECTION: {
			FIELD_TEXT: 'Voer bedrag in',
			BUTTON_TEXT: 'Verifieer',
			BUTTON_PROCESSING: 'Verifiëren',
			INVALID: 'ONGELDIG',
		},
		RETRY: {
			ATTEMPTS_REMAINING_TEXT: '{0} van {1} resterende pogingen',
		},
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
	//tourWrapper.jsx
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
		CANCELLATION_ANYTIME:
			'Gratis annulering op elk moment voor het begin van uw ervaring',
	},
	LOGIN_MODAL: {
		TITLE: 'Welkom',
		SUBTITLE:
			'Meld je aan om cashbacks te ontvangen, zoals credits, speciale aanbiedingen en exclusieve deals',
		CONTINUE_BROWSING: 'Browse verder',
	},
	EMAIL_LOGIN: {
		PLACEHOLDER: 'Emailadres',
		INPUT_ERROR: 'Voer een geldig emailadres in',
		INVALID: 'Ongeldig emailadres',
		FIELD_DESC: 'We sturen je een link per mail die je direct aanmeldt',
		SEND_LINK: 'Verstuur Link',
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
	HEADOUT_FROM_HOME: {
		TITLE: 'Verveeld binnen? Geen zorgen.',
		DESC: 'We hebben een manier gevonden om van huis te gaan en de wereld vanaf je bank te zien.',
		CTA: 'NEEM ME MEE',
	},
	FUTURE_DISCOUNTS: {
		CONFIRMATION_PAGE: {
			HEADING: 'Betaling Bevestigd',
			SUB_HEADING: 'Je hebt een reservering gekocht',
		},
	},
	TOTAL_PAID: 'Totaal Betaald',
	FAQ: 'Veelgestelde vragen',
	PURCHASE_AND_GIFT_CREDITS: {
		HEADING:
			'Headout Credits is de gemakkelijkste manier om de wereld opnieuw te ervaren met alle flexibiliteit en besparing die je maar wilt.',
		IS_GIFT_CREDITS: 'Is dit een Cadeau?',
		SELECT_CURRENCY: 'Kies je valuta en bedrag',
		CHAT_SECTION: {
			HEADING: 'Chat met ons',
			SUB_TEXT: 'Als je vragen hebt',
		},
		CHAT_WITH_US: 'chat hier met ons.',
		TOP_EXPERIENCES: 'Ervaringen wachten op je als je er klaar voor bent',
		TOP_CITIES: 'Gebruik je credits wereldwijd',
		SLAB_TABS: {
			PRICE_GET: 'Koop {0}',
			PRICE_PAY: 'voor {0}',
			BOOSTER_TEXT: 'Meest populair',
			DISCOUNT_FIXED: 'Bespaar {0}%',
			DISCOUNT_CUSTOM: 'Bespaar tot 20%',
			SELECT_AMOUNT: 'Kies een bedrag',
			SELECT_AMOUNT_MODAL: 'Voer het bedrag in dat je wilt ontvangen',
		},
		PITCH: {
			SAVE_MONEY: {
				HEADING: 'Bespaar 20% omdat je dat verdient',
				SUB_TEXT:
					'We weten dat je niet kunt wachten om er op uit te gaan. Laten we je nog een reden geven. Voor de komende 7 dagen kun je onze credits kopen met 20% korting. Laten we gaan!',
			},
			VALIDITY: {
				HEADING: 'We houden van flexibel en gemakkelijk',
				SUB_TEXT:
					'Eenmaal gekocht, kunnen je credits worden gebruikt wanneer je maar wilt voor absoluut elke ervaring waar ook ter wereld.',
			},
			GIFT: {
				HEADING: 'Het perfecte cadeau voor jezelf of anderen',
				SUB_TEXT:
					'Met Headout credits kun je jezelf of een geliefde een mooiere toekomst vol ongelooflijke ervaringen schenken. We hebben tenslotte allemaal iets nodig om naar uit te kijken.',
			},
		},
		REDEEM: {
			SUNGLASSES_FACE: {
				HEADING: '1. Ontvang je credits',
				SUB_TEXT:
					'Zodra je aankoop is voltooid, ontvang je een e-mail om te bevestigen dat het bedrag is toegevoegd aan je Headout-account',
			},
			EXPLODING_HEAD: {
				HEADING: '2. Kies een ervaring',
				SUB_TEXT:
					'Als je klaar bent om op pad te gaan, kun je elke mogelijke ervaring kiezen. Je credits zijn voor altijd geldig.',
			},
			MONEY_MOUTH: {
				HEADING: '3. Bespaar geld & geniet',
				SUB_TEXT:
					'Tijdens het afrekenen worden je credits automatisch gebruikt voor je aankoop en kun je op avontuur gaan',
			},
		},
		FAQ_QUESTIONS: {
			WHAT_IS_HEADOUT: {
				QUESTION: 'Wat is Headout?',
				ANSWER: 'Het ervaren van de wereld waarin we leven is van fundamenteel belang voor ons collectieve geluk. Headout is een online ervaringenplatform en het is onze missie om deze wereld van geluk toegankelijk te maken. Dat doen we door hoogwaardige ervaringen te verbinden met mensen over de hele wereld, waardoor ze de kans krijgen om te worden vermaakt en geïnspireerd.',
			},
			REDEEM_CREDITS: {
				QUESTION: 'Hoe kun je je credits inwisselen of gebruiken?',
				ANSWER: 'Wanneer je credits koopt, ontvang je een e-mail met instructies hoe je deze in kunt wisselen. De credits worden onmiddellijk aan je account toegevoegd en kunnen worden gebruikt om overal en altijd elke ervaring te kopen. Vrij van voorwaarden.',
			},
			SEND_AS_GIFT: {
				QUESTION:
					'Als ik het als cadeau verstuur, hoe wordt het dan bezorgd?',
				ANSWER: 'Als je de cadeau-optie kiest, kun je de naam en het e-mailadres toevoegen van de persoon aan wie je deze cadeau wilt doen. Ze ontvangen een e-mail van Headout met de cadeaugegevens en instructies voor het gebruik ervan. Jij ontvangt een e-mail ter bevestiging van de aankoop en levering van het geschenk.',
			},
			EXPIRY: {
				QUESTION: 'Verlopen deze credits?',
				ANSWER: 'Nee, je kunt ze op elk moment inwisselen en gebruiken.',
			},
			TERMS_AND_CONDITION: {
				QUESTION: 'Wat zijn de voorwaarden?',
				ANSWER: 'Geen. Het enige waar je op moet letten, is dat je je credits pas vanaf 4 weken na aankoop kunt inwisselen.',
			},
			CHAT: {
				QUESTION: 'Waar kan ik meer antwoorden vinden?',
				ANSWER: 'Dat is eenvoudig, ga simpelweg naar',
			},
		},
		CUSTOM_AMOUNT_SECTION: {
			SELF_CREDIT: {
				HEADING: 'Voer het bedrag in dat je wilt ontvangen',
				SUB_TEXT:
					'Je krijgt tot 20% korting op het bedrag dat je moet betalen',
			},
			GIFT_CREDIT: {
				HEADING: 'Voer het bedrag in dat je wilt ontvangen',
				SUB_TEXT:
					'U krijgt tot 20% korting op het bedrag dat u moet betalen',
			},
			CREDITS_GAINED_TEXT: {
				SELF_CREDIT: 'Je betaalt',
				GIFT_CREDIT: 'Je betaalt',
				TO_GET: 'Om te ontvangen',
				DISCOUNT_PERCENT: '. Dat is {0}% besparing!',
			},
		},
		CTA_TEXT: {
			GET_CREDITS: 'Ontvang Headout Credits',
			BUY_NOW: 'Betaal Nu',
		},
		BANNER: {
			HEADING:
				'We zullen weer reizen in de toekomst. Spaar vandaag voor dat prachtige moment straks.',
			SUB_TEXT:
				'Krijg tot 20% korting op Headout-credits. Gebruik ze altijd voor elke ervaring waar ook ter wereld. Vrij van voorwaarden.',
			CTA: 'Buy Headout Credits',
		},
	},
	WALLET_PAGE_BUY_CREDITS: {
		HEADING: 'Ontvang 25% bonus credits!',
		SUB_TEXT:
			'Je kunt ook Headout-credits kopen en tot 25% bonuscredits krijgen.',
		CTA_TEXT: 'Koop Nu',
		BASE_CURRENCY: 'Ter waarde van',
		VALIDITY: 'Je credits zijn voor altijd geldig',
	},
	DISCOUNTED_FUTURE: {
		INFO_HEADING: 'Reserveer nu, bespaar geld en ga wanneer jij dat wilt',
		INFO_SUBHEADING:
			'Koop afgeprijsde vouchers en gebruik deze op elk gewenst moment tot {0}. Bespaar geld en steun de reisbranche!',
		HEADING: 'Reserveer nu, ervaar wanneer je maar wilt',
		KNOW_MORE: 'Lees Meer',
		CTA_TEXT: 'Reserveer nu, ervaar wanneer je maar wilt',
		BOOK_NOW_GO: 'Reserveer nu, ervaar wanneer je maar wilt',
		CTA_GET_THIS: 'Koop Dit',
		BANNER_HEADING: 'Twijfel je over je data?',
		BANNER_SUBHEADING:
			'Reserveer nu, bespaar tot {0}% en ga wanneer jij dat wilt.',
		BANNER_DESCRIPTION:
			'Reserveer deze ervaring met korting en maak gebruik van de vrijheid om later een exacte datum te kiezen. Geldt voor elk beschikbare dag na de volgende datum: {0}. Voucher is geldig tot de volgende datum: {1}',
		CHECK_AVAILABILITY: 'Check Beschikbaarheid',
		SELECT_DATE_TIME: 'Kies een specifieke datum voor je reservering',
		PITCH: {
			GO_ANYTIME: {
				HEADING: 'Je kunt gaan wanneer je maar wilt',
				SUB_TEXT:
					'We weten dat het in deze tijden moeilijk is om ver vooruit te plannen. Daarom kun je deze vouchers op elk moment gebruiken tot: {0}.',
			},
			SAVE_MONEY: {
				HEADING: 'Bespaar geld omdat je het verdient',
				SUB_TEXT:
					'De hoge kortingen die je hier ziet, zijn bedoeld om je te helpen geld te besparen en alle reden te geven om binnenkort weer te willen reizen',
			},
			BUCKET_LIST: {
				HEADING: 'Zet vinkjes op je bucket list',
				SUB_TEXT:
					'We hebben altijd al de wereld over willen reizen. De komende jaren is de beste tijd om deze droom te realiseren. Laten we dit doen!',
			},
		},
		GO_WHENEVER: 'Koop nu, bespaar geld en ga wanneer jij dat wilt',
		BANNER: {
			TEXT: 'Reserveer nu, ga wanneer jij dat wilt.',
			CTA: 'Meer Info',
		},
		HOW_IT_WORKS: {
			HEADING: 'Hoe werkt het?',
			INFORMATION: {
				PICK: {
					HEADING: 'Kies de ervaring die je altijd al wilde hebben',
					SUB_TEXT:
						'We hebben altijd al de wereld over willen reizen. De komende jaren is de beste tijd om deze droom te realiseren. Laten we dit doen!',
				},
				VOUCHER: {
					HEADING: 'Koop je voucher',
					SUB_TEXT:
						"Alle ervaringen die onder de optie 'Reserveer nu, ga wanneer jij dat wilt' vallen, kunnen worden gekocht als een flexibele voucher met een flinke korting en kunnen op elk moment vóór {0} worden ingewisseld.",
				},
				REDEEM: {
					HEADING: 'Wissel in en reserveer wanneer je maar wilt',
					SUB_TEXT:
						'Je hebt volledige controle over je reservering en kunt een datum/tijd op Headout reserveren wanneer je plannen definitief zijn.',
				},
			},
		},
		IMAGES_SECTION: {
			HEADING: 'De wereld wacht - laten we snel weer op pad gaan',
		},
		HAVE_QUESTION: 'Heb je vragen?',
		CHAT_US: 'Chat met ons',
		FAQ_QUESTIONS: {
			PARAGRAPH: {
				WORKING: {
					QUESTION:
						'Wat houdt de optie "Reserveer nu, ga wanneer jij dat wilt" in?',
					ANSWER: 'Headout biedt je nu het comfort om je favoriete ervaringen, attracties en entertainmentkaartjes te reserveren zonder dat je je aan de datum en tijd hoeft te houden. Je kunt nu de in aanmerking komende producten kopen op Headout.com en ervoor kiezen om de ervaring te hebben op een toekomstige datum tot 31 december 2021. Alle producten onder deze optie hebben speciale kortingen. Als je eenmaal klaar bent om te reizen en de gekochte producten te ervaren, kun je de reservering gebruiken door een specifieke datum en tijd te kiezen voor de betreffende ervaring via Headout.com.',
				},
				DATE_TIME: {
					QUESTION:
						'Hoe kan ik de optie "Reserveer nu, ga wanneer jij dat wilt" op Headout.com kopen of gebruiken? Welke producten komen in aanmerking voor deze optie? ',
					ANSWER: 'Voor in aanmerking komende producten op Headout.com kunt u op de website de optie “Reserveer nu, ga wanneer jij dat wilt” kiezen. Je hoeft niet meteen de datum en tijd van je bezoek te selecteren. Je kunt altijd op een later tijdstip elke gewenste tijd en datum kiezen.',
				},
				USAGE: {
					QUESTION:
						'Wanneer kan ik de optie "Reserveer nu, ga wanneer jij dat wilt"-reserveringen gebruiken?',
					ANSWER: 'Je kunt gebruik maken van deze reserveringen door de datum en het tijdstip van je bezoek op elk gewenst moment na 30 dagen vanaf de aankoopdatum of de openingsdatum van de locatie vast te leggen.',
				},
				CANCEL: {
					QUESTION:
						'Wat is het annuleringsbeleid voor deze reserveringen?',
					ANSWER: 'Je kunt de reserveringen die zijn gemaakt onder de optie "Reserveer nu, ga wanneer jij dat wilt" niet wijzigen of annuleren.',
				},
			},
			BULLETS_POINT: {
				LIMITS: {
					QUESTION:
						'Gelden er beperkingen of limieten voor de aankoop of het gebruik van de "Reserveer nu, ga wanneer jij dat wilt"-reserveringen? ',
					ANSWER: [
						'Vouchers/codes zijn niet van toepassing op "Reserveer nu, ga wanneer jij dat wilt"-aankopen.',
						'Cashback of Headout-credits in je Headout-portemonnee kunnen niet worden gebruikt om een ervaring te reserveren of kopen onder de "Reserveer nu, ga wanneer jij dat wilt"-optie.',
						'Zodra je deze reservering gebruikt door een datum en tijd er voor te kiezen, kun je de reservering niet wijzigen of annuleren. Uitgevoerde reserveringen komen ook niet in aanmerking voor restitutie.',
					],
				},
				EXERCISE: {
					QUESTION: 'Hoe gebruik ik deze reserveringen?',
					ANSWER: [
						'Na succesvolle afronding van de betaling ontvang je een ontvangstbewijs en een voucher van je reservering voor het gekozen product.',
						'Zodra de locatie of het gekozen product voor bezoek is geopend, ontvang je een reserveringslink per e-mail. Met behulp van deze link kun je jouw gewenste datum en tijd voor de reservering kiezen, d.w.z. de reservering gebruiken met de "Reserveer nu, ga wanneer jij dat wilt"-optie. ',
						'Zodra je de gewenste datum en tijd hebt gekozen en daarmee de reservering gebruikt, ontvang je een bevestigingsvoucher en kaartje hiervoor via e-mail.  ',
						'Bezoek de locatie op de gekozen datum en tijd en geniet van de ervaring die je hebt gekozen.',
					],
				},
			},
		},
		REGULAR_BOOKING: {
			HEADING: 'Reserveer Nu',
			SUB_TEXT: 'Kies een datum of tijd om je ervaring te reserveren.',
		},
		LEARN_MORE: 'Meer Info',
		CONFIRMATION_PAGE: {
			VISIT: 'Bezoek elk moment tot {0}.',
			BANNER: 'We sturen je een e-mail met een link om een datum en tijd te kiezen binnen de komende 30 dagen of nadat de locatie opengaat voor bezoekers.',
			NEXT_STEPS: 'Vervolgstappen',
			PITCH: {
				LINK: {
					HEADING:
						'We sturen je een e-mail met een link om een datum en tijd te kiezen binnen de komende 30 dagen of nadat de locatie opengaat voor bezoekers',
				},
				TIMING: {
					HEADING: 'Kies je gewenste datum en tijd',
				},
				VISIT: {
					HEADING: 'Bezoek de locatie',
				},
			},
		},
	},
	REFERRAL_PAGE: {
		GET_INSPIRED_SECTION: {
			TITLE: 'Laat je inspireren door deze geweldige ervaringen op Headout',
			TITLE_MOBILE: 'Laat je inspireren',
		},
		CITY_CARDS_SECTION: {
			TITLE: 'Je vindt Headout in 14 steden',
		},
		BANNER: {
			BANNER_CENTER: {
				TITLE: {
					DEFAULT: 'Hoi! Jouw {0} wachten op je',
					OFFLINE:
						'Sorry, ons verwijzingsprogramma is momenteel offline. We zijn snel weer terug.',
				},
				SUB_TEXT: {
					DEFAULT:
						'Je kunt je credits gebruiken om geweldige rondleidingen, activiteiten en ervaringen te ontdekken en reserveren.',
					OFFLINE:
						'Je kunt echter nog steeds geweldige rondleidingen, activiteiten en ervaringen ontdekken en reserveren.',
				},
			},
			BANNER_LEFT: {
				TITLE: 'Ontvang {0} Headout-credits',
				SUB_TEXT_1: 'Verveeld in het weekend?',
				SUB_TEXT_2: 'Ontdek de wereld met Headout!',
			},
			CUSTOMERS: {
				START: 'Meer dan 5 miljoen mensen',
				END: 'maakten al gebruik van onze diensten',
			},
			EXPERIENCES: {
				START: 'Meer dan 10.000',
				END: 'ervaringen om te verkennen',
			},
		},
		HEADOUT_DESCRIPTION: {
			TITLE: 'Headout is:',
			PITCH_1: {
				TEXT: 'Een {0} platform dat maandelijks door {1} mensen wordt gebruikt',
				SPECIAL_TEXT_0: 'betrouwbaar',
				SPECIAL_TEXT_1: '+100K',
			},
			PITCH_2: {
				TEXT: 'Meer {0} voor minder geld',
				SPECIAL_TEXT_0: 'plezier',
			},
			PITCH_3: {
				TEXT: 'Waar plannen tot leven komen, zelfs op {0}',
				SPECIAL_TEXT_0: 'het laatste moment',
			},
			PITCH_4: {
				TEXT: 'Een manier om {0} ervaringen te {1} en er mee in contact komen',
				SPECIAL_TEXT_0: 'meer dan 10.000',
				SPECIAL_TEXT_1: 'ontdekken',
			},
		},
		HEADOUT_REVIEW: {
			SECTION_TITLE: 'Wat andere gebruikers over ons zeggen',
			USER_REVIEWS: [
				{
					TITLE: 'Geweldige ervaring voor een uitstekende prijs',
					CONTENT:
						'Onze chauffeur die ons door de woestijn reed was uiterst vriendelijk en zeer informatief. Over het geheel genomen een zeer goede tijd en zou dit aan iedereen aanraden op vakantie in Dubai!',
				},
				{
					TITLE: 'Geweldige klantenservice',
					CONTENT:
						'De mevrouw van Headout was er stipt om 19:30 uur. De stoelen waren geweldig. Alles ging perfect van begin tot eind! Zou Headout zeker aanraden aan mijn vrienden en familie!',
				},
				{
					TITLE: 'Absoluut de moeite waard.',
					CONTENT:
						'We stonden ruim een uur in de rij bij de Catacomben in Parijs en er zat nauwelijks beweging in. We kochten kaartjes bij Headout terwijl we in de rij stonden, haalden ze op in een nabijgelegen straat en liepen meteen naar binnen. Het bespaarde ons zo veel tijd!',
				},
			],
		},
		REASONS_WHY: {
			SECTION_TITLE:
				'Nog niet overtuigd? Hier zijn 3 redenen om Headout een kans te geven:',
			PRICE_GUARANTEE: {
				TITLE: 'Beste prijsgarantie',
				DESCRIPTION:
					'Exclusieve toegang tot de laagste prijzen voor last-minute aanbiedingen.',
			},
			EXPERIENCES: {
				TITLE: 'Exclusieve ervaringen',
				DESCRIPTION:
					'Van verborgen juweeltjes tot favoriete hotspots, ontdek het beste van elke stad.',
			},
			HELP: {
				TITLE: '24/7 klantenservice',
				DESCRIPTION:
					'Heb je een vraag? Chat live met onze lokale experts, waar en wanneer dan ook.',
			},
		},
		REVIEW_CARD: {
			READ_MORE: 'Lees meer',
		},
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
		DIGITAL_EXPERIENCES: {
			HEADING:
				'Hmm, we zijn nog niet live. Probeer te zoeken op een andere stad of bekijk onze Digitale Ervaringen.',
			CTA: 'Verken Digitale Ervaringen',
		},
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
		TOP_EXPERIENCES: 'Top Ervaringen',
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
	},
	TOP_ATTRACTION: {
		GLOBAL: 'Top attracties en bezienswaardigheden',
		CITY: 'Top dingen om te doen in de {0}',
		ALL: 'Alle attracties in {0}',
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
	BREADCRUMB_HOME: 'Thuis',
	WORLDWIDE: 'Wereldwijd',
	NEARBY_DESTINATION: 'Bestemmingen in de buurt',
	IN: 'in',
	PAYMENT_METHOD: {
		CARD: 'Creditcard of betaalpas',
		IDEAL_CHECKOUT: 'iDEAL',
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
	WISHLIST_BTN_SAVED: 'Bewaard',
	WISHLIST_BTN_SAVE: 'Bewaar',

	// Loading spinner
	LOADING: 'Laden...',
	// Welcome toast
	WELCOME_TOAST: 'Welkom {0}', // {0} -> user's name
	//collection page/footer
	PLUS_MORE: '+{0} meer',

	AVAILABLE_ONLY_ON_DATE: 'Deze ervaring is alleen beschikbaar op deze datum',
	AVAILABLE_ONLY_ON_TIME:
		'Deze ervaring is alleen beschikbaar op dit tijdstip',
	AVAILABLE_ONLY_ON_DATE_TIME:
		'Deze ervaring is alleen beschikbaar op deze datum en tijd',
	UNAVAILABLE_ON_DATE: 'Niet beschikbaar op deze datum',
	SELECT_TICKET: 'Kies ticket',
	PROCEED_TO_PAYMENT: 'Ga verder naar betalen',
	HERE: 'Hier',
	SELECT_TICKET_TYPE: 'Selecteer je type ticket',
	ITINERARY_ID: 'Code reisroute',
	SELECT_PREFERRED_DATE: 'Kies je gewenste datum',
	SELECT_PREFERRED_TIME: 'Kies je gewenste tijd',
	SINGLE_TIME: 'Tijd',
	SELECT_TIME: 'Selecteer tijd',
	GROUP_PRICE_DISPLAYED: 'De weergegeven prijs is het totaal voor de groep',
	GROUP_OF: 'Groep van {0}',
	ENTER_DETAILS: 'Voer de gegevens in',
	PRIMARY_GUEST: 'Hoofdgast',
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
		SUB_HEADING:
			'Ontdek de beste aanbiedingen in {0}, samengesteld door experts. Ontvang last-minute kortingen, directe tickets, cashback en nog veel meer.',
	},

	COMBO_OF: 'Combinatie van {0}',
	PLAN_YOUR_COMBO: 'Plan Je Combo',
	WHO_ALL: 'Wie komt er allemaal?',
	WHAT_TIME: 'Welk tijdstip prefereer je?',
	COMBO_SUMMARY: 'Your Combo Summary',
	PAYMENT_VERIFICATION_FAILED: 'Payment Verification Failed',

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
	RETRY_PAYMENT: 'Opnieuw betalen',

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

	RESCHEDULE_PAGE: {
		RESCHEDULE_IN_PROGRESS: 'Wijziging in uitvoering',
		RESCHEDULE_IN_PROGRESS_PARAGRAPH:
			'Ons reserveringsteam is ermee bezig. Verwacht een update binnen een uur. Dit zijn je gevraagde wijzigingen:',
		RESCHEDULE_SHEET_CTA: 'Oké',
	},
	BROWSE_BY_THEMES: {
		CATEGORY_SUB_IN_CITY: '{0} in {1}',
		VIEW_ALL_CATEGORY: 'Laat alle {0} zien',
		VIEW_ALL_CATEGORY_SUB_IN_CITY: 'Bekijk alle {0} in {1}',
	},
	// ****************** Vox Audio Guide Help Page ************************
	HOW_TO_ACCESS_AUDIO_GUIDE: 'Hoe krijg je toegang tot de audiogids?',
	WE_HAVE_LISTED_DOWN_STEP_BY_STEP:
		'We hebben het voor je op een rijtje gezet: stap voor stap',
	STAP: 'Stap',
	NUMERIC_ONE: '1',
	DOWNLOAD_HEADOUT_APP: 'Download de Headout app op je mobiel',
	NUMERIC_TWO: '2',
	TAP_ON_ACCOUNT_ICON: 'Tik op het accountpictogram in de navigatiebalk',
	NUMERIC_THREE: '3',
	SING_IN_WITH_EMAIL:
		'Meld je aan met het e-mailadres dat je hebt gebruikt voor je boeking',
	NUMERIC_FOUR: '4',
	FROM_THE_LIST_TAP_MY_BOOKING: "Klik in de lijst op 'Mijn boekingen' ",
	NUMERIC_FIVE: '5',
	FIND_EXPERIENCE_AND_PLAY_AUDIO_GUIDE: `Zoek je ervaring en tik op 'afspelen audiogids'`,
	HAPPY_HEADOUTING: 'Happy Headouting💜',
	WE_HOPE_YOU_ENJOY_EXPERIENCE:
		'We hopen dat je geniet van je ervaring met ons. Tot weerziens!',
	WANDERFEST: {
		B1G1: 'Buy 1 Get 1 Free',
		B1G1_FREE: {
			HEADING: 'Buy 1 Get 1 free!',
			SUB_TEXT:
				'Grab this limited-time exclusive Buy 1 Get 1 ticket free offer as part of Wanderfest. ' +
				'The offer will be auto-applied on checkout.',
		},
		B1G1_FREE_EXTENDED: {
			HEADING: 'Buy 1 Get 1 free with extended validity!',
			SUB_TEXT:
				'Grab this limited-time exclusive Buy 1 Get 1 ticket free offer as part of Wanderfest. ' +
				'The offer will be auto-applied on checkout. Lock this deal now and go anytime with extended validity.',
		},
		FLAT_DISCOUNT: {
			HEADING: 'Flat discount!',
			SUB_TEXT:
				'Grab this limited time exclusive discount as part of Wanderfest. ' +
				'The offer will be auto-applied on checkout.',
		},
		FLAT_DISCOUNT_EXTENDED: {
			HEADING: 'Flat discount with extended validity!',
			SUB_TEXT:
				'Grab this limited time exclusive discount as part of Wanderfest. ' +
				'The offer will be auto-applied on checkout. ' +
				'Lock this great deal now and go anytime with extended validity.',
		},
		FLASH_SALE: 'Flash Sale',
		EXPLORE_MORE_OFFERS: 'Explore more offers',
		UAE_EXP_ON_SALE: 'De beste ervaringen in de VAE in de SALE',
		UNBELIEVABLE_DISCOUNTS: `Ongelooflijke kortingen en niet te missen aanbiedingen voor de beste attracties, activiteiten en ervaringen in de VAE.`,
		SEE_THE_DEALS: 'Profiteer van de aanbiedingen',
	},
	BOOK_NOW_GO_LATER_BANNER: {
		HEADER: 'We love flexibility',
		DESCRIPTION: {
			WITHOUT_VALIDITY:
				'Enjoy the freedom to book without having to pick a date',
			WITH_VALIDITY: 'Enjoy the freedom to go anytime on or before',
		},
	},
};
