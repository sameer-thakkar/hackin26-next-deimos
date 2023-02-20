import { DE as DE_AQUA } from '@headout/aqua/src/constants/labels/deutsch';

export const DE = {
	...DE_AQUA,
	OR: 'oder',
	/* ************* City Page *************** */
	CTP_CFP_NOT_IN_YOUR_CITY: 'Nicht in Ihrer Stadt?',
	CTP_CFP_FRET_NOT: 'Kein Problem, hier gibt es weitere Auswahlmöglichkeiten',
	CTP_CFP_BESTSELLERS: {
		title: 'Bestseller',
		description: 'Schauen Sie sich jetzt unsere beliebtesten Erlebnisse an',
	},
	CTP_CFP_COLLECTIONS: {
		title: 'Kategorien',
		description:
			'Entdecken Sie, welche Erlebnisse hinter diesen Kategorien stecken',
	},
	CTP_CFP_TOP_TEN_EXP: 'Top 10 Erlebnisse',
	CTP_CFP_TOP_EXP_IN_CITY: {
		title: 'Die besten Erlebnisse in {0}',
		description: 'Speziell für Sie kuratierte Aktivitäten',
	},
	CTP_CFP_THIS_WEEK_ONLY: 'Nur diese Woche',
	CTP_CFP_HEADOUT_PICKS: {
		title: 'Headouts Top-Empfehlungen',
		description: 'Speziell für Sie kuratierte Aktivitäten',
	},
	CTP_STAY_AT_HOME_GIFT: {
		title: 'Das perfekte Geschenk für die Zeit zu Hause',
		description:
			'Auf der Suche nach dem perfekten Geschenk für Ihre Liebsten, das sowohl genial als auch einfach zu kaufen und sicher ist? Kein Problem!',
		CTA: 'Los gehts',
	},
	/* ************* Tourlist Page *************** */

	// mobile categoryPage.jsx, image - https://imgur.com/MKkLkKK.jpg
	CP_SORT_POPULARITY: 'Beliebtheit',
	CP_OUR_RECOMMENDATION: 'Empfohlen',
	CP_PRICE_LOW_HIGH: 'Niedrigster Preis',
	CP_PRICE_HIGH_LOW: 'Höchster Preis',
	WHAT_CUSTOMERS_LOVE: 'Gästebewertungen: {0} in {1}',

	// mobile expandedCategoryPage.jsx
	CPEX_TITLE:
		'Noch unentschlossen? Werfen Sie einen Blick auf unsere Vorschläge',
	CPEX_VIEW_ALL: 'Alle Erlebnisse ansehen',
	// filters.jsx , image - https://imgur.com/YOtHkS2.jpg
	CPF_TITLE: 'Filter',
	CPF_SORT_BY: 'Sortieren nach',
	CPF_PRICE_RANGE: 'Preis',
	CPF_EVENT_TIME: 'Zeit des Erlebnisses',
	CPF_EVENT_DATE: 'Datum des Erlebnisses',
	CPF_CTA: 'Anwenden',
	CPF_RESET: 'Filter zurücksetzen',

	// timeFilters.jsx, image - https://imgur.com/eMd94jf.jpg
	CPTF_MORNING: 'morgens',
	CPTF_NOON: 'nachmittags',
	CPTF_EVE: 'spätnachmittags',
	CPTF_NIGHT: 'abends',
	TIME_ONWARDS: 'Ab {0}',
	FROM_TO_TIME: '{0} bis {1} Uhr',

	// Mobile Sticky Footer, image - https://imgur.com/jgvZWiO.jpg
	STICKY_FOOTER: {
		HEADING: {
			PROFILE: 'Profil',
			CITIES: 'Städte',
			EXPLORE: 'entdecken',
			COLLECTIONS: 'Kategorien',
			SEARCH: 'Suchen',
			HELP: 'Hilfe',
			MORE: 'Mehr',
			ACCOUNT: 'Konto',
		},
	},
	CFP_OUR_COLLECTIONS: 'Unsere Kategorien',
	CT_HEADER: 'Top Städte',

	/* ************* Product Page *************** */
	// bookButtonCard.jsx
	BBC_FROM: 'ab',
	BBC_BEST_DISCOUNT: 'bis zu {0} % Rabatt',
	BBC_CTA_SELECT_DATE: 'Datum wählen',
	BBC_CTA_PICK_DATE: 'Wählen Sie das gewünschte Datum aus',
	BBC_BEST_PRICE: 'Bestpreisgarantie',
	BBC_CASHBACK_INFO:
		'Sie erhalten {0} Cashback, wenn Sie dieses Erlebnis buchen. ' +
		'Ihr Cashback wird automatisch Ihrem Headout-Konto gutgeschrieben und kann für zukünftige Buchungen mit Headout verwendet werden.',
	BBC_LOGIN_INFO:
		'Melden Sie sich an, um {0} Cashback in Form von Headout Credits zu erhalten, und sparen Sie bei Ihrem nächsten Erlebnis. ' +
		'Unbegrenzte Gültigkeit.',
	BBC_SAVE_DISCOUNT: 'Sie sparen {0} %',
	ONLINE: 'Online',

	//productCard.jsx
	//Newly Arrived
	PRODUCT_CARD: {
		SAVE: '{0} % Rabatt',
		CASHBACK: '{0} Cashback',
	},

	// contentBookButton.jsx
	CBB_CHECK_AVAIL: 'Verfügbarkeit prüfen',
	CBB_CTA: 'Jetzt prüfen',

	// suppoertcard.jsx, PPSC , pp-> Product page
	PPSC_CONTACT_TITLE: 'Haben Sie Fragen?',
	PPSC_CONTACT_DESC: 'Unser 24-Stunden Support hilft Ihnen gern weiter.',

	// headoutPitch.jsx, PPHP
	PPHP_PITCH_1: 'Zuverlässige Plattform mit über 100.000 Besuchern pro Monat',
	PPHP_PITCH_2: 'Die besten Preise und Last-Minute-Angebote',
	PPHP_PITCH_3: 'Über 10.000 Erlebnisse',
	PPHP_PITCH_4: 'Verifizierte Bewertungen und professionelle Fotos',

	// productRating.jsx, PPPR,
	PPPR_SEE_TOP: 'Top Bewertungen anzeigen',
	RATINGS: { singular: 'Bewertung', plural: 'Bewertungen' },

	// productPageDescriptors.jsx, PPD
	PPD_MOBILE_TICKET: 'Digitale tickets',
	PPD_HOTEL_PICKUP: 'Hotel-Abholung',
	PPD_INSTANT_CONFIRMATION: 'Sofortbestätigung',
	PPD_SKIP_LINE: 'Zeitsparender schnelleinlass',
	PPD_FLEXI_DATE: 'Flexible termine',
	FLEXIBLE_DURATION: 'Flexible dauer',
	PPD_FREE_CANCEL: 'Kostenfreie stornierung',
	PPD_DURATION: 'Dauer: {0}',
	PPD_AUDIO_GUIDE: 'Audioguide',
	PPD_GUIDED_TOUR: 'Geführte tour',
	PPD_RETURN_TRANSFERS: 'Transfer inklusive',
	PPD_MEALS_INCLUDED: 'Inkl. mahlzeit',
	PPD_VALIDITY: 'Verlängerte gültigkeit',
	PPD_GROUP_SIZE: 'Gruppengröße {0}',
	GET_CASHBACK: '{0} Cashback sichern',

	// productPage.jsx, PP
	PP_HEADING_HIGHLIGHTS: 'Highlights',
	PP_HEADING_INCLUSIONS: 'Inklusive',
	PP_HEADING_EXCLUSIONS: 'Nicht enthalten',
	PP_HEADING_ADD_INFO: 'Weitere Informationen',
	PP_HEADING_SIMILAR_PROD: 'Ähnliche Erlebnisse wie {0}',
	PP_HEADING_MY_TICKETS: 'Ticketinformationen',
	PP_HEADING_WHERE: 'Adresse',
	PP_LABEL_VIEW_GMAP: 'Auf Google Maps einsehen',
	PP_TRENDING: 'Im Trend',

	// readMoreBox.jsx, PPRM
	PPRM_READ_MORE: '+ weiterlesen',

	// reviewSection.jsx, image - https://imgur.com/bQPs06G.jpg
	PPRS_RATINGS_AND_REVIEWS: 'Bewertungen und Berichte',
	PPRS_REVIEWS_WITH_COUNT: 'Bewertungen und Berichte ({0})',
	PPPR_SHOW_MORE_CTA: 'Mehr Berichte anzeigen',
	PPPR_OUT_OF_5: 'von 5',
	RATING_LEVEL: {
		5: 'Ausgezeichnet',
		4: 'Sehr gut',
		3: 'Okay',
		2: 'Schlecht',
		1: 'Furchtbar',
	},
	PPPR_LOAD_MORE: '{0} weitere Bewertungen ansehen',
	CUSTOMER_REVIEWS: '{0} Gästebewertungen',
	REVIEW_COUNT: '{0} Bewertungen',
	FILTER: 'Filtern',
	SORT_BY: 'Sortieren nach',
	RECENT: 'Aktuell',
	RATING_HIGH_TO_LOW: 'Bewertung: höchste zuerst',
	RATING_LOW_TO_HIGH: 'Bewertung: niedrigste zuerst',
	TOP_REVIEWS: 'Top-Rezensionen',
	APPLY: 'Anwenden',
	RESET: 'Zurücksetzen',
	SEE_MORE: 'Mehr anzeigen',
	SEE_LESS: 'Weniger anzeigen',
	READ_MORE: 'Weiterlesen',
	MORE_PHOTO: 'mehr',
	MORE_PHOTOS: 'mehr',

	// productBottomTrsutInfo.jsx PBTI
	PBTI_TITLE_1: '100 % SICHERE ZAHLUNGEN',
	PBTI_TITLE_2: 'TRUSTPAY',
	PBTI_TITLE_3: 'HABEN SIE FRAGEN?',
	PBTI_TITLE_4: 'BUCHEN SIE UNTERWEGS',
	PBTI_DESC_1: 'Alle gängigen Kredit- und Debitkarten werden akzeptiert',
	PBTI_DESC_2: '100 % Zahlungsschutz und Bestpreisgarantie',
	PBTI_DESC_3:
		'Nutzen Sie unseren 24-Stunden Support oder rufen Sie unsere Hilfeseite auf.',
	PBTI_DESC_4:
		'Laden Sie die App herunter und erhalten Sie exklusive Angebote auf Knopfdruck.',

	// missingAnyInfo.jsx
	YES: 'Ja',
	NO: 'Nein',
	PPMI_MISSING_ANY_INFO: 'Fehlende Informationen?',
	PPMO_LET_US_KNOW: 'Fehlt etwas? Sagen Sie es uns im ',
	PPMI_CHAT: 'Chat',
	PPMI_THANKS: 'Vielen Dank für Ihr Feedback.',

	// common
	VP_SEAT: { singular: 'Sitzplatz', plural: 'Sitzplätze' },
	VP_UNDO: 'RÜCKGÄNGIG MACHEN',
	VP_SEAT_REMOVED: 'wurde entfernt',
	// image - https://imgur.com/AFMdJpF.jpg
	// selectScreen.jsx
	VP_TITLE_DATE: 'Datum des Erlebnisses',
	VP_TITLE_SELECT_DATE: 'Wählen Sie ein Datum',
	VP_TITLE_TIME: 'Beginn Ihres Erlebnisses',
	VP_TITLE_SHOWTIME: 'Wählen Sie den Vorstellungsbeginn aus',
	VP_TITLE_SELECT_TIME: 'Wählen Sie die gewünschte Erlebniszeit aus',
	VP_TITLE_SELECT_TIME_SLOT: 'Zeitfenster auswählen',
	VP_TITLE_SELECT_PREFERENCE: 'Wählen Sie die gewünschte Ticketvariante aus',
	VP_YOUR_STARTING_TIME: 'Beginn Ihres Erlebnisses',
	BOOKING_PAGE_TIME: {
		HOUR: ' Std.',
		HOURS: ' Std.',
		MINUTE: ' Min',
		MINUTES: ' Min',
	},
	SOLD_OUT: 'Ausverkauft',
	REMOVE: 'Entfernen',
	//productMainSelect.jsx
	VP_TICKET_UNAVAILABLE: {
		normal: 'Tickets nicht verfügbar ',
		withDate: 'Tickets nicht verfügbar für {0}',
	},
	// dateButton.jsx
	VPDB_TODAY: 'Heute',
	VPDB_TOM: 'Morgen',
	// timeSelector.jsx
	VPTS_SHOW_TIME: 'Vorstellungsbeginn:',
	// seatmapSeatsColumn.jsx
	VPSM_YOUR_SEATS: 'Sitzplätze',
	VPSM_SEATS: 'Wählen Sie Ihren Sitzplatz aus',
	VPSM_SEATS_SELECTED: {
		SINGLE: '{0} Sitzplatz ausgewählt',
		PLURAL: '{0} Sitzplätze ausgewählt',
	},
	VPSM_LOADING_SEATS: 'Sitzplätze werden geladen ...',
	VPSM_SELECT_SEATS:
		'Zum Fortfahren bitte die Sitzplätze im Saalplan auswählen.',
	VPSM_SEAT_ADDED: 'Sitzplatz hinzugefügt',
	VPSM_SEAT_REMOVED: 'Sitzplatz entfernt',
	VPSM_SEAT_SOLD_OUT:
		'Alle Sitzplätze sind ausverkauft. Versuchen Sie ein anderes Datum/eine andere Uhrzeit zu buchen',
	VPSM_ISI:
		'Unser intelligentes System wählt automatisch die besten verfügbaren Sitzplätze in dem von Ihnen gewählten Bereich aus.',
	// horizontalDateList.jsx
	HORIZONTAL_DATE_LIST: {
		MORE_DATES: 'Weitere Termine',
		FOOTNOTE: '* Alle Preise sind in {0}',
		WHICH_DAY: 'Welches Datum?',
	},
	TIMELIST_TIMEZONE_DISCLAIMER: '* Die Startzeit ist in Ihrer Zeitzone {0}',

	// timeListItem.jsx
	VPTLI_ENTER_INFO: 'Einlass jederzeit während der Betriebszeiten',

	// priceInfo.jsx
	VPPI_DISCOUNT: '{0} % Rabatt',

	// tourItem.jsx
	VPVI_TICKETS_LEFT: 'Nur noch {0} Tickets übrig',
	VPVI_TICKET_LEFT: 'Nur noch 1 Ticket übrig',
	VPVI_SELLING_FAST: 'Schnell – bald ausverkauft!',
	VPVI_NEXT_AVAIL: 'Verfügbar ab:',
	VPVI_FLEX_ENTRY: 'Flexibler Einlass',
	VPVI_FREE_AUDIOGUIDE: 'Gratis Audioguide',
	VP_DATE_CHANGED: 'Ausgewähltes Datum geändert zum',

	// tourUtils.js
	VPVD_FIXED: 'Dauer: {0}',
	VPVD_FIX_FLEXI: 'Dauer: flexible Zeiten',
	VPVD_FLEXI_FLEXI: 'Dauer: beliebig',
	VPVS_STARTS: 'Öffnungszeit: {0}',
	STARTS_AT: 'Beginn: {0}',
	OPENS_AT: 'Öffnungszeit: {0}',
	VPVS_CLOSES: 'Schließzeit: {0}',
	VPVS_CLOSES_AT: 'Schließt um: {0}',
	VPVS_OPERATING_HOURS: 'Betriebszeiten:\n{0}–{1}',

	// fromPrice.jsx
	SAVE_PERCENT: '{0} % Rabatt',
	SAVE_UPTO_PERCENT: 'Bis zu {0} % Rabatt',

	// bottomBar.jsx
	NEXT: 'Weiter',
	PREVIOUS: 'Zurück',
	/* ************** Booking Page ******************* */
	// orderCard.jsx
	BPOC_STATUS: {
		PENDING: {
			bookingProcessStatus: 'Die Buchung wird bearbeitet...',
			statusText: 'Die Tickets wurden an Ihre E-Mail-Adresse gesendet.',
		},
		COMPLETED: {
			bookingProcessStatus: 'Die Buchung wurde bearbeitet',
			statusText: 'Die Tickets wurden an Ihre E-Mail-Adresse gesendet.',
		},
		CANCELLED: {
			bookingProcessStatus: 'Erstattet',
			statusText: 'Die Buchung wurde storniert.',
		},
	},
	BPOC_VIEW_RESERVATION: 'Buchung anzeigen',
	// orderStatusSection.jsx
	BPOS_PAYMENT_CONFIRMED: 'Zahlung bestätigt',
	BPOS_PAYMENT_UNCAPTURED: {
		STATUS: 'Ausstehende Zahlungsbestätigung',
		DESCRIPTION: 'Ihre Zahlung wurde noch nicht bestätigt.',
	},

	/* ************** Previous Reservation Details ******************* */
	// orderDetails.jsx
	ORDER_DETAILS_HEADERS: {
		DATE: 'BUCHUNGSDATUM',
		CONTACT: 'KONTAKTDATEN',
		SENT: 'DIE TICKETS WURDEN AN DIE FOLGENDE ADRESSE GESCHICKT',
		WILL_BE_SENT: 'DIE TICKETS WERDEN AN DIE FOLGENDE ADRESSE GESCHICKT',
		LOCATION: 'VERANSTALTUNGSORT',
		PAYMENT: 'ZAHLUNGSART',
	},

	/* ************** Checkout Page ******************* */
	CP_PERSON_TYPES: {
		ADULT: { singular: 'Erwachsener', plural: 'Erwachsene' },
		CHILD: { singular: 'Kind', plural: 'Kinder' },
		YOUTH: { singular: 'Jugendlicher', plural: 'Jugendliche' },
		INFANT: { singular: 'Kleinkind', plural: 'Kleinkinder' },
		SENIOR: { singular: 'Senior', plural: 'Senioren' },
		STUDENT: { singular: 'Student', plural: 'Studenten' },
		MILITARY: { singular: 'Soldat', plural: 'Soldaten' },
		MALE: { singular: 'Herr', plural: 'Herren' },
		FEMALE: { singular: 'Frau', plural: 'Frauen' },
		COUPLE: { singular: 'Paar', plural: 'Paare' },
		GENERAL: { singular: 'Allgemein', plural: 'Allgemeine' },
		EUR_STUDENT: { singular: 'EU-Student', plural: 'EU-Studenten' },
		NON_EUR_STUDENT: {
			singular: 'Nicht-EU-Student',
			plural: 'Nicht-EU-Studenten',
		},
		EUR_CHILD: { singular: 'EU-Kind', plural: 'EU-Kinder' },
		EUR_ADULT: { singular: 'EU-Erwachsener', plural: 'EU-Erwachsene' },
		NON_EUR_CHILD: { singular: 'Kein-EU-Kind', plural: 'Keine-EU-Kinder' },
		NON_EUR_ADULT: {
			singular: 'Nicht-EU-Erwachsener',
			plural: 'Nicht-EU-Erwachsene',
		},
		FAMILY: { singular: 'Familie', plural: 'Familien' },
		SWISS_TRAVEL_PASS: {
			singular: 'Swiss Travel Pass',
			plural: 'Swiss Travel Pass',
		},
		SWISS_HALF_FARE_CARD: {
			singular: 'Half Fare Card oder SBB GA',
			plural: 'Half Fare Card oder SBB GA',
		},
		RESIDENT_IN_CATALONIA: {
			singular: 'Einwohner Kataloniens',
			plural: 'Einwohner Kataloniens',
		},
		ADULT_REFUNDABLE: {
			singular: 'Erwachsener (erstattungsfähig)',
			plural: 'Erwachsene (erstattungsfähig)',
		},
		CHILD_REFUNDABLE: {
			singular: 'Kind (erstattungsfähig)',
			plural: 'Kinder (erstattungsfähig)',
		},
		GENERAL_REFUNDABLE: {
			singular: 'Allgemein (erstattungsfähig)',
			plural: 'Personen (erstattungsfähig)',
		},
		SENIOR_REFUNDABLE: {
			singular: 'Senior (erstattungsfähig)',
			plural: 'Senioren (erstattungsfähig)',
		},
		RESIDENT: { singular: 'Einwohner', plural: 'Einwohner' },
		TOURIST: { singular: 'Tourist', plural: 'Touristen' },
		DISCOUNTED_TICKETS: {
			singular: 'Ermäßigtes Ticket',
			plural: 'Ermäßigte Tickets',
		},
		GROUP: {
			singular: 'Gruppe',
			plural: 'Gruppen',
		},
		PRIVATE_GROUP: {
			singular: 'Private Gruppe',
			plural: 'Private Gruppen',
		},
		SMALL_GROUP: { singular: 'Kleine Gruppe', plural: 'Kleine Gruppen' },
		UNEMPLOYED: { singular: 'Arbeitsloser', plural: 'Arbeitslose' },
		REDUCED_PRICE: {
			singular: 'Ermäßigter Preis',
			plural: 'Ermäßigte Preise',
		},
		DISABLED_PERSON: {
			singular: 'Person mit Behinderung',
			plural: 'Menschen mit Behinderung',
		},
		FAMILY_2_ADULT_1_CHILD: {
			singular: 'Familie (2 Erwachsene + 1 Kind)',
			plural: 'Familien (2 Erwachsene + 1 Kind)',
		},
		FAMILY_2_ADULT_2_CHILDREN: {
			singular: 'Familie (2 Erwachsene + 2 Kinder)',
			plural: 'Familien (2 Erwachsene + 2 Kinder)',
		},
		FAMILY_2_ADULT_3_CHILDREN: {
			singular: 'Familie (2 Erwachsene + 3 Kinder)',
			plural: 'Familien (2 Erwachsene + 3 Kinder)',
		},
		FAMILY_2_ADULT_4_CHILDREN: {
			singular: 'Familie (2 Erwachsene + 4 Kinder)',
			plural: 'Familien (2 Erwachsene + 4 Kinder)',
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
	CP_ABOVE_X_YEAR: 'ab {0} Jahre',
	CP_X_TO_Y_YEAR: '{0} bis {1} Jahre',
	CP_UNDER_X_YEAR: 'bis {0} Jahre',
	CP_BREAKUP_SECTION_TYPES: {
		CASHBACK: {
			GUEST: 'Jetzt anmelden und {0} Cashback erhalten!',
			LOGGED_IN: 'Sie erhalten {0} Cashback!',
		},
		COUPON_DISCOUNT: 'Coupon Rabatt',
		HEADOUT_DISCOUNT: 'Headout Rabatt',
		DISCOUNT: 'Rabatt',
		WALLET: 'Wallet Credits',
		FEES: 'Gebühren',
	},
	CP_FEES_DESC: 'Some Dummy Text Here',
	CP_SELECT_NUMBER_OF_TIX: 'Wählen Sie die Anzahl der Tickets aus',
	SELECT_SCREEN_PROMOCODE_NOTE:
		'Promo-Codes können an der Kasse angewendet werden',
	MIN_PAX_MESSAGE: 'Bitte mindestens {0} Tickets auswählen',
	CP_ANY_AGE: 'alle Altersklassen',
	CP_VALIDATION_TEXT: {
		SINGULAR:
			'Bitte wählen Sie mindestens ein Ticket aus, um fortzufahren.',
		PLURAL: 'Zum Fortfahren bitte mindestens {0} Tickets auswählen',
	},
	CP_USER_DETAILS_FORM: 'Geben Sie hier Ihre Daten ein',
	CP_SUBTEXT_DETAILS_FORM:
		'Wenn Sie Tickets für eine andere Person buchen, geben Sie bitte deren Angaben ein.',
	CP_CONFIRM_BOOKING: 'MEINE BUCHUNG BESTÄTIGEN',
	CP_CTA: 'ZUM LETZTEN SCHRITT',
	CP_YOU_PAY: 'Sie zahlen {0} ',

	// bookingSummaryCard.jsx
	CP_RECEIVE_CASHBACK: 'Sie erhalten {0} Cashback',
	CP_CASHBACK_DESCRIPTION: {
		line1: 'Dieses Erlebnis beinhaltet Cashback im Wert von',
		line2: 'Ihr Cashback wird automatisch Ihrem Headout-Konto gutgeschrieben und kann für zukünftige Buchungen mit Headout verwendet werden.',
		line3: 'Sie müssen angemeldet sein, um dieses Angebot einzulösen.',
	},
	CP_BILLABLE: {
		CURRENCY: 'Ihre Kreditkarte wird in {0} belastet',
		DESCRIPTION:
			'Der hier angegebene Preis ist in {0} gemäß dem aktuellen Umrechnungskurs. Ihre Karte wird in {1} belastet.',
	},
	CP_TOTAL_PAYABLE: 'Gesamtbetrag',

	// trustIcons.jsx, image- https://imgur.com/K0tyAht.jpg
	CPTI_ENCRYPTION: '256-Bit-Verschlüsselung',
	CPTI_BEST_PRICE: 'Bestpreisgarantie',
	CPTI_SUPPORT: '24-Stunden Support',
	CPTI_GENUINE: 'Echte Erlebnisse',

	//checkoutDetailsComponent.jx
	CPCD_PROMO_CODE_APPLIED: 'Promo-Code angewendet',

	// press.jsx , image- https://imgur.com/K0tyAht.jpg
	CPPT_ENTRIES: [
		{
			title: 'Apple',
			description:
				'Als eine der besten Reise-Apps des Jahres 2016 empfohlen.',
		},
		{
			title: 'CNN Money',
			description: 'Eine bewährte App für Last-Minute-Erlebnisse.',
		},
		{
			title: 'TechCrunch',
			description:
				'Ein digitaler Reiseleiter, der auf Knopfdruck zur Verfügung steht.',
		},
	],

	// promoCode.jsx
	CPPC_HAVE_COUPON: 'Haben Sie einen Promo-Code?',
	CPPC_ENTER_PROMO: 'Promo-Code eingeben',
	CPPC_COUPON_CODE_COPIES: 'Der Code wurde kopiert',
	CPPC_COPY_CODE: 'CODE KOPIEREN',
	CPPC_COPY_DISCOUNT_CODE: 'RABATT-CODE KOPIEREN',
	CPPC_TAP_TO_CODE: 'ZUM KOPIEREN ANTIPPEN',
	CPPC_USE_CODE: {
		withTitle: '{0} Verwenden Sie den Code {1} an der Kasse',
		withoutTitle:
			'Verwenden Sie den Code <strong>{0}</strong> an der Kasse',
	},
	CPPC_USE_CODE_CHECKOUT: {
		WITH_TITLE: '{0} Verwenden Sie den Code {1} an der Kasse',
		WITHOUT_TITLE:
			'Verwenden Sie den Code <strong>{0}</strong> an der Kasse',
	},
	CPPC_USE_CODE_DISCOUNT: {
		WITH_TITLE: '{0} Erhalten Sie einen Rabatt mit dem Code {1}.',
		WITHOUT_TITLE:
			'Erhalten Sie einen Rabatt mit dem Code <strong>{0}</strong>.',
	},
	CPPC_APPLY: 'ANWENDEN',
	CPPC_HURRY_OFFER_ENDS_IN: 'Schnell! Das Angebot endet in',
	CPPC_HURRY_LIMITED_TIME: 'Schnell! Das Angebot gilt nur für kurze Zeit.',
	CPPC_LOGIN_BUTTON: 'Mit Facebook anmelden und Rabatt nutzen',
	CPPC_DISCOUNT_CASHBACK_APPLIED:
		'{0} angewendet. Sie haben {1} gespart und erhalten zusätzlich {2} Cashback',
	CPPC_DISCOUNT_APPLIED: '{0} angewendet. Sie haben {1} gespart',
	CPPC_CASHBACK_APPLIED:
		'{0} angewendet. Sie erhalten zusätzlich {1} Cashback',

	CPUD_YOUR_DETAILS: 'Geben Sie die Gästeangaben ein',
	CPUD_ENTER_DETAILS: 'Geben Sie die Gästeangaben ein',
	CPUD_EMAIL: {
		description:
			'Ihre Bestellinformationen werden an diese Adresse geschickt',
		confirmationLabel: 'E-Mail-Adresse bestätigen',
		confirmationError: 'Die E-Mail-Adressen stimmen nicht überein',
	},
	CPUD_YOUR_TICKETS_SENT_HERE:
		'Ihre Bestellinformationen werden an diese Adresse geschickt',
	CPUD_MENTION_COUNTRY: 'Einschließlich Landesvorwahl',
	CPUD_ERROR_NAME: 'Bitte einen vollständigen Namen eingeben',
	CPUD_ERROR_EMAIL: 'Bitte eine gültige E-Mail-Adresse eingeben',
	CPUD_DROPDOWN_HELP: 'Option suchen oder auswählen',
	CPUD_NAME_HELPER_TEXT: 'Wie auf Ihrem Ausweis angegeben',
	PMPCMN_ADD_PMPCMN_FULL_NAME: 'Bitte einen vollständigen Namen eingeben',
	CPUD_ERROR_WEIGHT: 'Bitte ein gültiges Gewicht eingeben',
	CPUD_ERROR_MAX_PAX: 'Maximal {0} Personen können an dieser Tour teilnehmen',
	CPUD_ENTER_CREDIT_CARD_EROR: 'Den Namen wie auf der Karte eingeben',
	CPUD_ENTER_VALID_CARD: 'Bitte gültige Kartendaten eingeben',
	CPUD_MIN_CVV_ERROR: 'Mindestens 3 Zeichen erforderlich',
	CPUD_EXPIRED_CARD_ERROR:
		'Karte abgelaufen. Bitte gültige Kartendaten eingeben',

	CPCF_PHONE: {
		displayname: 'Handynummer',
		prompt: 'Bitte mit Landesvorwahl angeben',
	},
	CPCF_FIRST_NAME: { displayname: 'Vorname', prompt: '' },
	CPCF_LAST_NAME: { displayname: 'Nachname', prompt: '' },

	CPUD_ERROR_VALUE: 'Bitte einen gültigen Wert eingeben', // text input
	CPUD_CARD_ERROR_NAME: 'Bitte einen gültigen Karteninhabernamen eingeben',
	CPUD_CARD_ERROR_NUMBER: 'Bitte eine gültige Kartennummer eingeben',
	CPUD_CARD_ERROR_MONTH: 'Ungültiger Monat',
	CPUD_CARD_ERROR_YEAR: 'Ungültiges Jahr',
	CPUD_CARD_ERROR_CVV: 'Ungültiger CVV-Code',
	SIGN_IN_TO_APPLY: {
		message: 'Jetzt {0}, um den Code einzulösen.',
		sign_in: 'anmelden',
	},

	//checkoutScreen.jsx
	CPPM_CONTEXT_ERROR_BOARD: {
		title: 'Schade! Dieses Zeitfenster/dieser Preis ist nicht mehr verfügbar.',
		description:
			'Dieses Erlebnis scheint sehr beliebt zu sein. Versuchen Sie erneut, das Erlebnis zu buchen.',
		ctxtext: 'ERNEUT VERSUCHEN',
	},

	/* ***************** Checkout Page ************** */
	PMPCMN_RATING: '{0} Sterne-Bewertung von {1} Kunden',
	PMPCMN_FREE_CANCELLATION:
		'Kostenlose Stornierung bis zu 24 Stunden vor dem Erlebnis',
	PMPCMN_ENTER_PAYMENT_DETAILS: 'Geben Sie Ihre Zahlungsdaten ein',
	PMPCMN_BOOK_TEXT:
		'Ist die Buchung für einen Freund? Dann geben Sie seine/ihre Daten ein.',
	GUESTS: 'Gäste',
	PMPCMN_WALLET_USED: 'Verwendeter Wallet-Betrag',
	PMPCMN_ENTER_DETAILS: 'Geben Sie Ihre Daten ein',
	PMPCMN_NO_TICKETS_ERROR: 'Zum Fortfahren mindestens ein Ticket auswählen',
	PMPCMN_NO_TICKETS_MESSAGE: 'Keine Tickets ausgewählt',
	PMPCMN_CONFIRM_EMAIL: 'E-Mail-Adresse bestätigen',
	PMPCMN_VERIFY_EMAIL_ERROR:
		'Hoppla! Die E-Mail-Adressen stimmen nicht überein.',
	PMPCMN_PHONE_NO_ERROR: 'Geben Sie eine gültige Handynummer an',
	PMPCMN_FULL_NAME: 'Vollständiger Name',
	PMPCMN_CARD_SECURE_TEXT:
		'Ihre Kartendaten werden mit 2048-bit SSL-Verschlüsselung gesichert.',
	CPUD_EMAIL_HELPER_TEXT: 'Ihre Tickets werden an diese Adresse geschickt',
	CPUD_CONFIRM_EMAIL_HELPER_TEXT: 'Und zur Sicherheit gleich noch einmal',
	PHONE_HELPER_TEXT: {
		DEFAULT: 'Für etwaige Updates',
		WHATSAPP: 'Für mögliche Updates per SMS/WhatsApp',
	},
	CPUD_ERROR_PHONE: 'Bitte eine gültige Telefonnummer eingeben',
	CP_CONFIRM_NAVIGATION:
		'Ihre Buchung ist in Bearbeitung und wird beeinträchtigt, wenn Sie diese Seite verlassen.',

	PMPCMN_PAYMENT_DETAILS: 'Zahlungsdaten eingeben',
	PMPCMN_LIKELY_TO_SELL_OUT: 'Bald ausverkauft',
	PMPCMN_TERMS_1: 'Wenn Sie auf „ {0}” klicken, stimmen Sie unseren ',
	PMPCMN_TERMS_2: 'AGB',
	PMPCMN_TERMS_3: 'und unserer ',
	PMPCMN_TERMS_4: 'Datenschutzrichtlinie',
	PMPCMN_TERMS_5: ' zu.', // DE only
	PMPCMN_PAY_PRICE: '{0} BEZAHLEN',
	PMP_TRUST_ENCRYPTION:
		'Ihre sensiblen Kartendaten werden vor der Übertragung an unseren sicheren Zahlungsdienstleister per SSL verschlüsselt.',
	PMP_HEADOUT_PROMISE: {
		title: 'Headout-Garantie',
		description:
			'Bei Headout garantieren wir Ihnen unvergessliche Erlebnisse, die besten Preise und eine tolle Kundenerfahrung – jedes Mal.',
	},
	PMP_CTA_CONFIRM: '{0} | BESTÄTIGEN',

	// paymentCardComponent.jsx
	PMP_CARD_NUMBER: {
		title: 'Kartennummer',
		hint: 'Geben Sie Ihre Kartennummer ein',
	},
	PMP_CARD_EXPIRY: { title: 'Ablaufdatum', hint: 'MM/JJ' },
	PMP_CARD_CVV: { title: 'CVV', hint: '' },
	PMP_HOLDER_NAME: {
		title: 'Name des Karteninhabers',
		hint: 'Geben Sie den Namen des Karteninhabers ein',
	},
	PAYMENT_CARD: {
		ERROR: {
			INCOMPLETE: 'Unvollständig',
			EXPIRED: 'Abgelaufen',
		},
	},

	/* ********** Confirmation Page ******************* */
	// common
	BOOKING_ID: 'BUCHUNGSNUMMER',
	CNFCM_THIS_IS_NOT_FINAL_TICKET:
		'Dies ist nicht Ihr Ticket. Sie erhalten eine Bestätigung per E-Mail an',
	CNFCM_SHARE_EXPERIENCE: 'Dieses Erlebnis teilen',
	CNFCM_SHARE: {
		FB: 'Auf Facebook teilen',
		TWITTER: 'Auf Twitter teilen',
		EMAIL: 'Via E-Mail teilen',
	},
	// addTocalender.jsx
	CNF_ADD_TO_CALENDER: 'Zum Kalender hinzufügen',
	CNF_ADD_TO_GOOGLE_CALENDER: 'Zum Google Kalender hinzufügen',
	CNF_ADD_TO_I_CALENDER: 'Zu iCalendar hinzufügen',
	CNF_CONTINUE: {
		TITLE: {
			FACEBOOK: 'Mit Facebook anmelden',
			GOOGLE: 'Mit Google anmelden',
			APPLE: 'Mit Apple anmelden',
			EMAIL: 'Mit E-Mail-Adresse anmelden',
		},
		DESCRIPTION:
			'Sehen Sie den Status Ihrer Buchung, erstellen Sie Wunschlisten und erhalten Sie zusätzliches Cashback.',
	},
	UPCOMING_MONTHS_STRIP: 'Keine Termine von {0} verfügbar',
	UPCOMING_MONTHS_STRIP_SINGLE_MONTH: 'Keine Termine im {0} verfügbar',
	LIMITED_DATES_AVAILABLE: 'Termine begrenzt verfügbar',
	NO_EARLY_DATES: 'Keine früheren Termine verfügbar',
	// headerLoginBox.jsx
	HEADER_LOGIN_BOX: {
		WHY_JOIN_HEADOUT: 'Ihre Vorteile mit Headout',
		LOGIN_PITCH_1:
			'Erhalten Sie exklusive Angebote und Rabatte, die nur für unsere Mitglieder erhältlich sind.',
		LOGIN_PITCH_2:
			'Erstellen Sie individuelle Benachrichtigungen und Wunschlisten, um kein Angebot zu verpassen.',
		LOGIN_PITCH_3:
			'Erhalten Sie personalisierte Empfehlungen und buchen Sie Erlebnisse schneller.',
	},
	// seatmapConfirmation.jsx
	CNFSM_YOU_GOT_CASHBACK: 'Super! Sie haben {0} Cashback erhalten.',
	// cashbackMissed.jsx
	JUST_MISSED_CASHBACK: 'Ihnen sind gerade {0} Cashback entgangen!',
	CLAIM_CASHBACK: 'Cashback Erhalten',
	CASHBACK_SIGN_IN: 'Jetzt anmelden und Cashback zurückholen.',
	// cashbackEligible.jsx
	CNF_CASHBACK_CONGRATS: 'Herzlichen Glückwünsch, {0}!',
	CNF_CASHBACK_ELIGIBLE: 'Sie können Cashback im Wert von {0} beanspruchen.',
	/* ********** Generic ******************* */
	// whyHeadoutStrip.jsx
	GMHS_WHY_HEADOUT: 'Ihre Vorteile mit Headout',
	GWHS_TITLE_DESKTOP:
		'Über 15 Millionen zufriedene Kunden – auf uns können Sie sich verlassen.',
	GWHS_TITLE_MOBILE: 'Was macht Headout so vertrauenswürdig?',
	GWHS_ITEMS_DESKTOP: [
		{
			title: 'Über 15 Millionen',
			description: 'zufriedene Kunden bei mehr als 10.000 Erlebnissen',
		},
		{
			title: '',
			description:
				'5.000 geprüfte Rezensionen mit 90 % ausgezeichneten Bewertungen',
		},
		{
			title: 'In den Medien',
			description: 'von renommierten Marken empfohlen',
		},
		{
			title: '24-Stunden Support',
			description:
				'Haben Sie Fragen? Nutzen Sie unseren Live-Chat – jederzeit und überall',
		},
	],
	GWHS_ITEMS_MOBILE: [
		{
			title: 'Über 15 Millionen',
			description: 'zufriedene Kunden bei mehr als 10.000 Erlebnissen',
		},
		{
			title: '',
			description:
				'5.000 geprüfte Rezensionen mit 90 % ausgezeichneten Bewertungen',
		},
		{
			title: 'In den Medien',
			description: 'von renommierten Marken empfohlen',
		},
	],

	//* ---------Desktop--------- *//
	/* ********** Category Page ******************* */
	// ProductNotFound.jsx
	DPCP_PRODUCT_NOT_FOUND: {
		withFilter: 'Diese Filtersuche ergab keine Treffer.',
		withoutFilter: 'Keine Produkte.',
	},
	DPCP_SIDE_BAR_ALL_EXP: 'Alle Erlebnisse',
	DPCP_SIDE_BAR_BEST_SELLING: 'Meistverkaufte Erlebnisse',
	DPCP_SIDE_BAR_TRENDING_NOW: 'Trending',
	/* ********** Profile Page ******************* */
	PROFILE_PAGE: {
		MARKUP_SECTION: {
			TITLE: 'Aufschlagstyp',
			UPDATE_DESC: 'Aufschlagswert/-typ aktualisieren',
			PERCENTAGE: 'Prozentualer Aufschlag',
			AMOUNT: 'Aufschlagsbetrag',
			TYPES: {
				ABSOLUT: 'Absolut',
				PERCENTAGE: 'Prozentual',
			},
		},
		INVITE_SECTION: {
			TITLE: 'Credits teilen und Freunde einladen',
			TEXT: 'Schenken Sie einem Freund 10 $ auf Headout und Sie erhalten 10 $, wenn Ihre Freunde ein Erlebnis mit uns buchen.',
			INVITE_FRIENDS: 'Freunde einladen',
		},
		HELP_SECTION: {
			DESC:
				'Hilfe ist nur einen Klick entfernt. ' +
				'Weitere Informationen finden Sie auch auf unserer Hilfeseite.',
			LINK: 'Hilfe anfordern',
		},
		CREDITS_SECTION: {
			EMPTY_CREDITS: {
				TITLE: 'Credits insgesamt',
				NOTE: 'Sie haben keine Credits. Buchen Sie Erlebnisse mit Headout, um Credits zu erhalten – ganz einfach.',
				MESSAGE:
					'Buchen Sie Ihr nächstes Erlebnis, um Credits zu verdienen.',
			},
			INFO: {
				TITLE: 'Wie funktionieren Credits von Headout?',
				DESC:
					'Mit Credits können Sie bei Headout jedes Erlebnis auf der ganzen Welt buchen und Geld sparen. ' +
					'Credits werden bei der Buchung automatisch angewendet. Also – worauf warten Sie noch?',
				MESSAGE: 'Ihre Credits sind für immer gültig.',
			},
			EXPLORE: 'Die besten Städte entdecken',
			BROWSE: 'Headout Tipps ansehen',
		},
		NO_RESERVATIONS: 'Sie haben noch keine Buchung vorgenommen.',
		EXPLORE_NEW: 'Neue Aktivitäten entdecken',
		CITY: 'Stadt',
	},
	//wishListModal.jsx
	DPWL_DESCRIPTION: 'Diese Angebot wurde zu Ihrer Wunschliste hinzugefügt.',
	DPWL_LOVE_THIS:
		'Interessiert? Loggen Sie sich einfach über Facebook ein, und Ihre Wunschliste ist in kürzester Zeit verfügbar.',
	DPWL_PERSONALISE:
		'Sie können Ihre Listen personalisieren, indem Sie unten eine individuelle Wunschliste erstellen.',
	/* ************** Booking Page ******************* */
	DPBPOC_STATUS: {
		PENDING: {
			subStatusText: 'Wir haben Ihnen eine Bestätigung an {0} gesendet',
			statusText: 'Buchung bestätigt!',
		},
		COMPLETED: {
			subStatusText: 'Wir haben Ihnen eine Bestätigung an {0} gesendet',
			statusText: 'Buchung bestätigt',
		},
		CANCELLED: {
			subStatusText: 'Buchung storniert!',
			statusText: 'Buchung storniert!',
		},
	},
	DPBPOC_TEXT: {
		PENDING:
			'Nach der Buchung erhalten Sie Ihre Reservierungsbestätigung per E-Mail.',
		CANCELLED:
			'Der Betrag wird abhängig von Ihrer Bank innerhalb von 2 bis 7 Tagen gutgeschrieben.',
	},
	DBPOC_OPEN_UNTIL: 'Bis {0} geöffnet',
	/* ************** Confirmation Page ******************* */
	//confirmationScreen.jsx

	DPCP_ALL_SET: '{0}, Sie sind fertig!',
	DPCP_HOW_IT_WORKS: 'So funktionierts:',
	DPCP_HANDPICK_ACTIVIY: {
		title: 'Weitere Erlebnisse für Sie',
		description: 'Weil ein Erlebnis einfach nie genug ist.',
	},

	// timesHeader.jsx
	VPTP_CHOOSE_ONE_OF_THE_BELOW: 'Wählen Sie eine der untenstehenden Optionen',

	/* ************** Checkout Page ******************* */
	// checkoutBookButton.jsx
	CPCB_ON_REQUEST: 'AUF ANFRAGE',
	CPCB_PENDING: 'AUSSTEHEND',
	CPCB_CONFIRM_N_PAY: 'Bestätigen und bezahlen',
	CPCB_COMPLETE_MY_BOOKING: 'MEINE BUCHUNG ABSCHLIESSEN',
	// conceirgeOnRequest.jsx
	CPCOR_LIMITED_AVAILABILITY: {
		header: 'Tickets für dieses Datum sind fast ausverkauft',
		content: {
			line1: 'Aufgrund der großen Nachfrage, wenden Sie sich bitte an unseren Kunden-Support über die untenstehenden Optionen:',
			line2: 'Unser freundliches Team kann Ihnen sagen, welche Tickets noch verfügbar sind und diese für Sie buchen.',
			line3: 'Es gibt keine Wartezeit bei Anrufen',
		},
	},

	// customFields.jsx
	CPCF_EMAIL: {
		displayname: 'E-Mail-Adresse',
		prompt: 'Ihre Bestellinformationen werden an diese Adresse geschickt',
		confirmationPrompt: 'Bitte bestätigen Sie Ihre E-Mail-Adresse',
		confirmationLabel: 'E-Mail-Adresse bestätigen',
		confirmationError: 'KEINE ÜBEREINSTIMMUNG',
	},

	// paymentCardComponent.jsx
	DCPPD_CARD_EXPIRY: 'Ablaufdatum',
	/* ************** Review Page ******************* */
	RP_REVIEWED_IN: 'Bewertet in {0}',
	RP_REVIEWS_FOR: 'Nutzerbewertungen für ',
	RP_SHOW_ALL_REVIEWS: 'Alle Bewertungen anzeigen',
	BROWSE_PRODUCT: 'Produkt anzeigen',
	RP_OUT_OF_FIVE: 'von 5',
	CPGNP_TICKETS: 'Tickets',

	/* ************** Header ******************* */
	HD_CHANGE_PLANS: 'Haben sich Ihre Pläne geändert? Kein Problem.',
	HD_FREE_CANCELLATION:
		'KOSTENLOSE Stornierung bis zu {0} vor Beginn Ihres Erlebnisses.',
	HD_BEST_SELLERS: 'Bestseller',
	HD_BROWSE_BY: 'Suchen nach:',
	HD_HEADOUT_PICKS: 'Headout Tipps',

	/* ************** Footer ******************* */
	FT_HEADOUT_EXPERIENCE: 'Mit Headout erleben wir unsere Städte neu.',
	FT_CONTACT_EMAIL: 'Gern können Sie uns per E-Mail kontaktieren:',
	FT_CAREERS: 'Karriere',
	FT_PRIVACY_POLICY: 'Datenschutzrichtlinie',
	FT_TERMS_USE: 'Nutzungsbedingungen',
	FT_HUB: 'Partner Hub',
	FT_JOIN_HEADOUT: 'Zusammenarbeit',
	FT_MADE_WITH_LOVE_IN_HEADOUT: 'Mit ❤️\u00A0auf der ganzen 🌎',
	FT_ABOUT_US: 'Über uns',
	FT_BLOG: 'Reiseblog',
	FT_COMPANY_BLOG: 'Unternehmensblog',
	CREATOR_PARTNERSHIPS: 'Influencer Kooperation',
	FT_AFFILIATES_PORTAL: 'Affiliates',
	FT_SP_SUPPORT: 'Partner Support',
	FT_STUDENT_GRADUATE_DISCOUNT: 'Student Beans',

	//* ---------Common (Header/footer/extras)--------- *//
	CMN_GO_HOME: 'Zur Startseite',
	CMN_ABOUT_US: 'Über uns',
	CMN_SIGN_IN: 'Anmelden',
	CMN_DOWNLOAD_APP: 'App herunterladen',
	CMN_BACK: 'ZURÜCK',
	CMN_AWESOME: 'Ausgezeichnet!',
	CMN_NOTIFY_YOU: 'Wir werden Sie benachrichtigen.',
	CMN_SEE_ALL: 'Alle anzeigen',
	CMN_EDIT: 'ÄNDERN',
	CMN_MODIFY: 'Bearbeiten',
	CMN_PROMO_CODE: 'Promo-Code',
	CMN_HEADOUT_DISCOUNT: 'Headout-Rabatt',
	CMN_HEADOUT_WALLET: 'Headout Wallet',
	CMN_FB_SIGN_IN: 'Anmelden und schneller buchen',
	CMN_CONTIUE_AS_GUEST: 'oder als Gast fortfahren',
	CMN_LIVE_CHAT: 'Haben Sie Fragen? Nutzen Sie unseren 24-Stunden Live-Chat',
	CMN_NEED_HELP: 'HILFE GEFÄLLIG?',
	CMN_NEWLY_ARRIVED: 'Neu',
	CMN_LOADING: 'Wird geladen ... ',
	CMN_UNAVAILABLE: 'Nicht verfügbar',
	FROM: 'ab',
	CMN_SAVE_UPTO_PERCENT: 'Bis zu {0} % Rabatt',
	CMN_MORE: 'Mehr',
	CMN_NOW: 'Jetzt',
	CMN_NOTE: 'HINWEIS:',
	CMN_PROCESSING: 'Wird bearbeitet',
	CMN_NEXT: 'WEITER',
	CMN_SELECT: 'AUSWÄHLEN',
	CMN_SOLD_OUT: 'AUSVERKAUFT',
	CMN_BOOK: 'BUCHEN',
	CMN_DETAILS: { view: 'Details anzeigen', hide: 'Details ausblenden' },
	CMN_COPY_LINK: 'Diesen Link kopieren',
	CMN_PARTNERS: 'Partner',
	CMN_CONTACT: {
		help: 'Hilfe',
		text: 'Kontakt',
		chat: 'Chat',
		chatWithUs: 'Chat with us',
		liveChat: 'Live-Chat',
		call: 'Telefon {0}',
		callUs: 'Call us',
		callUsAt: 'Rufen Sie uns an unter: {0}',
		callOurHelpline: 'Call us on our 24/7 helpline',
		email: 'E-Mail',
		emailUs: 'Senden Sie uns eine E-Mail',
		facebookMessenger: 'Facebook Messenger',
		whatsapp: 'WhatsApp',
	},
	HELP: 'Hilfe',
	CMN_CLOSE: 'Schließen',

	PRODUCT_META_DESCRIPTION:
		'Buchen Sie jetzt Ihre {0} {1} Tickets! Die besten Preise und Angebote für {0}. Weitere Informationen, Zeiten, Bewertungen und Fotos finden Sie hier.',
	TICKETS: 'Tickets',
	TOURS: 'Touren',
	CATEGORIES: 'Kategorien',
	DEALS: 'Angebote',
	REVIEWS: 'Bewertungen',
	SIGHTSEEING: 'Sightseeing',
	BEST_PRICE: 'Preisvorteil',
	CPGNP_GROUP_SIZE: 'Gruppengröße',
	INVENTORY_ALERT: {
		ALERT_HEADER: 'Dieses Erlebnis ist nicht verfügbar',
		ALERT_CONTENT:
			'Wenn diese Tickets wieder online sind, erfahren Sie es zuerst.',
		BUTTON_TEXT: 'Benachrichtigung erhalten',
		INPUT_PLACEHOLDER: 'E-Mail-Adresse angeben',
	},

	// Download Section
	DOWNLOAD_SECTION: {
		TITLE: 'Headout für unterwegs',
		SUBTITLE:
			'Laden Sie unsere mobile App für bequemere und schnellere Buchungen herunter. \nMit unserem Download-Link können Sie sofort loslegen!',
	},

	LANGUAGE: 'Sprache',
	CURRENCY: 'Währung',
	SELECT_LANGUAGE: 'Sprache auswählen',
	SELECT_CURRENCY: 'Währung auswählen',

	// Search Bar
	SEARCH_BAR: {
		CTA: 'Los gehts',
		PLACEHOLDER: 'Nach Erlebnissen suchen',
		SELECT: 'Stadt auswählen',
	},

	// User Profile Page
	UPP_TABS: {
		RESERVATIONS: 'Meine Buchungen',
		CREDITS: 'Credits',
		SIGN_OUT: 'Abmelden',
		UPCOMING_RESERVATIONS: 'Bevorstehende Buchungen',
		PREV_RESERVATIONS: 'Vergangene Buchungen',
		UPCOMING: 'Bevorstehend',
		PREV: 'Vergangen',
		MANAGE: 'Verwalten Sie Ihre vergangenen und bevorstehenden Buchungen',
		WISHLISTS: 'Wunschliste',
		SETTINGS: 'Einstellungen',
		LEGAL: 'Rechtliches',
		FAQ_SHORT: 'Häufig gestellte Fragen',
		MY_ACCOUNT: 'Mein Konto',
	},
	//CVR Boosters
	CVRB: {
		TRUST_ELEMENT: 'Sichere Buchungen zu den besten Preisen.',
		ONLY: 'Nur noch',
		SEAT_LEFT: 'Sitzplatz übrig!',
		SEATS_LEFT: 'Sitzplätze übrig!',
		SELL_OUT_SOON: 'Bald ausverkauft',
		NO_ADDITIONAL_FEE: 'Keine Zusatzgebühren',
		FREE_CANCELLATION: 'Kostenlose Stornierung bis zum',
		PAPER_LESS:
			'Völlig papierlos – Sie erhalten ein digitales Ticket für Ihr Handy.',
		PEOPLE_WATCHING: 'andere Besucher sehen sich dieses Erlebnis gerade an',
		GET_TICKETS: 'TICKETS BUCHEN',
	},
	RESET_PASSWORD: {
		OLD_PASSWORD: 'ALTES PASSWORT',
		NEW_PASSWORD: 'NEUES PASSWORT',
		CONFIRM_NEW_PASSWORD: 'NEUES PASSWORT BESTÄTIGEN',
		ERROR_TEXT: 'KEINE ÜBEREINSTIMMUNG',
	},

	VIEW_TICKETS: 'TICKETS ANZEIGEN',

	// SEATMAP_SELECT_PAGE
	SEATMAP_SELECT_PAGE: {
		CONFIRM_PAY: 'BESTÄTIGEN UND BEZAHLEN',
		SEATS: 'SITZPLÄTZE',
		SELECT_DATE: 'DATUM AUSWÄHLEN',
		SELECT_SEATS: 'SITZPLÄTZE AUSWÄHLEN',
		TIME: 'Zeit',
		DATE: 'Datum',
	},

	//MICROAUTH_PAGE
	MICROAUTH_PAGE: {
		VERIFY_OWNERSHIP: {
			HEADING: 'Verifizierung des Karteninhabers',
			TEXT:
				'Unser Zahlungsdienstleister hat diese Transaktion zur nochmaligen Überprüfung markiert. ' +
				'Dies geschieht zum Schutz des Karteninhabers und um sicherzustellen, dass die genutzte Karte rechtmäßig für diese Buchung verwendet wurde.\n',
			CHARGE_TEXT:
				'\nDafür haben wir Ihre Karte mit einem geringen Überprüfungsbetrag belastet, der automatisch zurückerstattet wird. ' +
				'Über die Abbuchung werden Sie ggf. von Ihrer Bank per Text-/SMS-/E-Mail-Benachrichtigung informiert. Sie sollten die Abbuchung auch online auf Ihrer Kartenabrechnung einsehen können.' +
				'Um zu bestätigen, dass Sie der Karteninhaber sind, geben Sie bitte den genauen Betrag der Abbuchung in das untenstehende Feld Betrag eingeben ein.',
		},
		VERIFY_MICROAUTH: {
			HEADING: 'Überprüfung des abgehobenen Betrags',
			FAIL_HEADING:
				'Der eingegebene Überprüfungsbetrag ist leider nicht korrekt!',
			TEXT: 'Geben Sie bitte den genauen Betrag ein, der von Ihrem Konto abgebucht wurde.',
			NOTE_TEXT:
				'Für die Überprüfung müssen Sie den zusätzlich abgehobenen Betrag eingeben und nicht den Preis Ihres gebuchten Erlebnisses.',
			FAIL_TEXT:
				'Da der eingegebene Betrag falsch war, konnten wir die Echtheit dieser Transaktion nicht überprüfen.' +
				' Ihre Buchung wurde storniert und der gesamte Betrag zurückerstattet.' +
				' Der Betrag wird innerhalb von 24 Stunden auf Ihrem Konto verbucht werden.',
			INVALID: 'Bitte geben Sie einen gültigen Betrag ein',
			SUCCESS: 'Überprüfung erfolgreich',
			FAIL: 'Überprüfung fehlgeschlagen',
		},
		VERIFY_EMAIL: {
			HEADING: {
				OR: 'Oder per E-Mail überprüfen',
				FAIL: 'Per E-Mail überprüfen',
			},
			TEXT:
				'Wenn Sie gerade nicht auf Ihre Kontoabrechnung zugreifen können oder Ihre Kontoabrechnung keinen Überprüfungsbetrag aufweist,' +
				'können Sie den abgehobenen Betrag innerhalb von 24 Stunden verifizieren. ' +
				'Alternativ können Sie uns auch zusätzliche Dokumente senden, die belegen, dass Sie der rechtmäßige Karteninhaber sind.' +
				'Wir haben Ihnen eine E-Mail mit einem Link geschickt, um den abgehobenen Betrag sowie die Dokumente einzureichen,' +
				'die für die manuelle Überprüfung des Karteninhabers erforderlich sind. ' +
				'Bitte wenden Sie sich an unser Support-Team, wenn Sie zusätzliche Hilfe benötigen.',
			FAIL_TEXT:
				'Wir haben Ihnen eine E-Mail mit Informationen zu den Dokumenten geschickt, die zur Überprüfung des Karteninhabers erforderlich sind.' +
				'Folgen Sie bitte den Schritten in der Email, um die Überprüfung des Karteninhabers abzuschließen.',
		},
		WHATS_THIS: {
			HEADING: 'Weitere Informationen',
			TEXT:
				'Wir verpflichten uns, die Transaktionsintegrität jeder Zahlung auf unserer Plattform zu gewährleisten. ' +
				'Unser Zahlungsdienstleister hat diese Transaktion zur nochmaligen Überprüfung markiert. ' +
				'Dies geschieht zum Schutz des Karteninhabers und um sicherzustellen, dass die genutzte Karte rechtmäßig für diese Buchung verwendet wurde.',
		},
		MONEY: {
			HEADING: 'Was passiert mit meiner Zahlung?',
			TEXT:
				'Ihre Karte wurde NICHT mit dem Buchungsbetrag belastet und wir haben für Sie noch keine Tickets reserviert. ' +
				'Sobald die Überprüfung erfolgreich abgeschlossen wurde, bearbeiten wir Ihre Buchung und reservieren Ihre Tickets.' +
				'Sollte die Überprüfung jedoch fehlschlagen sein oder sollten Sie den Betrag nicht innerhalb von 48 Stunden bestätigen können, erstatten wir Ihnen den gesamten Betrag.',
		},
		FIND_CHARGE: {
			HEADING: 'Wo finde ich den abgehobenen Betrag?',
			TEXT:
				'So finden Sie den Überprüfungsbetrag:\n' +
				'Melden Sie sich auf der Website Ihres Kartenanbieters/Ihrer Bank an und suchen Sie in Ihrer Kontoabrechnung nach einem kürzlich abgehobenen Geldbetrag.\n' +
				'ODER\t' +
				'Möglicherweise hat Ihnen Ihre Bank eine E-Mail/SMS-Benachrichtigung über den abgehobenen Betrag geschickt.',
		},
		INPUT_SECTION: {
			FIELD_TEXT: 'Betrag eingeben',
			BUTTON_TEXT: 'Überprüfen',
			BUTTON_PROCESSING: 'Wird überprüft',
			INVALID: 'UNGÜLTIG',
		},
		RETRY: {
			ATTEMPTS_REMAINING_TEXT: '{0} von {1} Versuchen übrig',
		},
	},

	// Free Tours
	FREE_TOUR_CONTENT: {
		HEADING: 'ERHALTEN SIE EINEN GRATIS RUNDGANG IM WERT VON {0}',
		INFORMATION:
			'Erkunden Sie {0} bei einem kostenlosen geführten Rundgang im Wert von {1}.' +
			'Wählen Sie einfach ein Datum aus und entdecken Sie die Geheimnisse der berühmtesten Attraktionen in {2}.',
		CTA: 'JETZT ZUSCHLAGEN',
		POPUP_COPY: 'CODE KOPIEREN',
		MOBILE_BANNER_TITLE: 'Gratis Tour beanspruchen',
	},
	// Dubai Free Sim
	FREE_SIM_CONTENT: {
		HEADING: 'HOLEN SIE SICH EINE GRATIS SIM-KARTE MIT 5 AED',
		INFORMATION:
			'Holen Sie sich nach Ihrer Landung in Dubai an den Terminals 1 und 3 eine gratis SIM-Karte mit einem Guthaben von 5 AED ab!',
		CTA: 'JETZT ZUSCHLAGEN',
	},
	//friendsInvite.jsx
	FI_WAIT: 'Ihre Anmeldung wird bearbeitet. Bitte warten Sie.',
	FI_TRY: 'Haben Sie Fragen? Wir helfen Ihnen gern weiter.',
	// World Wide Search
	SEARCH_LIST_PAGE: {
		SHOW_MORE: 'Mehr anzeigen',
		WORLD_COLLECTION: 'Weltweite Kategorien',
		WORLD_EXPERIENCES: 'Weltweite Erlebnisse',
		SHOWING_RESULTS: 'Suchergebnisse für',
		NOTHING_FOUND: 'Keine Ergebnisse für {0}',
		NO_RESULT_FOUND: 'Keine Ergebnisse gefunden',
		NO_RESULT_SUBTEXT:
			'Wir konnten keine Erlebnisse zu Ihrer Suche finden.',
		GO_HOME: 'Zurück zur Homepage',
	},
	// Browser not supported popup
	NOT_SUPPORTED_POPUP: {
		TITLE: 'Oh nein, dieser Browser wird leider nicht unterstützt.',
		DESC:
			'Leider wird dieser Browser nicht unterstützt.\n' +
			'Um die beste Online-Erfahrung zu erhalten, laden Sie bitte die neueste Version von Google Chrome, Safari, Firefox oder Microsoft Edge herunter.',
	},
	//svgTourWrapper.jsx
	SVG_FLOW_VIEW_DESC:
		'Ihre Sitzplätze sind nebeneinander und mit uneingeschränkter Sicht.',
	//bookingSummaryCard.jsx, bookingSummarySeatmapCard.jsx
	YOU_SAVED: 'Ersparnis:',
	//tourWrapper.jsx
	SELECT_DATE_AND_TIME: 'Zeit und Datum wählen',
	//singleDate.jsx
	NOT_AVAILABLE: 'Nicht verfügbar',

	//svgTourScreen.jsx
	SCREEN_TITLE: {
		DATE: 'DATUM',
		SHOWTIME: 'VORSTELLUNGSBEGINN',
		PREFERENCE: 'TICKETVARIANTE',
		START_TIME: 'Startzeit',
	},
	//bookingCardBooking.jsx
	CARD_BOOKING_TITLE: {
		BOOKING_DETAILS: 'Buchungsinformationen',
		DATE: 'Datum',
		TIME: 'Zeit',
		SEATS: 'Sitzplätze',
	},
	// Selector Modal
	SELECTOR_MODAL: {
		CURRENCY_CHANGE: 'Währung geändert auf {0}',
		LANGUAGE_CHANGE: 'Sprache geändert auf {0}',
	},
	// Checkout Page
	CHECKOUT_PAGE: {
		PAY_WITH_CARD: 'Mit Karte zahlen',
		SELECT_PAYMENT_OPTION: 'Zahlungsmethode',
		SUBSCRIPTION_TEXT:
			'Jetzt exklusiven Zugang zu Insider-Deals, personalisierten Angeboten und Updates sichern – jederzeit abbestellbar.',
		UNSUB_CHECKBOX_TEXT: {
			DEFAULT: 'Ich möchte keine Updates und Angebote erhalten',
			WHATSAPP:
				'Ich möchte keine Angebote und Empfehlungen per E-Mail oder Updates über WhatsApp erhalten',
		},
		BOOK_WITH: 'Book with ',
	},
	// Don't change the keyNames as API provides that
	SEATMAP_SEATS_SELECTION: {
		UNAVAILABLE: 'Dieser Sitzplatz ist nicht mehr verfügbar.',
		SIDE_SEAT_LEFT_NOT_SELECTED:
			'Ihre aktuelle Auswahl hinterlässt einen freien Einzelplatz neben Ihrem Sitzplatz. Bitte wählen Sie einen anderen Platz aus.',
		SIDE_SEAT_RIGHT_NOT_SELECTED:
			'Ihre aktuelle Auswahl hinterlässt einen freien Einzelplatz neben Ihrem Sitzplatz. Bitte wählen Sie einen anderen Platz aus.',
		ERROR_MESSAGE:
			'Diese Auswahl ist nicht verfügbar. Bitte wählen Sie eine andere.',
	},
	PRICE_MARKUP: {
		BUTTON_STATE: {
			APPLYING: 'Wird angewendet',
			APPLY: 'Anwenden',
		},
		SUCCESS_MESSAGE: 'Preisaufschlag erfolgreich angewendet',
		ERROR_MESSAGE: 'Der Preisaufschlag kann nicht weniger als 0 sein',
	},
	EXTRA_CHARGES: {
		SERVICE_FEE: {
			TEXT: 'Servicegebühr',
			TOOLTIP_TEXT:
				'Die Gebühren beinhalten die Kosten für die Zahlungsabwicklung und die Lieferung. Dadurch können wir einen 24-Stunden Support anbieten und einen sicheren, globalen Marktplatz betreiben.',
		},
	},
	// COVID-19 SANITARY ALERT
	SANITARY_ALERT: {
		TITLE: 'Ihr Wohlergehen ist unsere Priorität',
		DESCRIPTION:
			'Wir haben wichtige Schritte unternommen, um die Sauberkeit durch Desinfektionsmittel mit umfassender und häufiger Oberflächenreinigung zu verbessern. Außerdem wird die Besucherzahl kontrolliert, um einen zu hohen Andrang zu vermeiden.',
		READ_MORE: 'Weiterlesen',
	},
	EMERGENCY_BANNER: {
		MAIN_HEADING: 'Update COVID-19',
		SUB_HEADING:
			'Ihr Wohlergehen ist unsere Priorität. Weitere Informationen zu unseren flexiblen Stornierungsbedingungen finden Sie auf unserer Hilfeseite.',
		READ_MORE: 'Weiterlesen',
	},
	FREE_CANCELLATION_BANNER: {
		CANCELLATION_BEFORE_X_HOURS:
			'Kostenfreie Stornierung bis zu {0} Stunden vor Beginn Ihres Erlebnisses',
		CANCELLATION_ANYTIME:
			'Kostenfreie Stornierung vor Beginn Ihres Erlebnisses',
	},
	LOGIN_MODAL: {
		TITLE: 'Willkommen',
		SUBTITLE:
			'Melden Sie sich an, um Cashback als Guthaben, Insider-Angebote und exklusive Deals zu erhalten.',
		CONTINUE_BROWSING: 'Weitersuchen',
	},
	EMAIL_LOGIN: {
		PLACEHOLDER: 'E-Mail-Adresse',
		INPUT_ERROR: 'Geben Sie bitte eine gültige E-Mail-Adresse ein',
		INVALID: 'Ungültige E-Mail-Adresse',
		FIELD_DESC:
			'Wir senden Ihnen einen Link per E-Mail, mit dem Sie sich sofort anmelden können.',
		SEND_LINK: 'Link senden',
		CHECK: 'Prüfen Sie Ihre E-Mails',
		EMAIL_SENT: 'Die E-Mail wurde gesendet',
		INSTRUCTIONS:
			'Melden Sie sich über den Button in der E-Mail an, die wir an {0} geschickt haben.',
	},
	ATTRACTION_TRACKER_PAGE: {
		HEADING: 'Live-Status: die größten Attraktionen auf der ganzen Welt',
		CONTENT: {
			TOP: 'Während der COVID-19-Pandemie führen wir eine Liste mit den aktuellen Status aller großen kulturellen Brennpunkte der Welt.',
			MIDDLE: 'Der Großteil dieser Wahrzeichen ist derzeit GESCHLOSSEN. Wir können es allerdings kaum erwarten, dass die Status geändert und die Attraktionen wieder GEÖFFNET werden. Und wenn das geschieht, können Sie sich darauf verlassen, dass Sie mit Headout das beste Erlebnis erhalten werden.',
			END: 'Bis dahin, bleiben Sie gesund.',
		},
		OPEN_IN_NEW_TAB: 'In neuem Tab öffnen',
		LIVE: 'Updates zu Live-Status',
		TRACK_ATTRACTION: 'Status der Attraktion prüfen',
	},
	HEADOUT_FROM_HOME: {
		TITLE: 'Langeweile zu Hause?',
		DESC: 'Kein Problem – mit Headout können Sie die Welt bequem von Ihrem Sofa aus entdecken.',
		CTA: 'LOS GEHTS',
	},

	TOTAL_PAID: 'Gesamtbetrag',
	FAQ: 'Häufig gestellte Fragen',
	PURCHASE_AND_GIFT_CREDITS: {
		HEADING:
			'Mit Headout Credits können Sie bald wieder die Welt entdecken – flexibel, einfach, preisgünstig.',
		IS_GIFT_CREDITS: 'Möchten Sie die Credits verschenken?',
		SELECT_CURRENCY:
			'Wählen Sie die Währung und den gewünschten Betrag aus',
		CHAT_SECTION: {
			HEADING: 'Nutzen Sie unseren Live-Chat',
			SUB_TEXT: 'Sollten Sie Fragen haben,',
		},
		CHAT_WITH_US: 'nutzen Sie unseren Live-Chat.',
		TOP_EXPERIENCES: 'Die besten Erlebnisse',
		SLAB_TABS: {
			PRICE_GET: '{0} für',
			PRICE_PAY: '{0} erhalten',
			BOOSTER_TEXT: 'Verkaufsschlager',
			DISCOUNT_FIXED: '{0} % Rabatt',
			DISCOUNT_CUSTOM: 'Bis zu 20 % Rabatt',
			SELECT_AMOUNT: 'Anderer Betrag',
			SELECT_AMOUNT_MODAL: 'Geben Sie den gewünschten Betrag ein',
		},
		PITCH: {
			SAVE_MONEY: {
				HEADING: 'Sparen Sie 20 % – Sie haben es sich verdient',
				SUB_TEXT:
					'Die Zeit des Zuhausebleibens ist bald vorbei. Damit Sie die Welt wieder so richtig erleben können, bieten wir Ihnen in den nächsten 7 Tagen 20 % Rabatt auf Credits an. Los gehts!',
			},
			VALIDITY: {
				HEADING: 'Flexibel und einfach die Welt entdecken',
				SUB_TEXT:
					'Die gekauften Credits können jederzeit und für wirklich jedes Erlebnis überall auf der Welt verwendet werden.',
			},
			GIFT: {
				HEADING: 'Das perfekte Geschenk für Sie und andere',
				SUB_TEXT:
					'Schenken Sie sich selbst oder Ihren Liebsten mit Headout Credits eine aussichtsvolle Zukunft voller Erlebnisse – wir brauchen schließlich alle etwas, auf das wir uns freuen können.',
			},
		},
		REDEEM: {
			SUNGLASSES_FACE: {
				HEADING: '1. Credits kaufen',
				SUB_TEXT:
					'Nach dem Kauf erhalten Sie eine E-Mail zur Bestätigung, dass der Betrag Ihrem Headout-Konto gutgeschrieben wurde.',
			},
			EXPLODING_HEAD: {
				HEADING: '2. Erlebnis auswählen',
				SUB_TEXT:
					'Wann immer Sie wieder reisen möchten, wählen Sie einfach Ihr gewünschtes Erlebnis aus. Ihre Credits sind ein Leben lang gültig.',
			},
			MONEY_MOUTH: {
				HEADING: '3. Geld sparen und die Welt sehen',
				SUB_TEXT:
					'Bei der Buchung werden Ihre Credits automatisch an der Kasse für Sie verrechnet – Ihr Abenteuer kann beginnen.',
			},
		},
		FAQ_QUESTIONS: {
			WHAT_IS_HEADOUT: {
				QUESTION: 'Was ist Headout?',
				ANSWER: 'Unsere Welt zu erleben, ist ein grundlegender Bestandteil für unser gemeinsames Glück. Headout ist eine Online-Plattform für Erlebnisse mit dem Ziel, diese glücklichere Welt zu ermöglichen. Um überall für Unterhaltung und Freude zu sorgen, bieten wir hochwertige Erlebnisse für Menschen auf der ganzen Welt an.',
			},
			REDEEM_CREDITS: {
				QUESTION: 'Wie können Credits eingelöst oder genutzt werden?',
				ANSWER: 'Nach dem Kauf der Credits erhalten Sie eine E-Mail mit weiteren Informationen zur Einlösung. Ihre Credits werden Ihrem Konto sofort gutgeschrieben und können jederzeit sowie überall für den Kauf von beliebigen Erlebnissen verwendet werden. Ganz einfach und ohne Bedingungen.',
			},
			SEND_AS_GIFT: {
				QUESTION: 'Wie werden verschenkte Credits zugestellt?',
				ANSWER: 'Wenn Sie die Geschenkoption wählen, können Sie den Namen und die E-Mail-Adresse der Person angeben, der Sie mit den Credits eine Freude machen möchten. Der Beschenkte erhält dann eine E-Mail von Headout mit weiteren Informationen zum Geschenk und zur Verwendung. Sie erhalten ebenfalls eine E-Mail als Kaufs- und Zustellungsbestätigung Ihres Geschenks.',
			},
			EXPIRY: {
				QUESTION:
					'Haben diese Credits eine begrenzte Gültigkeitsdauer?',
				ANSWER: 'Nein, die Credits können zu einem beliebigen Zeitpunkt eingelöst und verwendet werden.',
			},
			TERMS_AND_CONDITION: {
				QUESTION: 'Wie lauten die Nutzungsbedingungen?',
				ANSWER: 'Es gibt keine. Das einzige, was Sie beachten müssen, ist, dass die Credits erst 4 Wochen nach dem Kauf eingelöst werden können.',
			},
			CHAT: {
				QUESTION: 'Wo finde ich noch mehr Infos dazu?',
				ANSWER: 'Ganz einfach:',
			},
		},
		CUSTOM_AMOUNT_SECTION: {
			SELF_CREDIT: {
				HEADING: 'Geben Sie den gewünschten Betrag ein',
				SUB_TEXT:
					'Sie erhalten bis zu 20 % Rabatt auf den gewünschten Betrag',
			},
			GIFT_CREDIT: {
				HEADING: 'Geben Sie den gewünschten Betrag ein',
				SUB_TEXT:
					'Sie erhalten bis zu 20 % Rabatt auf den gewünschten Betrag',
			},
			CREDITS_GAINED_TEXT: {
				SELF_CREDIT: 'Sie zahlen',
				GIFT_CREDIT: 'Sie zahlen',
				TO_GET: 'und erhalten',
				DISCOUNT_PERCENT: '. Sie sparen {0} %!',
			},
		},
		CTA_TEXT: {
			GET_CREDITS: 'Headout Credits kaufen',
			BUY_NOW: 'Jetzt bezahlen',
		},
		BANNER: {
			HEADING:
				'Das Reisen geht wieder los: Erleben Sie mit den Ersparnissen von heute die Welt von morgen.',
			SUB_TEXT:
				'Erhalten Sie bis zu 20 % Rabatt auf Headout Credits und verwenden Sie Ihre Credits jederzeit, für jedes Erlebnis, überall und ohne Bedingungen.',
			CTA: 'Headout Credits kaufen',
		},
	},
	DISCOUNTED_FUTURE: {
		INFO_HEADING: 'Jetzt reservieren, später reisen, immer sparen',
		INFO_SUBHEADING:
			'Kaufen Sie ermäßigte Gutscheine, die bis zum {0} gültig sind, um Geld zu sparen und die Reiseindustrie zu unterstützen.',
		HEADING: 'Jetzt buchen, später erleben',
		KNOW_MORE: 'Mehr Infos',
		CTA_TEXT: 'Für später reservieren',
		CHECK_AVAILABILITY: 'Verfügbarkeit prüfen',
		SELECT_DATE_TIME: 'Wählen Sie ein Datum für Ihre Buchung',
		PITCH: {
			GO_ANYTIME: {
				HEADING: 'Flexibles Reisen',
				SUB_TEXT:
					'Weil es momentan schwierig ist, feste Reisepläne zu machen, sind diese Gutscheine jederzeit bis zum {0} einlösbar.',
			},
			SAVE_MONEY: {
				HEADING: 'Sofortige Ersparnisse',
				SUB_TEXT:
					'Mit unseren hohen Rabatten profitieren Sie schon jetzt von den Ersparnissen Ihrer nächste Reise.',
			},
			BUCKET_LIST: {
				HEADING: 'Erfüllte Reiseträume',
				SUB_TEXT:
					'Wir wollten alle schon immer die Welt bereisen und die nächsten Jahre bieten die perfekte Gelegenheit dafür – auf gehts!',
			},
		},
		BANNER: {
			TEXT: 'So funktioniert die Option',
			CTA: 'Für später reservieren.',
		},
		HOW_IT_WORKS: {
			HEADING: 'So funktionierts:',
			INFORMATION: {
				PICK: {
					HEADING: 'Wählen Sie Ihr gewünschtes Erlebnis',
					SUB_TEXT:
						'Wir wollten alle schon immer die Welt bereisen und die nächsten Jahre bieten die perfekte Gelegenheit dafür – auf gehts!',
				},
				VOUCHER: {
					HEADING: 'Kaufen Sie Ihren Gutschein',
					SUB_TEXT:
						'Alle Erlebnisse unter der Option Für später reservieren sind in Form eines flexiblen Gutscheins zum ermäßigten Preis erhältlich. Die Gutscheine können jederzeit bis zum {0} eingelöst werden.',
				},
				REDEEM: {
					HEADING:
						'Lösen Sie Ihren Gutschein zu einem beliebigen Zeitpunkt ein',
					SUB_TEXT:
						'Sie können das Datum Ihres Erlebnisses frei wählen und Ihr gewünschtes Zeitfenster auf Headout reservieren, sobald Ihre Reisepläne feststehen.',
				},
			},
		},
		IMAGES_SECTION: {
			HEADING: 'Auf zur nächsten Reise – die Welt ruft',
		},
		HAVE_QUESTION: 'Weitere Fragen beantworten wir gern im',
		CHAT_US: 'Live-Chat',
		FAQ_QUESTIONS: {
			PARAGRAPH: {
				WORKING: {
					QUESTION:
						'Wie funktioniert die Option Für später reservieren?',
					ANSWER: 'Mit Headout können Sie jetzt bequem Tickets für Erlebnisse, Attraktionen und Events buchen, ohne sich auf ein Datum und eine Uhrzeit festlegen zu müssen. Sie können die entsprechenden Produkte jetzt auf Headout.com kaufen und das Erlebnis zu einem beliebigen Zeitpunkt bis zum 31. Dezember 2021 buchen. Alle Produkte dieser Option werden zu einem Sonderrabatt angeboten. Sobald Sie reisebereit sind und die gebuchten Produkte einlösen möchten, können Sie die Buchung ausführen, indem Sie die gewünschte Erlebniszeit auf Headout.com auswählen.',
				},
				DATE_TIME: {
					QUESTION:
						'Wie kann ich die Option Für später reservieren auf Headout.com kaufen bzw. nutzen? Welche Produkte stehen zur Auswahl? ',
					ANSWER: 'Welche Produkte auf Headout.com zur Auswahl stehen, können Sie auf der Website unter der Option Für später reservieren einsehen. Sie müssen das Datum und die Uhrzeit Ihres Besuchs nicht sofort festlegen, sondern können sich später für eine Erlebniszeit entscheiden. ',
				},
				USAGE: {
					QUESTION:
						'Wann kann ich Buchungen der Option Für später reservieren ausführen bzw. nutzen?',
					ANSWER: 'Wählen Sie nach dem Öffnungsdatum des Veranstaltungsortes bzw. 30 Tage nach dem Kaufdatum (je nachdem, welches Ereignis später eintritt) das gewünschte Datum und die Uhrzeit Ihres Besuchs aus, um die Buchung auszuführen.',
				},
				CANCEL: {
					QUESTION:
						'Welche Stornierungsbedingungen gelten für diese Buchungen?',
					ANSWER: 'Buchungen, die unter der Option Für später reservieren vorgenommen werden, können weder geändert noch storniert werden.',
				},
			},
			BULLETS_POINT: {
				LIMITS: {
					QUESTION:
						'Gibt es irgendwelche Beschränkungen oder Begrenzungen für den Kauf oder die Nutzung der Option Für später reservieren? ',
					ANSWER: [
						'Rabattgutscheine/-codes können nicht für die Option Für später reservieren verwendet werden.',
						'Cashback oder Headout Credits aus Ihrem Headout Guthaben können nicht für die Buchung/Nutzung eines Erlebnisses der Option Für später reservieren verwendet werden. ',
						'Sobald Sie die Buchung ausführen, d. h., sobald Sie ein Datum und eine Uhrzeit für Ihr Erlebnis wählen, können Sie die Buchung nicht mehr ändern oder stornieren. Ausgeführte Buchungen der Option Für später reservieren können auch nicht erstattet werden.',
					],
				},
				EXERCISE: {
					QUESTION:
						'Wie führe ich Buchungen der Option Für später reservieren aus?',
					ANSWER: [
						'Nachdem der Zahlungsvorgang erfolgreich abgeschlossen wurde, erhalten Sie einen Buchungsbeleg und einen Gutschein für das ausgewählte Produkt.',
						'Sobald der Veranstaltungsort oder das ausgewählte Produkt für Besucher geöffnet wird, erhalten Sie per E-Mail einen Buchungslink. Mit diesem Link können Sie Ihr gewünschtes Datum und Ihre gewünschte Uhrzeit für das Erlebnis auswählen, um die Buchung auszuführen. ',
						'Sobald Sie die gewünschte Erlebniszeit ausgewählt und damit die Buchung ausgeführt haben, erhalten Sie per E-Mail einen Bestätigungsgutschein und ein Ticket für die Buchung. ',
						'Gehen Sie zum gewünschten Zeitpunkt zum Veranstaltungsort und genießen Sie Ihr gewähltes Erlebnis.',
					],
				},
			},
		},
		WALLET_PAGE_BUY_CREDITS: {
			BASE_CURRENCY: 'Das entspricht',
			VALIDITY: 'Credits haben eine unbegrenzte Gültigkeit',
		},

		REGULAR_BOOKING: {
			HEADING: 'Erlebnis sofort buchen',
			SUB_TEXT:
				'Wählen Sie ein Datum, um Ihre Buchung abzuschließen. Das gewählte Datum Ihrer Buchung kann später nicht mehr geändert werden.',
		},
		LEARN_MORE: 'Weitere Infos',
		CONFIRMATION_PAGE: {
			BANNER: 'Sie erhalten in den nächsten 30 Tagen bzw., wenn der Veranstaltungsort für Besucher geöffnet wird, eine E-Mail, um die gewünschte Erlebniszeit auszuwählen.',
			NEXT_STEPS: 'Die nächsten Schritte',
			PITCH: {
				LINK: {
					HEADING:
						'Sie erhalten innerhalb von 30 Tagen bzw., wenn der Veranstaltungsort geöffnet wird, eine E-Mail, um die gewünschte Erlebniszeit auszuwählen.',
				},
				TIMING: {
					HEADING:
						'Wählen Sie das gewünschte Datum und die gewünschte Uhrzeit aus.',
				},
				VISIT: {
					HEADING:
						'Gehen Sie zum Veranstaltungsort für Ihr Erlebnis.',
				},
			},
		},
	},
	CBB_BOOK_NOW: 'Jetzt buchen',
	REFERRAL_PAGE: {
		GET_INSPIRED_SECTION: {
			TITLE: 'Lassen Sie sich von weiteren tollen Headout-Erlebnissen inspirieren',
			TITLE_MOBILE: 'Inspirationen',
		},
		CITY_CARDS_SECTION: {
			TITLE: 'Finden Sie Headout in 14 Städten',
		},
		BANNER: {
			BANNER_CENTER: {
				TITLE: {
					DEFAULT: 'Ihre {0} warten auf Sie',
					OFFLINE:
						'Unser Empfehlungsprogramm ist derzeit leider offline. Wir sind bald wieder für Sie da.',
				},
				SUB_TEXT: {
					DEFAULT:
						'Mit Ihren Credits können Sie unglaubliche Touren, Aktivitäten und Erlebnisse entdecken und buchen.',
					OFFLINE:
						'Allerdings können Sie trotzdem tolle Touren, Aktivitäten sowie Erlebnisse entdecken und buchen.',
				},
			},
			BANNER_LEFT: {
				TITLE: 'Holen Sie sich {0} Headout Credits',
				SUB_TEXT_1: 'Langeweile am Wochenende?',
				SUB_TEXT_2: 'Erleben Sie die Welt mit Headout!',
			},
			CUSTOMERS: {
				START: 'Über 15 Millionen',
				END: 'Nutzer',
			},
			EXPERIENCES: {
				START: 'Über 10.000',
				END: 'Erlebnisse',
			},
		},
		HEADOUT_DESCRIPTION: {
			TITLE: 'Headout bietet:',
			PITCH_1: {
				TEXT: 'eine {0} Plattform mit {1} Nutzern pro Monat',
				SPECIAL_TEXT_0: 'zuverlässige',
				SPECIAL_TEXT_1: 'über 100.000',
			},
			PITCH_2: {
				TEXT: 'mehr {0} für weniger Geld',
				SPECIAL_TEXT_0: 'Spaß',
			},
			PITCH_3: {
				TEXT: 'zahlreiche Aktivitäten und sogar {0}',
				SPECIAL_TEXT_0: 'Last-Minute-Erlebnisse',
			},
			PITCH_4: {
				TEXT: 'einen Weg, um {0} Erlebnisse zu {1}',
				SPECIAL_TEXT_0: 'über 10.000',
				SPECIAL_TEXT_1: 'entdecken',
			},
		},
		HEADOUT_REVIEW: {
			SECTION_TITLE: 'Was andere Nutzer über uns sagen',
			USER_REVIEWS: [
				{
					TITLE: 'Geniales Erlebnis – unschlagbarer Preis',
					CONTENT:
						'Unser Wüstenfahrer war total freundlich und informativ. Insgesamt ein echt gutes Erlebnis, das ich jedem empfehlen würde, der in Dubai Urlaub macht!',
				},
				{
					TITLE: 'Toller Kundenservice',
					CONTENT:
						'Die Dame von Headout war pünktlich um 19:30 Uhr da. Unsere Sitzplätze waren super. Alles lief reibungslos ab – von Anfang bis Ende! Ich würde Headout definitiv allen meinen Freunden empfehlen!',
				},
				{
					TITLE: 'Lohnt sich auf jeden Fall',
					CONTENT:
						'Wir standen über eine Stunden bei den Katakomben von Paris an und es ging kaum voran. Noch in der Warteschlange haben wir Tickets von Headout gekauft, die Tickets dann um die Ecke abgeholt und sind direkt in die Katakomben reinspaziert. Wir konnten so UNHEIMLICH viel Zeit sparen.',
				},
			],
		},
		REASONS_WHY: {
			SECTION_TITLE:
				'Noch nicht überzeugt? Hier sind 3 gute Gründe, die für Headout sprechen:',
			PRICE_GUARANTEE: {
				TITLE: 'Bestpreisgarantie',
				DESCRIPTION:
					'Genießen Sie exklusiven Zugang zu den niedrigsten Preisen für Last-Minute-Angebote.',
			},
			EXPERIENCES: {
				TITLE: 'Exclusive Erlebnisse',
				DESCRIPTION:
					'Von Geheimtipps bis zu beliebten Hotspots – entdecken Sie die besten Attraktionen.',
			},
			HELP: {
				TITLE: '24-Stunden Support',
				DESCRIPTION:
					'Haben Sie Fragen? Lokale Experten sind jederzeit und überall im Live-Chat erreichbar.',
			},
		},
		REVIEW_CARD: {
			READ_MORE: 'Weiterlesen',
		},
	},
	CITY_DROPDOWN: {
		DEFAULT_TEXT: 'Reiseziel',
		SEARCH_BAR: 'Nach Erlebnissen suchen',
		CAROUSEL_HEADING: 'Top-Reiseziele',
	},
	CITY_SEARCH_PAGE: {
		HEADING: 'Wohin geht es als nächstes?',
		HEADING_MOBILE: 'Nach Erlebnissen suchen',
		SEARCH_INPUT_PLACEHOLDER: 'Finden Sie Ihr nächstes Abenteuer',
		CLOSE_CITIES: 'Top-Reiseziele in Ihrer Nähe',
		ALL_LOCATION: 'Entdecken Sie Städte auf der ganzen Welt',
		RECENT_SEARCHES: 'Letzte Suchen',
		USE_MY_LOCATION: 'Meinen Standort verwenden',
		TOP_LOCATION: 'Top-Reiseziele',
		EXPLORE_LOCATIONS: 'Alle Reiseziele entdecken',
		DIGITAL_EXPERIENCES: {
			HEADING:
				'Hm... hier sind noch keine Erlebnisse vorhanden. Suchen Sie nach einer anderen Stadt oder nutzen Sie unsere digitalen Erlebnisse.',
			CTA: 'Digitale Erlebnisse entdecken',
		},
		SEARCHING: 'Wird gesucht...',
	},
	HOME_PAGE: {
		CITIES_HEADING: 'Die weltbesten Reiseziele',
	},
	HEADER: {
		MORE_ELEMENTS_SECTION: {
			AFFILIATE_LOGIN: 'Affiliate Login',
			BLOG: 'Blog',
			PARTNER: 'Partner',
			ABOUT_US: 'Über uns',
			DOWNLOAD_APP: 'App herunterladen',
		},
	},
	SELECT_OPTION: 'Option wählen',
	PLEASE_SELECT: 'Bitte eine Option wählen',

	COLLECTIONS_IN: 'Kategorien in {0}',
	EXPERIENCES_IN: '{0} Erlebnisse in {1}',
	TOP_COLLECTIONS_IN: 'Top-Kategorien in {0}',
	TOP_COLLECTIONS: 'Die besten Kategorien',

	DOWNLOAD_APPS: {
		TITLE: 'Die Welt mit einem Klick',
		SUB_HEADING:
			'Mit der Headout-App erhalten Sie Tickets direkt auf Ihr Handy und exklusive App-Angebote. Entdecken lohnt sich!',
	},
	ALL_CATEGORIES: 'Alle Kategorien',
	VIEW_ALL: 'Alle anzeigen',
	COLLECTIONS_PAGE: {
		TOP_EXPERIENCES: 'Top-Erlebnisse',
		COMPARISON_TABLE: {
			SELECT_DATE: 'Datum wählen',
			DURATION: 'Dauer',
			FLEXIBLE_DURATION: 'Flexibel',
			INCLUSIONS: 'Inklusive',
			MORE_DETAILS: 'Weitere infos',
			FREE_CANCELLATION: {
				HEADING: 'Kostenlose Stornierung',
				NO_CANCELLATION:
					'Dieses Ticket kann nicht storniert, aber auf Anfrage verschoben werden.',
				PARTIAL_CANCELLATION:
					'Dieses Ticket kann bis zu {0} Stunden vor dem Erlebnis gegen eine volle Rückerstattung storniert werden.',
				FULL_CANCELLATION:
					'Dieses Ticket kann jederzeit vor Beginn des Erlebnisses storniert werden.',
			},
			MORE_INCLUSIONS: 'Mehr anzeigen',
			LESS_INCLUSIONS: 'Weniger anzeigen',
			NEXT_AVAILABLE: 'Verfügbar ab',
		},
	},
	TOP_ATTRACTION: {
		GLOBAL: 'Top-Erlebnisse weltweit',
		CITY: 'Top-Erlebnisse in {0}',
		ALL: 'Alle attraktionen in {0}',
	},
	THINGS_TO_DO: {
		CITY: 'Kategorien durchstöbern',
	},
	CATEGORY_PAGE: {
		RESET: 'Zurücksetzen',
		ALL: 'Alle',
		FILTER: 'Filter',
		APPLY: 'Anwenden',
		CATEGORIES_CITY: 'Kategorien in {0}',
		CATEGORIES_GLOBAL: 'Kategorien weltweit',
		WORLDWIDE: 'Weltweit',
		NUMBERS_OF_EXPERIENCES: '{0} Erlebnisse',
		NUMBERS_OF_EXPERIENCE: '{0} Erlebnis',
		NO_RESULTS_FOUND:
			'Keine Produkte verfügbar. Bitte die Suchkriterien erweitern.',
		ALL_CATEGORIES: 'Alle Erlebnisse',
		MIN_PRICE: 'Mindestpreis',
		MAX_PRICE: 'Höchstpreis',
	},
	SHOW_MORE: 'Mehr anzeigen',
	BREADCRUMB_HOME: 'Hauptmenü',
	WORLDWIDE: 'Weltweit',
	NEARBY_DESTINATION: 'Reiseziele in der Nähe',
	IN: 'in',
	PAYMENT_METHOD: {
		CARD: 'Kredit- oder Debitkarte',
		IDEAL_CHECKOUT: 'iDEAL',
	},
	BROWSE_BY_CATEGORIES: 'Kategorien durchstöbern',

	// Wishlist
	MY_WISHLIST_SINGULAR: 'Meine Wunschliste',
	MY_WISHLIST_PLURAL: 'Meine Wunschlisten',
	LISTING_SINGULAR: '{0} Erlebnis',
	LISTING_PLURAL: '{0} Erlebnisse',
	WISHLIST_CREATE_NEW: 'Wunschliste erstellen',
	WISHLIST_CREATE_BUTTON: 'Erstellen',
	EXPLORE_MORE: 'MEHR ENTDECKEN',
	WISHLIST_EMPTY_WISHLIST: 'Hoppla! Ihre Wunschliste ist leer.',
	// Wishlist toast notifs
	WISHLIST_TOAST_NEW_LIST: 'Neue Wunschliste erstellt',
	WISHLIST_TOAST_ADDED_TO_LIST: 'Zur Wunschliste hinzugefügt',
	WISHLIST_TOAST_REMOVED_FROM_LIST: 'Von der Wunschliste entfernt',
	ADD_TO_WISHLIST: 'Zur Wunschliste hinzufügen',
	WISHLIST_BTN_SAVED: 'Gespeichert',
	WISHLIST_BTN_SAVE: 'Speichern',

	// Loading spinner
	LOADING: 'Wird geladen...',
	// Welcome toast
	WELCOME_TOAST: 'Willkommen {0}',
	//collection page/footer
	PLUS_MORE: 'über {0} mehr',

	AVAILABLE_ONLY_ON_DATE:
		'Dieses Erlebnis ist nur an diesem Datum verfügbar.',
	AVAILABLE_ONLY_ON_TIME: 'Dieses Erlebnis ist nur zu dieser Zeit verfügbar.',
	AVAILABLE_ONLY_ON_DATE_TIME:
		'Dieses Erlebnis ist nur an diesem Datum und zu dieser Zeit verfügbar.',
	UNAVAILABLE_ON_DATE: 'An diesem Datum nicht verfügbar.',
	SELECT_TICKET: 'Ticket wählen',
	PROCEED_TO_PAYMENT: 'Zur Kasse',
	HERE: 'Hier',
	SELECT_TICKET_TYPE: 'Wählen Sie die Ticketvariante aus',
	ITINERARY_ID: 'Reiseroutennummer',
	SELECT_PREFERRED_DATE: 'Wunschdatum wählen',
	SELECT_PREFERRED_TIME: 'Wunschzeit wählen',
	SINGLE_TIME: 'Uhrzeit',
	SELECT_TIME: 'Wählen Sie Ihre gewünschte Uhrzeit',
	GROUP_PRICE_DISPLAYED: 'Der angezeigte Preis gilt für die gesamte Gruppe.',
	GROUP_OF: 'Gruppe mit {0} Personen',
	ENTER_DETAILS: 'Details eingeben',
	PRIMARY_GUEST: 'Hauptgast',
	GUEST_NUMBER: 'Gast {0}',
	NUMBER_OF_HOURS: '{0} Stunden',
	SHOW_ALL: 'Show all',
	SELECTED: 'Ausgewählt',
	NEXT_AVAILABLE: 'Verfügbar am',
	PREV_AVAILABLE: 'Früheres Datum verfügbar:',

	// Long Form Content
	LFC_FALLBACK_SUFFIX: '{0} Guide',

	BOOSTERS: {
		COMBO: 'Kombi-Erlebnis',
		SELLING_OUT_FAST: 'Hohe Nachfrage',
	},
	CHECKOUT_INACTIVITY_DESCRIPTION:
		'Wir reservieren Ihre Tickets für {0} Minuten.',

	REQUEST_TIMEOUT_TRY_AGAIN:
		'Die Anfrage hat zu lange gedauert. Versuchen Sie es später erneut.',

	// Choose Alternative Slots
	CHOOSE_ALTERNATIVE: {
		INVALID_LINK:
			'Looks like this link is invalid.\n' +
			'Please reply back to the original email with slots that work for you.',
		PLEASE_SELECT_VALID_SLOT: 'Bitte ein gültiges Zeitfenster auswählen.',
		SLOT_UPDATED_SUCCESS:
			'Das Zeitfenster wurde erfolgreich aktualisiert. Sie erhalten Ihre Tickets in Kürze.',
	},

	PAGE_NO_UI: ' — Seite {0}',
	PAGE_NO_META: ' (Seite {0})',
	BANNER: {
		HEADING: 'Die weltweit besten Erlebnisse \n' + 'warten auf Sie.',
		SUBHEADING:
			'Finden Sie außergewöhnliche Erlebnisse – von Experten empfohlen und mit Last-Minute-Rabatten, Cashback uvm.',
	},
	BANNER_CITY: {
		HEADING: 'Die besten Erlebnisse in {0} warten auf Sie',
		SUB_HEADING:
			'Finden Sie die besten Angebote in {0} – von Experten empfohlen und mit Last-Minute-Rabatten, Soforttickets, Cashback und noch so viel mehr.',
	},
	COMBO_OF: '{0}er Kombi',
	PLAN_YOUR_COMBO: 'Planen Sie Ihr Kombi-Erlebnis',
	WHO_ALL: 'Wer kommt mit?',
	WHAT_TIME: 'Ihre gewünschte Uhrzeit?',
	COMBO_SUMMARY: 'Your Combo Summary',
	PAYMENT_VERIFICATION_FAILED: 'Zahlungsprüfung fehlgeschlagen.',

	// Cancellation page
	CANCELLATION_CONFIRMATION_TEXT:
		'Bestätigen Sie bitte, ob Sie die Buchung stornieren und eine Rückerstattung haben möchten.',
	CANCELLATION_BUTTON_TEXT: 'Buchung stornieren',
	CANCELLATION_CONFIRMED_TEXT:
		'Ihre Buchung wurde storniert. Innerhalb der nächsten 30 Minuten werden Sie eine E-Mail zur Bestätigung erhalten.',

	EARLIER_DATE_UNAVAILABLE: 'Das zuvor ausgewählte Datum ist nicht verfügbar',
	THINGS_TO_DO_IN_CITY: 'Erlebnisse in {0}',
	CITY_TOP_ATTRACTIONS: '{0} Touristen-Attraktionen',
	TOP_EXPERIENCES_IN_CITY: 'Top-Erlebnisse in {0}',
	TOURIST_ATTRACTIONS: 'Touristen-Attraktionen',
	IMPORTANT_INFORMATION: 'Wichtige Informationen',
	POPULAR_THINGS_TO_DO: 'Beliebte Erlebnisse',

	PAYMENT_FAILURE_ERROR_MESSAGES: {
		'PAY-0700':
			'Ein unbekannter Fehler ist beim Payment Gateway aufgetreten',
		'PAY-0701': 'Karte nicht gefunden. Bitte eine andere Karte versuchen',
		'PAY-0740':
			'Ihre Bank hat diese Transaktion abgelehnt. Das kann passieren, wenn Sie reisen oder höhere Beträge als üblich ausgeben. Kontaktieren Sie bitte Ihre Bank, um die Transaktion zu bestätigen oder eine andere Karte zu verwenden.',
		'PAY-0741':
			'Ihre Karte ist für diese Transaktion nicht konfiguriert. Kontaktieren Sie bitte Ihre Bank, um die Transaktion zu bestätigen oder eine andere Karte zu verwenden.',
		'PAY-0742':
			'Unzureichende Deckung. Bitte verwenden Sie eine andere Karte.',
		'PAY-0743':
			'CVV-Nummer ist falsch. Bitte versuchen Sie es erneut mit der richtigen Nummer.',
		'PAY-0744':
			'Ungültige Kartendaten. Bitte versuchen Sie es erneut oder verwenden Sie eine andere Karte.',
		'PAY-0745':
			'Sie haben das von Ihrer Bank angegebene Abhebungslimit für diese Karte überschritten. Bitte versuchen Sie es mit einer anderen Karte.',
		'PAY-0746':
			'Ihre Bank hat diese Transaktion abgelehnt. Das kann passieren, wenn Sie reisen oder höhere Beträge als üblich ausgeben. Kontaktieren Sie bitte Ihre Bank, um die Transaktion zu bestätigen oder eine andere Karte zu verwenden.',
		'PAY-0752':
			'Sie verwenden eine ältere Version der App. Bitte aktualisieren Sie die App oder buchen Sie Ihre Tickets auf www.headout.com/de.',
		'PAY-0753':
			'Zahlung fehlgeschlagen: Die verwendete E-Mail-Adresse steht möglicherweise auf der schwarzen Liste unseres Payment Gateways. Bitte versuchen Sie es erneut mit einer anderen E-Mail-Adresse.',
		'PAY-0300': '',
	},

	INVALID_CARD_DETAILS: 'Ungültige Kartenangaben',
	TRANSACTION_PROCESSING: 'Ihre Transaktion wird bearbeitet!',
	DO_NOT_REFRESH: 'Diese Seite bitte nicht schließen oder aktualisieren.',
	TRANSACTION_FAILED: 'Transaktion fehlgeschlagen',
	RETRY_PAYMENT: 'Erneuter zahlungsversuch',

	MUST_DO_THINGS_IN_CITY: 'Top-Erlebnisse in {0}',
	SEE_TICKETS: 'Tickets anzeigen',
	PARTNERS_SECTION_HEADING: 'Wir haben die besten Partner',
	CANCELLATION_POLICY_HEADING: 'Stornierungsfrist',
	CANCELLATION_POLICY: {
		HEADING: 'Änderungsrichtlinie',
		NON_CANCELLABLE_NON_RESCHEDULABLE:
			'Diese Tickets können nicht storniert oder verschoben werden.',
		VALID_UNTIL_DATE:
			'Diese Tickets können nicht storniert werden. Sie können jedoch bis zum {0} verwendet werden.',
		VALID_WITHIN_NEXT_DAYS:
			'Diese Tickets können nicht storniert werden. Sie können jedoch jederzeit innerhalb der nächsten {0} Tage verwendet werden.',
		VALID_WITHIN_NEXT_MONTHS:
			'Diese Tickets können nicht storniert werden. Sie können jedoch jederzeit innerhalb der nächsten {0} Monate verwendet werden.',
		EXTENDED_BUT_UNKNOWN_VALIDITY:
			'Diese Tickets können nicht storniert werden. Sie sind jedoch für einen längeren Zeitraum gültig.',
		NON_CANCELLABLE_BUT_RESCHEDULABLE:
			'Diese Tickets können nicht storniert werden. Sie können jedoch bis zu {0} Stunden vor Erlebnisbeginn verschoben werden.',
		CANCELLABLE_HOURS:
			'Sie können diese Tickets bis zu {0} Stunden vor Erlebnisbeginn stornieren, um eine vollständige Rückerstattung zu erhalten.',
		CANCELLABLE_DAYS:
			'Sie können diese Tickets bis zu {0} Tage vor Beginn des Erlebnisses für eine volle Rückerstattung stornieren.',
		CANCELLABLE_UNTIL_DATE:
			'Kostenlose Stornierung bis zum {0} um {1} möglich.',
		NON_REFUNDABLE_TICKETS: 'Strenge Annullierung',
		NON_CANCELLABLE_BUT_RESCHEDULABLE_BEFORE_TIME:
			'Diese Tickets können nicht storniert werden. Sie können jedoch bis zum {0} um {1} Ortszeit verschoben werden.',
		CANCELLABLE_UNTIL_TIME:
			'Diese Tickets können bis um {0} Uhr (Ortszeit) am {1} kostenlos storniert werden.',
	},
	VALIDITY: {
		HEADING: 'Ticketgültigkeit',
		UNTIL_DATE: 'Diese Tickets sind bis zum {0} gültig.',
		UNTIL_DAYS_FROM_PURCHASE:
			'Diese Tickets sind ab dem Kaufdatum {0} Tage gültig.',
		UNTIL_MONTHS_FROM_PURCHASE:
			'Diese Tickets sind ab dem Kaufdatum {0} Monate gültig.',
		EXTENDED_BUT_UNKNOWN_VALIDITY:
			'Diese Tickets sind für einen längeren Zeitraum gültig. Genaue Angaben befinden sich auf dem Ticket.',
		NO_EXTENDED_VALIDITY:
			'Diese Tickets sind nur am gebuchten Datum und zur gebuchten Uhrzeit gültig.',
		VALID_UNTIL: 'Gültig bis: {0}',
		VALID_FOR_MONTHS: 'Gültig für {0} Monate',
		VALID_FOR_DAYS: 'Gültig für {0} Tage',
	},
	NEARBY_CITIES_TO_EXPLORE: 'Städte in der Nähe erkunden',
	PAYPAL: {
		PAY: 'Mit',
		WITH: 'zahlen',
	},
	SIMILAR_EXPERIENCES: 'Das könnte Ihnen auch gefallen',
	SELECT_PAYMENT_METHOD: 'Zum Fortfahren bitte eine Zahlungsmethode wählen.',
	NUMBER_OF_PAYMENT_METHODS: '{0} Optionen verfügbar',

	RESCHEDULE_PAGE: {
		RESCHEDULE_IN_PROGRESS: 'Umbuchung in Bearbeitung',
		RESCHEDULE_IN_PROGRESS_PARAGRAPH:
			'Unser Reservierungsteam bearbeitet Ihre Anfrage. Innerhalb von einer Stunde werden Sie ein Update erhalten. Hier sind Ihre gewünschten Änderungen:',
		RESCHEDULE_SHEET_CTA: 'Okay',
	},
	BROWSE_BY_THEMES: {
		CATEGORY_SUB_IN_CITY: '{0} in {1}',
		VIEW_ALL_CATEGORY: 'Alle {0} anzeigen',
		VIEW_ALL_CATEGORY_SUB_IN_CITY: 'Alle {0} in {1} anzeigen',
	},
	// ****************** Vox Audio Guide Help Page ************************
	HOW_TO_ACCESS_AUDIO_GUIDE: 'Wie ruft man den Audioguide ab?',
	WE_HAVE_LISTED_DOWN_STEP_BY_STEP:
		'Hier ist eine Schritt-für-Schritt Anleitung',
	STEP: 'Schritt',
	NUMERIC_ONE: '1',
	DOWNLOAD_HEADOUT_APP: 'Die Headout App aufs Smartphone herunterladen',
	NUMERIC_TWO: '2',
	TAP_ON_ACCOUNT_ICON:
		'In der Navigationsleiste auf das Account-Symbol tippen',
	NUMERIC_THREE: '3',
	SING_IN_WITH_EMAIL:
		'Mit der E-Mail-Adresse anmelden, die für die Buchung verwendet wurde',
	NUMERIC_FOUR: '4',
	FROM_THE_LIST_TAP_MY_BOOKING: 'In der Liste „Meine Buchungen" auswählen',
	NUMERIC_FIVE: '5',
	FIND_EXPERIENCE_AND_PLAY_AUDIO_GUIDE:
		'Erlebnis finden und auf „Audioguide abspielen" tippen ',
	HAPPY_HEADOUTING: 'Viel Freude bei Ihrem Headout Erlebnis💜',
	WE_HOPE_YOU_ENJOY_EXPERIENCE:
		'Wir hoffen, Ihnen gefällt Ihr Erlebnis mit uns. Wir freuen uns,  Sie bald wiederzusehen!',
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
		UAE_EXP_ON_SALE: 'Die besten Erlebnisse der VAE im SALE',
		UNBELIEVABLE_DISCOUNTS: `Unfassbare Rabatte und Angebote für Top-Attraktionen, Aktivitäten und Erlebnisse in den VAE`,
		SEE_THE_DEALS: 'Deals sichern',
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
