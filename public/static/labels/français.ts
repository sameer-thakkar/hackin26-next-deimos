import { FR as FR_AQUA } from '@headout/aqua/src/constants/labels/français';

import type { Labels } from 'Constants/strings';

type FR_LABELS = Labels & typeof FR_AQUA;

export const FR: FR_LABELS = {
	...FR_AQUA,
	OR: 'ou',
	AT: 'à',

	ONE_WAY_TO_FALL_IN_LOVE_WITH_CITY: '{0} way to fall in love with {1}',
	CPPC_APPLIED: 'Applied',
	FT_PRIVACY_MAIL: 'privacy@headout.com',
	CMN_HEADOUT: 'Headout',

	singleTimeSingleVariantCard: {
		availability: 'This experience is available only at this time',
	},

	GET_INSPIRED: 'Get Inspired',

	PICKUP_ON_NEXT_STEP: 'Pickup will be shared on next step',
	MEET_AT: 'Rendez-vous :',

	BLOG: {
		SECTION_HEADING: 'Travel guides and tips',
		CITY_SECTION_HEADING: 'Get inspired for your {0} visit',
		CITY_EXPLORE_LOCAL_HEADING: 'Explore {0} like a local',
		BROADWAY_SECTION_HEADING: 'More About Broadway Shows',
		LTD_SECTION_HEADING: 'More About West End Shows',
		CITY_HEADING: '{0} Travel Guide',
		BROADWAY_HEADING: 'Broadway Theatre Guide',
		LTD_HEADING: 'London Theatre Guide',
		CITY_DESCRIPTION:
			'Top things to do, budget hacks, public transportation, best restaurants & hotels, culture tips & more inside!',
		BROADWAY_DESCRIPTION: "A first timer's guide to all things Broadway.",
		LTD_DESCRIPTION: "A first timer's guide to all things West End.",
		CITY_BLOG_HEADINGS: {
			ITINERARIES: 'Detailed {0} Itineraries',
			BEST_TIME_TO_VISIT: 'Best Time To Visit {0}',
			DAY_TRIPS: 'Day Trips from {0}',
			TIPS: '{0} Travel Tips',
		},
		BROADWAY_BLOG_HEADINGS: {
			SHOWS: '50+ Trending Broadway Shows',
			CHEAP_TICKET: 'How to snag cheap Broadway tickets',
			SEATING: 'Broadway Theatre seating plans',
			RESTAURANTS: '30 best restaurants on Broadway District',
		},
		LTD_BLOG_HEADINGS: {
			SHOWS: '50+ trending West End shows',
			CHEAP_TICKET: 'How to snag cheap West End tickets',
			SEATING: 'London Theatre seating plans',
			RESTAURANTS: '30 best restaurants on West End District',
		},
	},

	PAYMENT_PROOF_LEAD_GUEST: 'Voyageur principal',
	PAYMENT_PROOF_DATE: 'Date',
	PAYMENT_PROOF_BOOKING_ID: 'Numéro de réservation',
	PAYMENT_PROOF_ITINERARY_ID: "Identifiant de l'itinéraire",
	PAYMENT_PROOF_HEADING: 'Justificatif de paiement',
	PAYMENT_PROOF_TOTAL_AMOUNT_PAID: 'Montant total payé',
	PAYMENT_PROOF_PAYMENT_RECIVED: 'Nous avons reçu le paiement de',
	PAYMENT_PROOF_FOOTER_ONE:
		"Le nom du prestataire local ou de l'opérateur touristique figurera sur le billet d'entrée. L'opérateur se réserve le droit de confier à des tiers les droits et obligations prévus par le contrat de voyage. Headout Inc. n'a aucune influence là-dessus.",

	PAYMENT_PROOF_PLEASE_NOTE: 'Veuillez noter :',

	PAYMENT_PROOF_FOOTER_TWO:
		"Ce document ne constitue pas une facture au regard de la TVA. Il sert uniquement de justificatif de paiement. Ce n'est pas votre billet et il ne peut pas être utilisé pour accéder à l'expérience réservée.",

	PAYMENT_PROOF_HEADOUT: 'Headout Inc.',
	PAYMENT_PROOF_ADDRESS_LINE_ONE: '82 Nassau St #60351,',
	PAYMENT_PROOF_ADDRESS_LINE_TWO: 'New York, NY 10038',
	PAYMENT_PROOF_PHONE: 'Téléphone : +1 347 897 0100',
	PAYMENT_PROOF_EMAIL: 'support@headout.com',
	PAYMENT_PROOF_WEBSITE: 'www.headout.com',

	EACH: 'each',
	PLEASE_SELECT_DATE: 'Please select a date to continue',

	DROPS_PAGE: {
		EPIC_EXPERIENCE: 'Epic experiences at just AED 49',
		DOWNLOAD_APP: 'Download the Headout app',
		JOIN_DAILY_AT: 'Join daily at',
		AT_TIME: ' 5pm ',
		WIN: 'GST (Dubai Standard Time), win your experience',
		BOOK_NOW: 'Book now, travel anytime',
		SCAN_TO_DOWNLOAD: 'Scan to download',
		AVAILABLE_ON: 'Available on',
	},
	DROPS_PAGE_3: {
		ON: 'on',
		HEADING: 'Prices drop to just {0}. Daily.',
		SUBHEADING:
			'{0} best is now yours at up to {1} off. New drops everyday, only on the Headout app',
	},

	THINK_TWICE: 'Think twice-this action is permanent',

	PLEASE_NOTE_USING_SIGN:
		'Please note that if you sign in using the same email, a new account will be created for you.',

	I_WILL_STAY: `I'll stay`,

	STEAL_RECOMMENDATIONS_FROM_EXPERTS: 'Steal recommendations from experts',

	PLAN_YOUR_TRIP: 'Plan your trip',
	YOUR_TRAVEL_GUIDE_FOR_CITY: 'Your travel guide for {0}',
	TYPE_SOMETHING: 'Type something...',
	EMAIL_HAS_BEEN_SUBMITTED_SUCCESSFULLY:
		'Email has been submitted successfully',
	ERROR_SUBSCRIBING_TO_THE_NEWSLETTER: ' subscribing to the newsletter: ',
	ENTER_A_VALID_EMAIL_ID: 'Enter a valid email ID',
	SIGN_UP_FOR_THE_LATEST: 'Sign up for the latest {0} travel guides',
	GET_A_FREE_CITY_GUIDE: 'Get a FREE city guide curated from 11K+ articles',
	TRAVEL_TIPS_TO_YOUR_INBOX:
		'Travel tips, blogs, and itineraries for {0} delivered straight to your inbox.',

	DAY_PLAN: 'DAY PLAN',
	DAY: 'JOUR',
	DAYS: 'JOURS',
	CITY_IN_FOCUS: '{0} in focus',
	TOP_OFFERS_TODAY: 'Top offers today',
	BUCKET_LIST_EXPERIENCES: 'Bucket list experiences',
	EXPLORE_CITY_LIKE_LOCAL: 'Explore {0} like a local',
	DETAILED_DUBAI_ITINERARY: 'Detailed {0} Itinerary',
	HANDPICKED_ITINERARIES: 'Handpicked itineraries',

	CITY_UNWRAPPED_TRAVEL_GUIDE: '{0} unwrapped: Travel guide',
	FREE_GT_VARIANT_INFO_HEADING: 'Why this free tour is special:',
	SCROLL_TO_TOP: 'Selected option',
	COUPON_CODE_DISCOUNT_ERROR: {
		INVALID_PAYMENT_METHOD:
			"This payment method isn't eligible for the offer. Please try a Visa card or remove the coupon to continue.",
		INVALID_CARD:
			'This card can’t be used with the offer. Please try an eligible Visa card or remove the coupon to continue.',
	},

	CTP_CFP_TOP_EXP_IN_CITY: {
		title: 'Meilleures expériences à {0}',
	},
	CITY_PAGE_TOP_EXP: 'Meilleures expériences',
	CITY_PAGE_TOP_ATTR: 'Meilleures attractions',
	TOP_TRENDING_THINGS_TO_DO: 'Top {0} des activités à faire',
	MOST_LOVED_ITINERARIES: 'Itinéraires préférés de nos visiteurs',
	DEAL_OR_NO_DEAL: 'Offres à ne pas manquer',
	TOP_OFFERS: 'Meilleures offres',
	GUARANTEED_SAVINGS: 'Prix réduits',
	SAVE_AT_LEAST_10: 'Min. 10 % de réduction',
	DO_MORE_SAVE_MORE: 'Découvrez plus en dépensant moins',
	BEST_KEPT_SECRETS: 'Expériences insolites',
	EAT_LIKE_NO_ONE_WATCHING: 'Expériences pour se régaler',
	TIPS_TRICKS_AND_MORE: 'Conseils, astuces et autres',
	ONE_EXP_TO_EXPLORE: '{0} expérience à explorer',
	TOTAL_EXPS_TO_EXPLORE: '{0} expériences à explorer',
	TOTAL_WAYS_TO_FALL_IN_LOVE_WITH_CITY: '{0} façons de craquer pour {1}',
	CTP_CFP_RECENTLY_CHECKED: 'Vous avez récemment consulté',
	CONTINUE_BOOKING: 'Poursuivre ma réservation',
	CTP_CFP_HEADOUT_PICKS: {
		title: 'Recommandations Headout',
	},

	/* ************* Tourlist Page *************** */
	// mobile categoryPage.jsx, image - https://imgur.com/MKkLkKK.jpg
	CP_SORT_POPULARITY: 'Les plus populaires',

	CP_PICKED_FOR_YOU: 'Sélectionnées pour vous',
	CP_PRICE_LOW_HIGH: 'Prix (croissant)',
	CP_PRICE_HIGH_LOW: 'Prix (décroissant)',
	CPEX_VIEW_ALL: 'Voir toutes les activités',

	// filters.jsx , image - https://imgur.com/YOtHkS2.jpg
	CPF_TITLE: 'Filtres',

	CPF_SORT_BY: 'Trier par',
	CPF_PRICE_RANGE: 'Fourchette de prix',
	CPF_EVENT_DATE: "Date de l'événement",
	CPF_EVENT_TIME: "Heure de l'événement",
	CPF_RESET: 'Annuler les filtres',

	// timeFilters.jsx, image - https://imgur.com/eMd94jf.jpg
	CPTF_MORNING: 'Matin',

	CPTF_NOON: 'Après-midi',
	CPTF_EVE: 'Soir',
	CPTF_NIGHT: 'Nuit',
	TIME_ONWARDS: 'À partir de {0}',
	FROM_TO_TIME: 'De {0} à {1}',

	// Mobile Sticky Footer, image - https://imgur.com/jgvZWiO.jpg

	STICKY_FOOTER: {
		HEADING: {
			CITIES: 'Villes',
			EXPLORE: 'Explorer',
			SEARCH: 'Rechercher',
			ACCOUNT: 'Compte',
			CATEGORIES: 'Catégories',
			GETHELP: "Obtenir de l'aide 24/7",
			ACCEPTED_PAYMENTS: 'Moyens de paiement',
		},
	},

	CT_HEADER: 'Meilleures villes',
	BBC_SAVE_DISCOUNT: 'Vous économisez {0} %',
	BBC_CTA_PICK_DATE: 'Sélectionnez une date',
	BBC_CTA_SELECT_DATE: 'Sélectionner une date',
	BBC_BEST_PRICE: 'Meilleur prix garanti',

	BBC_CASHBACK_INFO:
		'Vous recevrez {0} de cashback Headout en réservant cette activité. Votre réduction sera automatiquement créditée sur votre compte Headout et pourra être utilisée pour toute réservation future avec Headout.',

	BBC_LOGIN_INFO:
		'Inscrivez-vous pour obtenir {0} en cashback sous la forme de crédits Headout. ' +
		"Utilisez-les pour bénéficier d'une réduction lors de votre prochaine expérience. Ils sont valables indéfiniment.",

	LAST_ENTRY: 'Dernière entrée',
	CLOSED: 'Fermé',
	OPERATING_HOURS: "Heures d'ouverture",
	SELECT_SCHEDULE: 'Sélectionnez un horaire',
	//productCard.jsx
	//Newly Arrived
	PRODUCT_CARD: {
		CASHBACK: '{0} de cashback',
		SAVE: 'Économisez {0} %',
		YOUR_PICK: 'Votre choix',
	},

	// contentBookButton.jsx
	CBB_CHECK_AVAIL: 'Vérifier la disponibilité',

	// suppoertcard.jsx, PPSC , pp-> Product page
	PPSC_CONTACT_TITLE: 'Vous avez des questions ?',

	PPSC_CONTACT_DESC:
		"N'hésitez pas à contacter notre service client 24h/24 et 7j/7",

	PPHP_PITCH_1:
		'Site de confiance utilisé par plus de 100 000 personnes, chaque mois.',

	PPHP_PITCH_2:
		'Profitez des meilleurs prix et de disponibilités de dernière minute.',

	PPHP_PITCH_3: 'Découvrez et profitez de plus de 10 000 expériences.',

	PPHP_PITCH_4:
		'Parcourez nos commentaires vérifiés et nos photos professionnelles.',

	RATINGS: { singular: 'évaluation', plural: 'évaluations' },

	// productPageDescriptors.jsx, PPD
	PPD_MOBILE_TICKET: 'E-billets',

	PPD_HOTEL_PICKUP: 'Prise en charge disponible',
	PPD_INSTANT_CONFIRMATION: 'Confirmation immédiate',
	PPD_SKIP_LINE: 'Accès coupe-file',
	PPRM_READ_MORE: 'Poursuivre la lecture',

	FLEXIBLE_DURATION: 'Durée flexible',
	PPD_FLEXIBLE_DURATION: 'Découvrez à votre rythme',

	PPD_FLEXIBLE_DURATION_SUBTEXT:
		'Choisissez une heure d’entrée, restez aussi longtemps que vous le souhaitez',

	PPD_FREE_CANCEL: 'Annulation gratuite',
	PPD_AUDIO_GUIDE: 'Audioguide',

	PPD_AUDIO_GUIDE_SUBTEXT:
		'Améliorez votre expérience avec un audioguide multilingue',

	PPD_GUIDED_TOUR: 'Visite guidée',
	PPD_RETURN_TRANSFERS: 'Navettes disponibles',
	PPD_MEALS_INCLUDED: 'Repas inclus',

	PPD_MEALS_INCLUDED_SUBTEXT:
		'Un repas somptueux fait partie de l’expérience',

	PPD_VALIDITY: 'Validité prolongée',
	PPD_GROUP_SIZE: 'Groupe de {0} personnes',
	PPD_VIEW_TIMINGS: 'Voir les horaires',
	PPD_OPEN_TODAY: 'Ouvert aujourd’hui',
	PPD_OPENS_TOMORROW: 'Ouvert demain',
	PPD_OPENS_ON: 'Ouvert {0}',

	PPD_EXTENDED_VALIDITY:
		'Il n’est pas nécessaire de choisir une date. La visite est possible à tout moment jusqu’au {0}',

	GET_CASHBACK: 'Recevez {0} de cashback',

	GET_CASHBACK_LONG:
		'Profitez de {0} de cashback en réservant cette expérience',

	GET_CASHBACK_HEADER:
		'Recevez {0} de cashback sous forme de crédits Headout',

	GET_CASHBACK_INFO:
		'Utilisez-les pour économiser davantage sur votre prochaine réservation',

	// productPage.jsx, PP
	PP_HEADING_HIGHLIGHTS: 'Résumé',
	PP_HEADING_VARIANT_SECTION: 'variant-section',
	PP_PINNED_REVIEWS_SECTION: 'pinned-reviews-section',

	PP_HEADING_INCLUSIONS: 'Inclus',
	PP_HEADING_EXCLUSIONS: 'Non inclus',
	PP_HEADING_ADD_INFO: 'Informations supplémentaires',
	PP_HEADING_MY_TICKETS: 'Vos billets',
	PP_HEADING_WHERE: 'Où ça ?',
	PP_HEADING_MEETING_POINT: 'Emplacement',
	PP_LABEL_VIEW_GMAP: 'Afficher dans Google Maps',
	PP_TRENDING: 'En vogue',

	PP_MACHINE_TRANSLATED_CALLOUT_HEADING_TRANSLATED:
		'Certaines parties de cette page ont été traduites par un logiciel de traduction automatique.',

	PP_MACHINE_TRANSLATED_CALLOUT_HEADING_ORIGINAL:
		"Le contenu de cette page apparaît dans sa langue d'origine.",

	PP_MACHINE_TRANSLATED_CALLOUT_CTA_TEXT_ORIGINAL:
		'Voir le contenu original en anglais',

	PP_MACHINE_TRANSLATED_CALLOUT_CTA_TEXT_TRANSLATED:
		'Voir le contenu traduit en {0}',

	PP_SCROLL_TO_TOP: 'Défiler vers le haut',

	// reviewSection.jsx, image - https://imgur.com/bQPs06G.jpg
	PPRS_RATINGS_AND_REVIEWS: 'Évaluations et commentaires',

	PPRS_AGGREGATED_COUNTRIES:
		'Des personnes de <strong>{0}</strong> et <strong>plus de {1} pays</strong> ont adoré cette expérience',

	PPPR_SHOW_MORE_CTA: 'Voir plus de commentaires',

	RATING_LEVEL: {
		5: 'Excellent',
		4: 'Très bien',
		3: 'Acceptable',
		2: 'Mauvais',
		1: 'Très mauvais',
	},
	REVIEW_COUNT: '{0} avis ',
	SORT_BY: 'Trier par',
	MOST_RELEVANT: 'Le plus pertinent',
	RATING_HIGH_TO_LOW: 'Évaluation : par ordre décroissant',
	RATING_LOW_TO_HIGH: 'Évaluation : par ordre croissant',
	APPLY: 'Appliquer',
	RESET: 'Réinitialiser',
	SEE_MORE: 'Voir plus',
	SEE_LESS: 'Voir moins',
	READ_MORE: 'En savoir plus',
	VIEW_ALL_IMAGES: 'Voir toutes les photos',

	COOKIE_CONSENT: {
		BASIC_DESCRIPTION:
			'Nous utilisons des cookies et des technologies similaires à de nombreuses fins, notamment pour améliorer votre expérience sur notre site et pour les publicités.',
		MANAGE_PREFERENCES: 'Configuration',
		PREFERNCES_SAVED: 'Vos préférences ont été sauvegardées.',
		ACCEPT: 'Ok',
		ALLOW_ALL: 'Autoriser tout',
		DENY_ALL: 'Refuser tout',
		HEADING: `Nous accordons toujours de l'importance à votre vie privée`,
		COOKIES: 'Cookies :',
		DESCRIPTION: `*   Les cookies sont de petits fichiers placés sur votre ordinateur, votre appareil mobile ou tout autre appareil par le site Web/la plate-forme, contenant les détails de votre historique de navigation parmi ses nombreuses utilisations.
*   Nous utilisons différents types de cookies pour suivre votre utilisation de notre Plateforme et stocker certaines informations qui nous aident à vous fournir des services plus personnalisés. Certains cookies peuvent être placés sur votre appareil en raison de votre utilisation des services disponibles sur notre plate-forme.
*   D'une manière générale, nous utilisons deux ensembles différents de technologies dans ce cadre :
    *   Il s'agit d'un petit fichier qui est automatiquement placé sur votre appareil lorsque vous accédez à notre plate-forme. Vous pouvez configurer votre navigateur pour qu'il refuse tous les cookies. Dans ce cas, si Vous n'acceptez pas Nos Cookies, Il se peut que Vous ne puissiez pas utiliser certaines parties de Notre Plateforme.
    *   **Balises Web.** Également appelés " pixels invisibles ", " pixel tags " et " single-pixel gifs ", ils sont attachés à diverses sections de notre plate-forme et de nos courriels, ce qui nous permet de surveiller et de comprendre l'activité des utilisateurs.
*   Ces cookies stockés sur votre appareil peuvent être des cookies "persistants" ou des cookies "de session". Les cookies persistants sont ceux qui restent sur votre appareil même lorsque vous êtes hors ligne, tandis que les cookies de session sont automatiquement supprimés dès que vous fermez votre navigateur web.
*   Nous utilisons des cookies de session et des cookies persistants aux fins décrites ci-dessous :
    *   Cookies nécessaires / essentiels
        *   _Type :_ Cookies de session
        *   _Objectif :_ Ces cookies sont essentiels pour vous permettre d'accéder aux différentes sections de la plate-forme et, s'ils ne sont pas autorisés, vous risquez de ne pas pouvoir accéder aux services disponibles sur la plate-forme. Ces cookies nous aident également à authentifier les utilisateurs et à prévenir toute activité frauduleuse sur la plate-forme.
    *   Politique en matière de cookies / Avis Acceptation des cookies
        *   _Type :_ Cookies persistants
        *   _Objectif :_ ces cookies permettent de déterminer si les utilisateurs ont accepté l'utilisation de cookies.
    *   Cookies de fonctionnalité
        *   _Type :_ Cookies persistants
        *   _Objectif :_ Ces cookies nous permettent de nous souvenir des choix que vous faites lorsque vous utilisez la plate-forme, par exemple de vos données de connexion ou de vos préférences linguistiques. L'objectif principal de ces cookies est de vous offrir une expérience plus personnalisée à chaque fois que vous utilisez la plate-forme.

_Tous les termes en majuscules utilisés ci-dessus sont définis dans la politique de confidentialité. Pour une compréhension détaillée, veuillez vous référer à la politique de_ [_confidentialité._](https://www.headout.com/privacy-policy/)`,
	},

	// productBottomTrustInfo.jsx PBTI
	PBTI_TITLE_1: 'PAIEMENT 100 % SÉCURISÉ',
	PBTI_TITLE_2: 'TRUSTPAY',
	PBTI_TITLE_3: 'UNE QUESTION ?',
	PBTI_TITLE_4: 'RÉSERVEZ EN UN CLIC',

	PBTI_DESC_1:
		'Toutes les cartes de crédit et de débit principales sont acceptées.',

	PBTI_DESC_2: 'Paiement 100 % sécurisé et meilleur prix garanti.',

	PBTI_DESC_3:
		'Chattez en direct avec nos experts locaux 24h/24 ou consultez notre rubrique FAQ.',

	PBTI_DESC_4:
		"Téléchargez l'application et profitez d'offres exclusives à portée de main.",

	// missingAnyInfo.jsx
	YES: 'Oui',

	NO: 'Non',
	PPMI_MISSING_ANY_INFO: 'Il vous manque une information ?',
	PPMO_LET_US_KNOW: 'Veuillez nous contacter via le ',

	PPMI_CHAT: 'CHAT',
	PPMI_THANKS: 'Merci pour vos commentaires.',

	// image - https://imgur.com/AFMdJpF.jpg
	// selectScreen.jsx
	VP_TITLE_DATE: "Date de l'événement",
	VP_TITLE_SELECT_DATE: 'Sélectionnez une date',

	VP_TITLE_TIME: 'Votre horaire de début',
	VP_TITLE_SHOWTIME: 'Sélectionnez un horaire de spectacle',
	VP_TITLE_SELECT_TIME_SLOT: 'Sélectionner un créneau horaire',
	VP_TITLE_SELECT_PREFERENCE: 'Que préférez-vous ?',

	BOOKING_PAGE_TIME: {
		HOUR: ' h',
		HOURS: ' h',
		MINUTE: ' min',
		MINUTES: ' min',
	},

	SOLD_OUT: 'Épuisé',
	REMOVE: 'Supprimer',

	// dateButton.jsx
	VPDB_TODAY: "Aujourd'hui",

	VPDB_TOM: 'Demain',
	VPSM_YOUR_SEATS: 'Sélectionnez un siège',
	VPSM_SEATS_SELECTED: {
		SINGLE: '{0} siège sélectionné',
		PLURAL: '{0} sièges sélectionnés',
	},
	VPSM_SEAT_REMOVED: 'Siège retiré',
	VPSM_ISI:
		'Notre algorithme sélectionnera automatiquement les meilleures sièges disponibles dans la catégorie de votre choix.',

	// horizontalDateList.jsx
	HORIZONTAL_DATE_LIST: {
		MORE_DATES: 'Plus de dates',
		FOOTNOTE: 'Tous les prix sont en {0}',
		WHICH_DAY: 'Quel jour ?',
	},

	// timeListItem.jsx
	VPTLI_ENTER_INFO: "Entrez à tout moment pendant les heures d'ouverture ",

	// priceInfo.jsx
	VPPI_DISCOUNT: 'Moins {0} %',

	// tourItem.jsx
	VPVI_TICKETS_LEFT: 'Plus que {0} billets disponibles',

	VPVI_TICKET_LEFT: "Plus qu'1 billet disponible",
	VPVI_SELLING_FAST: 'Dépêchez-vous, bientôt épuisé !',
	VPVI_NEXT_AVAIL: 'Prochaine disponibilité :',
	VPVI_FLEX_ENTRY: 'Entrée flexible',

	VP_DATE_CHANGED: 'La date choisie a été modifiée au',

	// tourUtils.js
	VPVD_FIXED: 'Durée : {0}',

	VPVD_FIX_FLEXI: 'Durée : Horaires flexibles',
	VPVD_FLEXI_FLEXI: 'Durée : Tant que vous le voulez.',

	STARTS_AT: 'Commence à : {0}',
	OPENS_AT: 'Ouverture: {0}',
	VPVS_CLOSES_AT: 'Ferme à : {0}',
	VPVS_OPERATING_HOURS: "Horaires d'ouverture :\n{0} - {1}",

	// FromPrice.jsx
	SAVE_PERCENT: 'Économisez {0}%',
	OFF_PERCENT: '{0} % de réduction',

	// bottomBar.jsx
	NEXT: 'Prochaine étape',

	PREVIOUS: 'Précédent',

	ITINERARY: {
		TAB: 'Itinéraire',
		HEADING: "Itinéraire de l'expérience",
		VIEW_ITINERARY: "Voir l'itinéraire",
		VIEW_DETAILS: 'Voir les détails',
		PASSES_BY_SECTION_HEADING: 'À voir en cours de route',
		SUB_SECTION_HEADING: {
			HIGHLIGHTS: 'Points forts',
			NEARBY_THINGS_TO_DO: 'Choses à faire à proximité',
			THINGS_TO_DO: 'Choses à faire',
		},
		STOP_CARD: {
			TITLE: {
				START: 'Départ',
				END: 'Arrivée',
				STARTING_POINT: 'POINT DE DÉPART',
				STOP: 'ARRÊT',
				ENDING_POINT: "POINT D'ARRIVÉE",
				PASSING_BY: 'PASSE PAR',
			},
			MULTI_POINTS_AVAILABLE: {
				START: '{0} points de départ disponibles',
				END: "{0} points d'arrivée disponibles",
			},
		},
		GET_DIRECTION: "Comment s'y rendre",
		DESCRIPTORS: {
			DURATION: {
				FULL: '{0} h {1} min',
				WITHOUT_HOURS: '{0} min',
				WITHOUT_MINS: '{0} h',
			},
			ATTRACTIONS_COUNT: '{0} attractions',
			ATTRACTION_COUNT: '{0} attraction',
			ACTIVITIES_COUNT: '{0} activités',
			ACTIVITY_COUNT: '{0} activité',
			TOTAL_DURATION: 'Durée totale',
			FREQUENCY: 'Fréquence',
			FIRST_DEPARTURE: 'Premier départ',
			LAST_DEPARTURE: 'Dernier départ',
			FIRST_DEPARTURE_TIME: 'Première heure de départ',
			LAST_DEPARTURE_TIME: 'Dernière heure de départ',
			MODE_OF_TRANSPORT: 'Mode de transport',
			FOOD_AND_DRINKS: 'Nouriture et boissons',
		},
		WALK_DURATION: '{0} à pied',
		MORE: '{0} de plus',
		TIMELINE_VIEW: 'Itinéraire',
		MAP_VIEW: 'Carte',
		MAP_OVERLAY: "Déplacez la carte à l'aide de CTRL/⌘ + votre souris",
		VIEW_EXPERIENCE_MAPPED_OUT: 'Regardez votre expérience sur la carte.',
		OPEN_MAP_VIEW: 'Ouvrir la carte',
		START_POINT_SAME_AS_END_POINT:
			"Votre point d'arrivée sera le même que votre point de départ.",
		ROUTES: 'Routes',
		SIGHTS_COVERED: 'Sites inclus',
		BOARDING_POINT: "Point d'embarquement",
		BOARDING_POINTS: "Points d'embarquement",
		LANDMARKS: 'Monuments',
		VIEW_IN_MAPS: 'Voir sur la carte',
		VIEW_ALL_STOPS: 'Voir tous les arrêts',
		KM: 'km',
		MIN: 'min',
		BY: 'en',
		AT: 'à',
	},

	/* ************** Checkout Page ******************* */
	CP_PERSON_TYPES: {
		ADULT: { singular: 'Adulte', plural: 'Adultes' },
		CHILD: { singular: 'Enfant', plural: 'Enfants' },
		YOUTH: { singular: 'Jeune', plural: 'Jeunes' },
		INFANT: { singular: 'Bébé', plural: 'Bébés' },
		SENIOR: { singular: 'Senior', plural: 'Seniors' },
		MILITARY: { singular: 'Militaire', plural: 'Militaires' },
		MALE: { singular: 'Homme', plural: 'Hommes' },
		FEMALE: { singular: 'Femme', plural: 'Femmes' },
		COUPLE: { singular: 'Couple', plural: 'Couples' },
		GENERAL: { singular: 'Participant·e', plural: 'Participant·es' },
		EUR_STUDENT: {
			singular: "Étudiant·e de l'UE",
			plural: "Étudiant·es de l'UE",
		},
		NON_EUR_STUDENT: {
			singular: 'Étudiant·e hors UE',
			plural: 'Étudiant·es hors UE',
		},
		EUR_CHILD: { singular: "Enfant de l'UE", plural: "Enfants de l'UE" },
		EUR_ADULT: { singular: "Adulte de l'UE", plural: "Adultes de l'UE" },
		NON_EUR_CHILD: {
			singular: 'Enfant hors UE',
			plural: 'Enfants hors UE',
		},
		NON_EUR_ADULT: {
			singular: 'Adulte hors UE',
			plural: 'Adultes hors UE',
		},
		FAMILY: { singular: 'Famille', plural: 'Familles' },
		SWISS_TRAVEL_PASS: {
			singular: 'Swiss Travel Pass',
			plural: 'Swiss Travel Pass',
		},
		SWISS_HALF_FARE_CARD: {
			singular: 'Swiss Half Fare Card ou AG CFF',
			plural: 'Swiss Half Fare Card ou AG CFF',
		},
		RESIDENT_IN_CATALONIA: {
			singular: 'Résident·e en Catalogne',
			plural: 'Résident·es en Catalogne',
		},
		ADULT_REFUNDABLE: {
			singular: 'Remboursement pour adulte',
			plural: 'Remboursement pour adultes',
		},
		CHILD_REFUNDABLE: {
			singular: 'Remboursement pour enfant',
			plural: 'Remboursement pour enfants',
		},
		GENERAL_REFUNDABLE: {
			singular: 'Remboursement général',
			plural: 'Remboursement pour les personnes',
		},
		SENIOR_REFUNDABLE: {
			singular: 'Remboursement pour senior',
			plural: 'Remboursement pour seniors',
		},
		RESIDENT: {
			singular: 'Résident·e',
			plural: 'Résident·es',
		},
		TOURIST: { singular: 'Touriste', plural: 'Touristes' },
		DISCOUNTED_TICKETS: {
			singular: 'Billet à prix réduit',
			plural: 'Billets à prix réduit',
		},
		GROUP: { singular: 'Groupe', plural: 'Groupes' },
		PRIVATE_GROUP: { singular: 'Groupe privé', plural: 'Groupes privés' },
		SMALL_GROUP: { singular: 'Petit groupe', plural: 'Petits groupes' },
		UNEMPLOYED: {
			singular: 'Chômeur·euse',
			plural: 'Chômeur·euses',
		},
		REDUCED_PRICE: { singular: 'Prix réduit', plural: 'Prix réduits' },
		DISABLED_PERSON: {
			singular: 'Personne avec un handicap',
			plural: 'Personnes avec un handicap',
		},
		FAMILY_2_ADULT_1_CHILD: {
			singular: 'Famille (2 adultes + 1 enfant)',
			plural: 'Famille (2 adultes + 1 enfant)',
		},
		FAMILY_2_ADULT_2_CHILDREN: {
			singular: 'Famille (2 adultes + 2 enfants)',
			plural: 'Famille (2 adultes + 2 enfants)',
		},
		FAMILY_2_ADULT_3_CHILDREN: {
			singular: 'Famille (2 adultes + 3 enfants)',
			plural: 'Famille (2 adultes + 3 enfants)',
		},
		FAMILY_2_ADULT_4_CHILDREN: {
			singular: 'Famille (2 adultes + 4 enfants)',
			plural: 'Famille (2 adultes + 4 enfants)',
		},
		STUDENT: {
			singular: 'Étudiant·e',
			plural: 'Étudiant·es',
		},
		PRIMARY_STUDENT: {
			singular: 'Élève du primaire',
			plural: 'Élèves du primaire',
		},
		SECONDARY_STUDENT: {
			singular: 'Élève du secondaire',
			plural: 'Élèves du secondaire',
		},
		EURAIL_PASS_HOLDER: {
			singular: "Titulaire d'un pass Eurail",
			plural: "Titulaires d'un pass Eurail",
		},
		MALAYSIAN_ADULT: {
			singular: 'Adulte malaisien·ne',
			plural: 'Adultes malaisien·nes',
		},
		NON_MALAYSIAN_ADULT: {
			singular: 'Adulte non-malaisien·ne',
			plural: 'Adultes non-malaisien·nes',
		},
		MALAYSIAN_CHILD: {
			singular: 'Enfant malaisien·ne',
			plural: 'Enfants malaisien·nes',
		},
		NON_MALAYSIAN_CHILD: {
			singular: 'Enfant non-malaisien·ne',
			plural: 'Enfants non-malaisien·nes',
		},
	},

	CP_ABOVE_X_YEAR: '{0} ans et plus',
	CP_X_TO_Y_YEAR: '{0} à {1} ans',
	CP_UNDER_X_YEAR: "Jusqu'à {0} ans",

	CP_BREAKUP_SECTION_TYPES: {
		CASHBACK: {
			GUEST: 'Inscrivez-vous pour recevoir {0} de cashback !',
			LOGGED_IN: 'Vous recevrez {0} de cashback !',
		},

		CASHBACK_UNDERLINED: {
			LOGGED_IN: 'Vous recevrez <u>{0} de cashback !</u>',
		},

		CASHBACK_BLOCK_SUBHEADING:
			'Utilisez votre cashback pour réserver des expériences dans plus de 80 villes du monde entier !',

		DISCOUNT: 'Réduction',
		FEES_FOR: 'Frais pour {0}',
	},

	CP_SELECT_NUMBER_OF_TIX: 'Choisissez le nombre de billets',

	SELECT_SCREEN_PROMOCODE_NOTE:
		'Les codes promo sont applicables au moment du paiement.',

	MIN_PAX_MESSAGE: 'Veuillez sélectionner {0} billets au minimum.',
	CP_ANY_AGE: 'Tout âge',

	CP_PAX_RATIO_VALIDATION_TEXT:
		'Vous devez sélectionner un minimum de {0} personnes pour cette expérience.',

	CP_VALIDATION_TEXT: {
		SINGULAR: 'Veuillez sélectionner au moins un billet pour continuer',
		PLURAL: 'Veuillez sélectionner au moins {0} billets pour continuer',
	},

	// bookingSummaryCard.jsx
	CP_RECEIVE_CASHBACK: 'Vous recevrez {0} de cashback',

	CP_BILLABLE: {
		CURRENCY: 'Votre carte sera débitée en {0}',
		DESCRIPTION:
			'Le prix indiqué ici est en {0} selon le taux de conversion actuel. Votre carte sera débitée en {1}.',
		YOU_PAY: 'Vous paierez {0}',
		DESCRIPTION_WITH_USER_CURRENCY:
			"Le paiement en {0} vous permet d'éviter les frais bancaires supplémentaires.",
	},

	CP_TOTAL_PAYABLE: 'Total à payer',
	CP_YOU_PAY: 'Vous paierez {0}',
	CPTI_SUPPORT: 'Assistance 24h/24 et 7j/7',

	//checkoutDetailsComponent.jx
	CPCD_PROMO_CODE_APPLIED: 'Code promo appliqué',

	// press.jsx , image- https://imgur.com/K0tyAht.jpg
	CPPT_ENTRIES: [
		{
			title: 'Apple',
			description:
				'"Choisie comme l\'une des meilleures appli de voyage en 2016."',
		},
		{
			title: 'CNN Money',
			description:
				'"L\'appli essentielle pour vos réservations de dernière minute."',
		},
		{
			title: 'TechCrunch',
			description: '"L\'appli qui met un concierge dans votre poche."',
		},
	],

	// promoCode.jsx
	CPPC_HAVE_COUPON: 'Vous avez un code promo ?',

	CPPC_ENTER_PROMO: 'Entrez votre code promo',
	CPPC_COPY_CODE: 'COPIER LE CODE',
	COPY: 'Copier',
	COPIED: 'Copié',

	CPPC_USE_CODE: {
		withoutTitle:
			'Utilisez le code <strong>{0}</strong> au moment du paiement',
	},

	CPPC_USE_CODE_CHECKOUT: {
		WITHOUT_TITLE:
			'Utilisez le code <strong>{0}</strong> au moment du paiement',
	},

	CPPC_USE_CODE_DISCOUNT: {
		WITHOUT_TITLE:
			"Utilisez le code <strong>{0}</strong> pour béneficier d'une réduction",
	},
	CPPC_APPLY: 'ACTIVER',
	CPPC_HURRY_LIMITED_TIME: 'Dépêchez-vous, offre à durée limitée seulement.',

	CPPC_DISCOUNT_CASHBACK_APPLIED:
		'{0} utilisé. Vous économisez {1} et recevrez {2} de crédits additionels.',

	CPPC_DISCOUNT_APPLIED: 'Code utilisé {0}. Vous économisez {1}.',

	CPPC_CASHBACK_APPLIED:
		'{0} utilisé.  Vous recevrez {1} de crédits additionels.',
	CPUD_ENTER_DETAILS: 'Entrez les coordonnées',
	LEAD_GUEST_DETAILS: 'Coordonnées personnelles',
	CPUD_NAME_HELPER_TEXT: "Identique à la carte d'identité",
	USER_FIELDS_UNQIUE_NAME: 'Entrez un nom différent pour chaque personne',
	PMPCMN_ADD_PMPCMN_FULL_NAME:
		"Entrez le nom correspondant à votre pièce d'identité",

	CPUD_YOUR_TICKETS_SENT_HERE:
		'Les détails de votre commande vous seront envoyés ici.',

	CPUD_MENTION_COUNTRY: "Veuillez mentionner l'indicatif du pays.",
	CPUD_ERROR_NAME: 'Veuillez entrer un nom complet valide.',
	CPUD_ERROR_EMAIL: 'Entrez une adresse e-mail valide',

	CPUD_ERROR_EMAIL_INVALID_CHARACTERS:
		'Entrez un caractère valide (invalide : {0})',

	CPUD_DROPDOWN_HELP: 'Recherchez ou sélectionnez votre option',

	CPUD_ERROR_WEIGHT: 'Veuillez entrer le poids.',

	CPUD_ERROR_MAX_PAX:
		'Maximum {0} personnes sont autorisées pour cette visite.',

	CARD_HOLDER_NAME_ERROR: "Entrez le nom tel qu'il apparaît sur la carte",
	CPUD_ENTER_VALID_CARD: 'Entrez un numéro de carte valide',

	CPUD_MIN_CVV_ERROR: 'Entrez le CVV à 3 chiffres',
	CPUD_MIN_CVV_ERROR_GENERIC_MESSAGE:
		'Entrez un CVV valide (3 ou 4 chiffres)',
	CPUD_MIN_CVV_ERROR_FOR_AMEX: 'Minimum 4 caractères requis.',
	CPUD_EXPIRED_CARD_ERROR: "Entrez une date d'expiration valide (MM/AA)",

	PHONE_INPUT_FIELD: {
		displayname: 'Numéro de téléphone',
		COUNTRY_CODE_PLACEHOLDER: 'Indiquez le nom ou le code du pays',
		SEARCH_COUNTRY_CODE: `Rechercher l'indicatif du pays`,
	},

	// text input
	CPUD_ERROR_VALUE: 'Entrez un code promo valide',

	ERROR_IS_REQUIRED: 'Ce champ est obligatoire',
	CPUD_CARD_ERROR_NAME: 'Veuillez saisir un nom de titulaire de carte valide',
	CPUD_CARD_ERROR_NUMBER: 'Veuillez entrer un numéro de carte valide',
	CPUD_CARD_ERROR_MONTH: 'Mois non valide',
	CPUD_CARD_ERROR_YEAR: 'Année non valide',
	CPUD_CARD_ERROR_CVV: 'CVV non valide',

	SIGN_IN_TO_APPLY: {
		message: 'Vous devez {0} pour appliquer ce code.',
		sign_in: 'vous connecter',
	},

	//checkoutScreen.jsx
	CPPM_CONTEXT_ERROR_BOARD: {
		title: "Oh non, ce créneau/prix n'est plus disponible.",
		description:
			'On dirait que cette expérience est très demandée. Pourriez-vous essayer de réserver à nouveau ?',
		ctxtext: 'ESSAYER À NOUVEAU',
	},

	/* ***************** Checkout Page ************** */
	PMPCMN_RATING: '{0} étoiles attribuées par {1} personnes.',

	GUESTS: 'Participant·es',

	PMPCMN_NO_TICKETS_ERROR:
		'Veuillez sélectionner au moins un billet pour continuer.',

	PMPCMN_NO_TICKETS_MESSAGE: 'Aucun billet sélectionné',
	PMPCMN_CONFIRM_EMAIL: "Confirmer l'adresse e-mail",
	PMPCMN_VERIFY_EMAIL_ERROR: `Les adresses électroniques doivent être identiques.`,
	PMPCMN_PHONE_NO_ERROR: 'Entrez un numéro de téléphone valide',
	PMPCMN_NUMBER_ERROR: 'Ajouter un chiffre valide',
	PMPCMN_FULL_NAME: 'Nom',

	PMPCMN_CARD_SECURE_TEXT:
		'Les détails de votre carte sont sécurisés grâce à un cryptage SSL 2048 bits.',

	CPUD_EMAIL_HELPER_TEXT: 'Nous vous enverrons vos billets ici.',
	CPUD_CONFIRM_EMAIL_HELPER_TEXT: 'Pour être sûr que tout est correct',

	PHONE_HELPER_TEXT: {
		DEFAULT: 'Nous vous tiendrons au courant des mises à jour ici',
		WHATSAPP:
			'Nous pourrions envoyer des mises à jour par SMS/sur Whatsapp',
	},
	TERMS_AND_CONDITION: 'En continuant, vous acceptez {0}, {1} et {2}.',
	CPUD_ERROR: 'Erreur : ',
	CPUD_ERROR_PHONE: 'Veuillez introduire un numéro de téléphone valide.',

	CP_CONFIRM_NAVIGATION:
		'Votre réservation est en cours et ne sera pas traitée si vous quittez cette page.',

	PMPCMN_TERMS_2: 'nos conditions générales',
	PMPCMN_TERMS_4: 'notre politique de confidentialité.',

	// paymentCardComponent.jsx
	PMP_CARD_NUMBER: {
		title: 'Numéro de carte',
	},

	PMP_CARD_EXPIRY: { title: 'Expiration', hint: 'MM/AA' },

	PMP_CARD_CVV: {
		title: 'CVV',
	},

	PMP_HOLDER_NAME: {
		title: 'Nom du titulaire',
	},

	/* ********** Confirmation Page ******************* */
	CONFIRMATION_PAGE_TITLE: 'Headout: Page de confirmation',

	// addTocalender.jsx
	CNF_ADD_TO_CALENDER: 'Ajouter à votre calendrier',

	CNF_CONTINUE: {
		TITLE: {
			GOOGLE: 'Continuer avec Google',
			APPLE: 'Continuer avec Apple',
			EMAIL: 'Continuer par e-mail',
		},
		DESCRIPTION:
			'Vérifiez le statut de vos commandes et accédez à vos listes de souhaits et à de nombreuses autres réductions supplémentaires.',
	},

	UPCOMING_MONTHS_STRIP: 'Dates non disponibles en {0}',
	UPCOMING_MONTHS_STRIP_SINGLE_MONTH: 'Dates non disponibles en {0}',

	LIMITED_DATES_AVAILABLE: 'Dates disponibles limitées',

	// seatmapConfirmation.jsx
	CNFSM_YOU_GOT_CASHBACK: 'Hourra ! Vous obtenez {0} de cashback.',

	// cashbackMissed.jsx
	JUST_MISSED_CASHBACK: 'Vous avez manqué un cashback de {0} !',

	CLAIM_CASHBACK: 'Réclamer le cashback',
	CASHBACK_SIGN_IN: "Récupérez-le en vous identifiant d'un simple clic.",

	// cashbackEligible.jsx
	CNF_CASHBACK_CONGRATS: 'Félicitations {0} !',
	CNF_CASHBACK_ELIGIBLE: 'Vous pouvez bénéficier de {0} de cashback',

	/* ********** Generic ******************* */
	// whyHeadoutStrip.jsx
	GMHS_WHY_HEADOUT: 'Pourquoi choisir Headout ?',
	GWHS_TITLE_DESKTOP:
		'Nous avons été choisis par plus de {0} millions de personnes, vous pouvez compter sur nous',

	GWHS_ITEMS_DESKTOP: [
		{
			title: '+ de {0} millions',
			description:
				'de visiteurs satisfaits grâce à plus de 10 000 expériences.',
		},
		{
			title: '',
			description:
				"+ de 28 000 d'avis vérifiés, dont 90 % notés « excellents ».",
		},
		{
			title: 'Dans les médias',
			description:
				"Recommandé par Apple, CNN, Techcrunch et d'autres marques.",
		},
		{
			title: 'Assistance 24h/24 et 7jrs/7',
			description:
				"Vous avez une question ? Chattez en live avec nos experts locaux, n'importe où, n'importe quand.",
		},
	],

	GWHS_ITEMS_MOBILE: [
		{
			title: '+ de 25 millions',
			description:
				'de visiteurs satisfaits grâce à plus de 10 000 expériences.',
		},
		{
			title: '',
			description:
				"+ de 28 000 d'avis vérifiés, dont 90 % notés « excellents ».",
		},
		{
			title: 'Dans les médias',
			description:
				"Recommandé par Apple, CNN, Techcrunch et d'autres marques.",
		},
	],

	//* ---------Desktop--------- *//
	/* ********** Category Page ******************* */
	// ProductNotFound.jsx
	DPCP_PRODUCT_NOT_FOUND: {
		withFilter: 'Aucune activité ne correspond à ces filtres.',
		withoutFilter: 'Aucune activité disponible.',
	},

	DPCP_SIDE_BAR_ALL_EXP: 'Toutes les activités',
	DPCP_SIDE_BAR_BEST_SELLING: 'Meilleures ventes',
	DPCP_SIDE_BAR_TRENDING_NOW: 'En vogue',

	/* ********** Profile Page ******************* */
	PROFILE_PAGE: {
		MARKUP_SECTION: {
			TITLE: 'Type de majoration',
			UPDATE_DESC: 'Mise à jour de la valeur/du type de majoration',
			PERCENTAGE: 'Pourcentage de majoration',
			AMOUNT: 'Montant de la majoration',
			TYPES: {
				ABSOLUT: 'Absolue',
				PERCENTAGE: 'Pourcentage',
			},
		},
		CREDITS_SECTION: {
			EMPTY_CREDITS: {
				TITLE: 'Crédits Headout',
			},
			INFO: {
				TITLE: 'Comment utiliser vos crédits Headout ?',
				DESC: "Vous pouvez utiliser ces crédits pour acheter tout type d'expérience sur Headout partout dans le monde et économiser de l'argent. Ils seront automatiquement utilisés au moment du paiement. N'attendez plus !",
				MESSAGE:
					"Vos crédits sont valables pendant un an à compter de la date d'émission.",
			},
			EXPLORE: 'Explorez nos meilleures destinations',
			BROWSE: 'Parcourez la sélection de Headout',
		},
		CITY: 'Ville',
	},
	DBPOC_OPEN_UNTIL: "Ouvert jusqu'à {0}",

	// timesHeader.jsx
	VPTP_CHOOSE_ONE_OF_THE_BELOW: "Choisissez l'une des options ci-dessous",

	CPCB_CONFIRM_N_PAY: 'Confirmer et payer',

	// conceirgeOnRequest.jsx
	CPCOR_LIMITED_AVAILABILITY: {
		header: 'Les billets pour cette date sont presque épuisés.',
		content: {
			line1: 'En raison de la forte demande pour cet événement, veuillez contacter notre centre de contact en utilisant les options ci-dessous',
			line2: 'Notre sympathique équipe sera en mesure de confirmer quels billets sont encore disponibles et de les réserver pour vous.',
			line3: 'Nous répondons immédiatement à votre appel.',
		},
	},

	// customFields.jsx
	CPCF_EMAIL: {
		displayname: 'Adresse e-mail',
	},
	RP_SHOW_ALL_REVIEWS: 'Voir tous les commentaires',
	HD_BEST_SELLERS: 'Meilleures ventes',
	FT_PRIVACY_POLICY: 'Politique de confidentialité',
	FT_TERMS_USE: "Conditions d'utilisation",
	FT_MADE_WITH_LOVE_IN_HEADOUT: 'Fait avec ❤️\u00A0à travers le 🌎',

	/* Section-1 */
	FT_HELP_CENTER: 'Assistance',
	FT_CHAT: 'Chattez avec nous',
	FT_CALL: 'Appelez-nous',
	FT_CALL_US_DISCLAIMER: {
		HEADING:
			'Pour obtenir une assistance plus rapide concernant une réservation:',
		SUBTEXT1:
			'Appelez depuis le numéro de téléphone que vous avez indiqué lors de la réservation.',
		SUBTEXT2:
			'Si vous appelez depuis un autre numéro, munissez-vous de votre numéro de réservation et des quatre derniers chiffres du numéro de téléphone utilisé lors de la réservation.',
	},
	FT_CALL_DISCLAIMER:
		"Nous sommes là pour répondre à vos questions. Pour les questions relatives à votre réservation, il est plus rapide d'utiliser le numéro de téléphone utilisé lors de votre réservation, mais vous pouvez appeler n'importe quel numéro.",
	FT_SUPPORT_MAIL: 'support@headout.com',
	FT_OUR_STORY: 'Notre histoire',

	FT_CAREERS: 'Carrières',
	FT_NEWSROOM: 'Actualités',
	FT_COMPANY_BLOG: 'Notre blog',
	FT_TRAVEL_BLOG: 'Blog de voyage',
	FT_EXP_PROVIDERS: "Fournisseurs d'expérience",
	CREATORS_AND_INFLUENCERS: 'Créateurs et influenceurs',
	FT_AFFILIATES_PORTAL: 'Espace affiliés',

	//* ---------Common (Header/footer/extras)--------- *//
	CMN_GO_HOME: "Nous n'avons rien à vous proposer ici.",

	CMN_ABOUT_US: 'À propos de nous',
	CMN_SIGN_IN: "S'inscrire",
	CMN_DOWNLOAD_APP: 'Télécharger l’app',
	CMN_BACK: 'RETOUR',
	CMN_AWESOME: 'Génial !',
	CMN_NOTIFY_YOU: 'Nous vous en informerons.',
	CMN_SEE_ALL: 'Tout voir',
	CMN_EDIT: 'MODIFIER',
	CMN_HEADOUT_DISCOUNT: 'Réductions Headout',
	CMN_NEW: 'Nouveau',

	CMN_PROMO_CODE: 'Code promo',
	CMN_HEADOUT_WALLET: 'Portefeuille Headout',
	CMN_LIVE_CHAT: 'Une question ? Chattez avec nos experts 24h/24 et 7jrs/7.',
	CMN_UNAVAILABLE: 'Indisponible',
	FROM: 'À partir de',
	CMN_SAVE_UPTO_PERCENT: "Jusqu'à - {0} %",
	CMN_NOTE: 'REMARQUE :',

	CMN_NEXT: 'PROCHAINE',
	CMN_SELECT: 'SÉLECTIONNER',
	CMN_SOLD_OUT: 'ÉPUISÉ',

	CMN_DETAILS: {
		view: 'Voir les détails',
	},

	CMN_PARTNERS: 'Partenaires',
	CMN_DOWNLOAD_HEADOUT: `Téléchargez l'application Headout`,

	CMN_CONTACT: {
		help: 'Aide',
		chat: 'Chat',
		liveChat: 'Chat en direct',
		call: 'Appeler le {0}',
		email: 'E-mail',
		emailUs: 'Écrivez-nous',
		facebookMessenger: 'Facebook Messenger',
		whatsapp: 'WhatsApp',
	},

	HELP: 'Aide',

	PRODUCT_META_DESCRIPTION:
		"Réservez vos billets pour {0} à {1} maintenant ! Meilleurs prix et offres pour {0}. Retrouvez plus d'informations, d'horaires, d'avis et de photos ici.",

	COLLECTIONS_SITEMAP_META_TITLE_BASE:
		'Les meilleures choses à faire sur Headout',

	COLLECTIONS_SITEMAP_META_TITLE_FILTER_PAGE:
		'Les meilleures choses à faire sur Headout | {0} | p. {1}',

	COLLECTIONS_SITEMAP_META_DESCRIPTION:
		'Découvrez les meilleures choses à faire sur Headout. Attractions emblématiques et expériences décalées, en passant par les derniers spectacles en ville.',

	CITIES_SITEMAP_META_TITLE_WORLD_BASE:
		'Meilleures villes au monde à visiter - Headout',

	CITIES_SITEMAP_META_TITLE_FILTER_PAGE:
		'Meilleures villes à visiter à {0} - Headout - p. {1}',

	CITIES_SITEMAP_META_DESCRIPTION:
		'Découvrez notre liste de villes à visiter : des sites historiques aux expériences inoubliables, ces destinations sont faites pour votre prochaine aventure.',

	TICKETS: 'Billets',
	TOURS: 'Visites',
	CATEGORIES: 'Catégories',
	DEALS: 'Promos',

	REVIEWS: {
		plural: 'Avis',
	},
	INVENTORY_UNAVAILABLE: {
		HEADING: 'Oups, nous avons un problème',
		MESSAGE: `Oh non ! Toutes les expériences proposées à cette date sont soit épuisées, soit indisponibles. Mais nous pouvons vous en proposer plusieurs à d'autres dates. Vous avez amplement le choix !`,
		CTA: 'Voir les dates disponibles',
	},

	INVENTORY_ALERT: {
		ALERT_HEADER: 'Cette expérience est indisponible',
		ALERT_CONTENT:
			'Vous serez parmi les premiers à être informés quand ces billets seront à nouveau en vente.',
		BUTTON_TEXT: 'Prévenez-moi',
		INPUT_PLACEHOLDER: 'Tapez votre adresse e-mail',
	},
	LANGUAGE: 'Langue',
	CURRENCY: 'Devise',
	POPULAR_CURRENCIES: 'Devises fréquentes',
	MORE_CURRENCIES: 'Autres devises',
	SELECT_LANGUAGE: 'Sélectionnez la langue',
	SELECT_CURRENCY: 'Sélectionnez la devise',

	// Search Bar
	SEARCH_BAR: {
		SELECT: 'Sélectionner une ville',
	},

	// User Profile Page
	UPP_TABS: {
		RESERVATIONS: 'Réservations',
		CREDITS: 'Crédits',
		SIGN_OUT: 'Se déconnecter',
		SETTINGS: 'Paramètres',
		LEGAL: 'Légal',
		FAQ_SHORT: 'Foire aux questions',
		MY_ACCOUNT: 'Mon compte',
		PRICE_MARKUP: 'Price Markup',
		DELETE_ACCOUNT: 'Delete Account',
	},

	//CVR Boosters
	CVRB: {
		SELL_OUT_SOON: 'Peut-être bientôt en rupture de stock',
		NO_ADDITIONAL_FEE: 'Pas de frais additionnels',
	},

	RESET_PASSWORD: {
		OLD_PASSWORD: 'ANCIEN MOT DE PASSE',
		NEW_PASSWORD: 'NOUVEAU MOT DE PASSE',
		CONFIRM_NEW_PASSWORD: 'CONFIRMER LE NOUVEAU MOT DE PASSE',
		ERROR_TEXT: 'NE CORRESPOND PAS',
	},

	// Free Tours
	FREE_TOUR_CONTENT: {
		POPUP_COPY: 'COPIER LE CODE',
		MOBILE_BANNER_TITLE: 'Obtenez votre visite gratuite',
	},
	// World Wide Search
	SEARCH_LIST_PAGE: {
		WORLD_COLLECTION: 'Collections dans le monde entier',
		WORLD_EXPERIENCES: 'Expériences dans le monde entier',
		SHOWING_RESULTS: 'Résultats pour',
		NO_RESULT_FOUND: 'Aucun résultat trouvé',
		NO_RESULT_TITLE: 'Nous sommes aussi confus que vous...',
		NO_RESULT_SUBTITLE:
			"Essayez d'autres mots-clés ou découvrez nos meilleures expériences à la place.",
		NO_RESULT_SUBTEXT: `Nous n'avons pas trouvé d'expériences correspondant à votre recherche.`,
		GO_HOME: 'Retour au menu principal',
	},

	// Browser not supported popup
	NOT_SUPPORTED_POPUP: {
		TITLE: "Oh oh, ce navigateur n'est pas supporté.",
		DESC:
			'Malheureusement, nous ne supportons pas ce navigateur.\n' +
			'Pour obtenir la meilleure expérience, veuillez télécharger la dernière version de Google Chrome, Safari, Firefox ou Microsoft Edge.',
	},

	//bookingSummaryCard.jsx, bookingSummarySeatmapCard.jsx
	YOU_SAVED: 'Vous avez économisé',

	//variantCardList.jsx
	SELECT_DATE_AND_TIME: "Sélectionnez la date et l'heure",

	//singleDate.jsx
	NOT_AVAILABLE: 'Indisponible',

	//svgTourScreen.jsx
	SCREEN_TITLE: {
		DATE: 'DATE',
		TIME: 'Horaire',
		PREFERENCE: 'PRÉFÉRENCE',
		START_TIME: 'HEURE DE DÉBUT',
	},

	//bookingCardBooking.jsx
	CARD_BOOKING_TITLE: {
		BOOKING_DETAILS: 'Détails de la réservation',
		DATE: 'Date',
		TIME: 'Horaire',
		SEATS: 'Sièges',
	},

	// Selector Modal
	SELECTOR_MODAL: {
		CURRENCY_CHANGE: 'La devise a été changée en {0}.',
		LANGUAGE_CHANGE: 'La langue a été changée en {0}',
	},

	// Checkout Page
	CHECKOUT_PAGE: {
		PAY_WITH_CARD: 'Payer par carte',
		SELECT_PAYMENT_OPTION: 'Sélectionnez votre mode de paiement',
		UNSUB_CHECKBOX_TEXT: {
			DEFAULT:
				"Je ne souhaite pas recevoir d'offres personnalisées ou de mises à jour importantes par e-mail.",
			WHATSAPP:
				"Je ne souhaite pas recevoir d'offres personnalisées par e-mail ou de mises à jour importantes via WhatsApp.",
		},
		BOOK_WITH: 'Payer avec ',
		OTHER_PAYMENT_OPTIONS: 'Autres modes de paiement',
		OR_USE_ANOTHER_CARD: 'Or use another card',
	},

	// Don't change the keyNames as API provides that
	SEATMAP_SEATS_SELECTION: {
		LEAVING_SINGLE_EMPTY:
			"Il n'est pas possible de laisser un siège vide à côté des sièges que vous avez choisis. Veuillez modifier votre sélection.",
		UNAVAILABLE: "Ce siège n'est plus disponible.",
		SIDE_SEAT_LEFT_NOT_SELECTED:
			'Votre sélection actuelle laisse un siège vide à côté. Veuillez en choisir un autre.',
		SIDE_SEAT_RIGHT_NOT_SELECTED:
			'Votre sélection actuelle laisse un siège vide à côté. Veuillez en choisir un autre.',
		ERROR_MESSAGE:
			"Cette sélection n'est pas disponible. Veuillez en choisir une autre.",
		NON_CONTINUOUS_SELECTED:
			'Veuillez sélectionner des sièges côte à côte pour poursuivre la réservation.',
		INVALID_QUANTITY_SELECTED:
			"Vous ne pouvez sélectionner qu'un minimum de {0} et un maximum de {1} sièges pour ce spectacle.",
		ALL_SEATS_AT_TABLE_NOT_SELECTED:
			'Please note that you need to purchase all seats at the table.',
	},

	PRICE_MARKUP: {
		BUTTON_STATE: {
			APPLYING: 'Appliquer',
			APPLY: 'Appliquer',
		},
		SUCCESS_MESSAGE: 'La majoration de prix a été appliquée avec succès.',
		ERROR_MESSAGE: 'La majoration de prix ne peut être inférieure à 0.',
	},

	EXTRA_CHARGES: {
		SERVICE_FEE: {
			TEXT: 'Frais de service',
			TOOLTIP_TEXT:
				"Ce montant permet de couvrir les frais des paiements en ligne, l'assistance 24/7, et à gérer une entreprise internationale de confiance.",
		},
	},

	// COVID-19 SANITARY ALERT
	SANITARY_ALERT: {
		TITLE: 'Nous faisons de votre sécurité notre priorité.',
		DESCRIPTION: `Nous avons pris des mesures importantes pour améliorer la propreté à l'aide de désinfectants et nous avons prévu un nettoyage approfondi et régulier des zones à nettoyer. Les foules sont également contrôlées pour éviter les encombrements.`,
		READ_MORE: 'En savoir plus',
	},
	FREE_CANCELLATION_BANNER: {
		CANCELLATION_BEFORE_X_HOURS:
			"Annulation gratuite jusqu'à {0} heures avant le début de votre activité.",
		CANCELLATION_BEFORE_X_DAYS:
			"Annulation gratuite jusqu'à {0} jours avant le début de l'expérience.",
		CANCELLATION_ANYTIME:
			'Annulation gratuite à tout moment avant le début de votre activité',
	},

	LOGIN_MODAL: {
		TITLE: 'Bienvenue',
		SUBTITLE:
			'Connectez-vous pour obtenir du cashback sous forme de crédits, des offres exclusives et des réductions spéciales.',
		CONTINUE_BROWSING: 'Continuer à parcourir',
	},

	EMAIL_LOGIN: {
		PLACEHOLDER: 'Adresse e-mail',
		INPUT_ERROR: 'Veuillez saisir une adresse e-mail valide.',
		INVALID: 'Adresse e-mail invalide',
		FIELD_DESC:
			'Nous vous enverrons un lien par e-mail qui vous permettra de vous connecter immédiatement',
		SEND_LINK: 'Envoyer le lien',
		CHECK: 'Vérifiez vos e-mails !',
		EMAIL_SENT: 'E-mail envoyé',
		INSTRUCTIONS:
			"Pour vous connecter, cliquez sur le bouton figurant dans l'e-mail que nous avons envoyé à {0}.",
	},

	ATTRACTION_TRACKER_PAGE: {
		CONTENT: {
			TOP: "Voici une liste de toutes les attractions principales et de tous les hauts lieux culturels du monde, ainsi que leur situation actuelle. Les parcs à thème, les musées et les attractions de pays tels que le Japon, l'Australie, l'Italie et d'autres encore ont commencé à s'ouvrir à de nouvelles lignes directrices en matière de billetterie et de sécurité.",
			MIDDLE: "La majorité de ces sites sont FERMÉS pour l'instant, mais nous sommes impatients de les voir rouvrir leurs portes. Dès leur ouverture, vous pouvez compter sur Headout pour vous aider à en profiter pleinement.",
			END: "D'ici là, soyez prudent·e et restez en bonne santé.",
		},

		OPEN_IN_NEW_TAB: 'Ouvrir dans un nouvel onglet',
		LIVE: 'Mises à jour de la situation en direct',
	},

	CBB_BOOK_NOW: 'Réserver',

	CITY_SEARCH_PAGE: {
		HEADING: 'Où allez-vous maintenant ?',
		HEADING_MOBILE: 'Rechercher une expérience',
		CLOSE_CITIES: 'Meilleures destinations près de chez vous',
		RECENT_SEARCHES: 'Recherches récentes',
	},

	HOME_PAGE: {
		CITIES_HEADING: 'Destinations les plus populaires au monde',
	},

	HEADER: {
		MORE_ELEMENTS_SECTION: {
			AFFILIATE_LOGIN: 'Accès des affiliés',
			BLOG: 'Blog',
			PARTNER: 'Partenaires',
			ABOUT_US: 'À propos',
			DOWNLOAD_APP: "Télécharger l'app",
		},
	},

	SELECT_OPTION: 'Sélectionner une option',
	SELECT_YOUR_OPTION: 'Sélectionnez votre option',
	PLEASE_SELECT: 'Veuillez sélectionner',
	COLLECTIONS_IN: 'Collections à {0}',
	EXPERIENCES_IN: '{0} expériences en matière de {1}',
	TOP_THINGS_TO_DO_WORLDWIDE: 'Principales activités dans le monde',

	DOWNLOAD_APPS: {
		TITLE: "Téléchargez l'app Headout et économisez jusqu'à 80 %",
		SUB_HEADING:
			'Avec offres exclusives, accès hors ligne à vos billets et mises à jour en temps réel.',
	},

	ALL_CATEGORIES: 'Toutes les catégories',

	COLLECTIONS_PAGE: {
		TOP_EXPERIENCES: 'Meilleures expériences',

		COMPARISON_TABLE: {
			SELECT_DATE: 'Sélectionner une date',
			DURATION: 'Durée',
			FLEXIBLE_DURATION: 'Flexible',
			INCLUSIONS: 'Inclus',
			MORE_DETAILS: 'En savoir plus',
			MORE_INCLUSIONS: 'En voir plus',
			LESS_INCLUSIONS: 'En voir moins',
			NEXT_AVAILABLE: 'Prochaine disponibilité',
		},

		HEADER: {
			EXPERIENCE_ONLY_THE_BEST: '{0} : Ne découvrez que le meilleur',
			OUT_OF: '{0} sur {1} à {2}',
			DESCRIPTION:
				"Nous avons fait le travail pour vous : voici notre sélection des {0} meilleures expériences parmi des centaines d'autres.",
			RATINGS_LABEL: '{0} autres personnes ont adoré',
			RATINGS_DESCRIPTION: "Regardez ce qu'elles en disent",
			OVERVIEW_LABEL: 'Aperçu',
			OVERVIEW_DESCRIPTION: '{0} : Tout ce que vous devez savoir',
		},
	},

	TOP_ATTRACTION: {
		GLOBAL: 'Meilleures choses à faire dans le monde entier',
		CITY: 'Meilleures choses à faire à {0}',
		SIMILAR_COLLECTION: 'Activités similaires à {0}',
		NO_CITY: 'Meilleures expériences',
	},

	PLACES_TO_VISIT: {
		TITLE: 'Endroits à visiter à {0}',
	},

	THINGS_TO_DO: {
		CITY: 'Parcourir par catégorie',
	},

	CATEGORY_PAGE: {
		RESET: 'Réinitialiser',

		ALL: 'Tout',
		APPLY: 'Appliquer',
		CATEGORIES_CITY: 'Catégories à {0}',
		CATEGORIES_GLOBAL: 'Catégories dans le monde',
		WORLDWIDE: 'à travers le monde',
		NUMBERS_OF_EXPERIENCES: '{0} expériences',
		NUMBERS_OF_EXPERIENCE: 'Expérience {0}',

		NO_RESULTS_FOUND:
			'Aucun produit disponible. Veuillez élargir votre recherche.',

		ALL_CATEGORIES: 'Toutes les expériences',
		MIN_PRICE: 'Prix min',
		MAX_PRICE: 'Prix max',
	},

	SHOW_MORE: 'Voir plus',
	COLLAPSE_ALL: 'Masquer tout',
	BREADCRUMB_HOME: 'Accueil',
	PAYMENT_METHOD: {
		CARD: 'Carte de crédit ou de débit',
	},
	WISHLIST_BTN_SAVED: '{0} économisés',

	// Loading spinner
	LOADING: 'Chargement en cours...',

	//collection page/footer
	PLUS_MORE: '+ {0}',

	MORE: 'plus',
	ALL_DATES: 'Toutes les dates',
	TODAY: "Aujourd'hui",
	TOMORROW: 'Demain',

	AVAILABLE_ONLY_ON_DATE:
		"Cette expérience n'est disponible qu'à cette date.",

	AVAILABLE_ONLY_ON_TIME:
		"Cette expérience n'est disponible qu'à ce moment-là.",

	AVAILABLE_ONLY_IN_LANGUAGE: "Cette visite guidée n'est disponible qu'en",

	AVAILABLE_ONLY_ON_DATE_TIME:
		"Cette expérience n'est disponible qu'à cette date et à cette heure.",

	SHOW_TIMINGS: 'Horaires du spectacle',
	PART_ONE: 'Partie 1',
	PART_TWO: 'Partie 2',
	DURATION: 'Durée',

	TWO_PART_SHOW: {
		SELECTED_SEATS_DESCRIPTION:
			'Les places sélectionnées sont pour les deux parties du spectacle.',
	},

	UNAVAILABLE_ON_DATE: 'Non disponible à cette date.',
	PROCEED_TO_PAYMENT: 'Payer',
	HERE: 'Ici',
	SELECT_TICKET_TYPE: 'Sélectionner le type de billet',
	ITINERARY_ID: "Numéro de l'itinéraire",
	SELECT_PREFERRED_DATE: 'Sélectionnez votre date préférée',
	SELECT_PREFERRED_TIME: 'Choisissez votre créneau horaire',
	SELECT_PREFERRED_LANGUAGE: 'Sélectionnez votre langue',
	CHOOSE_LANGUAGE: 'Choisissez une langue',
	SINGLE_TIME: 'Horaires',
	GROUP_PRICE_DISPLAYED: 'Le prix affiché est le total pour le groupe',

	SELECT_TIME: 'Sélectionner un créneau horaire',
	GROUP_OF: 'Groupe de {0} personnes',

	PRIMARY_GUEST: 'Participant·e principal·e',
	LEAD_GUEST: 'Participant·e principal·e',
	GUEST_NUMBER: 'Participant·e {0}',

	SELECTED: 'Sélectionné',
	NEXT_AVAILABLE: 'Prochaine disponibilité:',
	PREV_AVAILABLE: 'Prochaine date disponibile:',

	// Long Form Content
	LFC_FALLBACK_SUFFIX: 'Guide : {0}',

	BOOSTERS: {
		COMBO: 'Combo',
		SELLING_OUT_FAST: 'Bientôt épuisé',
	},

	REQUEST_TIMEOUT_TRY_AGAIN:
		'Le traitement de la demande a pris trop de temps. Essayez à nouveau plus tard.',

	// Choose Alternative Slots
	CHOOSE_ALTERNATIVE: {
		INVALID_LINK:
			"Il semble que ce lien ne soit pas valide.\nVeuillez répondre à l'e-mail original en indiquant les créneaux horaires qui vous conviennent.",
		DATE_NOT_AVAILABLE: "La date sélectionnée n'est pas disponible",
		TIME_NOT_AVAILABLE: "L'horaire sélectionné n'est pas disponible",
		PLEASE_SELECT_VALID_SLOT:
			'Veuillez sélectionner un créneau horaire valide.',
		SLOT_UPDATED_SUCCESS:
			'Le créneau a été mis à jour avec succès. Vous devriez recevoir vos billets sous peu.',
	},

	PAGE_NO_META: ' (Page {0})',

	BANNER: {
		HEADING: 'Les meilleures expériences du monde vous attendent.',
		SUBHEADING:
			'Trouvez des expériences exceptionnelles, triées sur le volet. Profitez de réductions de dernière minute, faites des économies avec du cashback et bien plus encore.',
	},

	BANNER_CITY: {
		HEADING: 'Meilleures expériences à faire à {0}',
		VIDEO_HEADING: 'Découvrez les meilleures choses à faire à {0}',
		SUB_HEADING:
			'Découvrez ce que {0} a de mieux à offrir, selon des spécialistes. Profitez de réductions de dernière minute, de cashback, recevez vos billets immédiatement et bien plus.',
	},
	WHO_ALL: 'Pour combien de personnes ?',
	WHAT_TIME: 'Quelle heure préférez-vous ?',
	SELECT_DATE_TO_PROCEED: 'Veuillez sélectionner une date pour continuer',
	SELECT_DATE: 'Sélectionner une date',

	// Cancellation page
	CANCELLATION_CONFIRMATION_TEXT:
		'Veuillez confirmer si vous souhaitez annuler et vous faire rembourser.',

	CANCELLATION_BUTTON_TEXT: 'Annuler la réservation',

	CANCELLATION_CONFIRMED_TEXT:
		'Votre réservation a été annulée. Vous recevrez un e-mail dans les 30 prochaines minutes pour confirmer le remboursement.',

	EARLIER_DATE_UNAVAILABLE:
		"La date que vous avez choisie plus tôt n'est pas disponible",

	IMPORTANT_INFORMATION: 'Informations importantes',
	THINGS_TO_DO_IN_CITY: 'Que faire à {0}',
	TOP_EXPERIENCES_IN_CITY: 'Meilleures expériences à {0}',
	POPULAR_THINGS_TO_DO: 'Expériences les plus populaires',

	PAYMENT_FAILURE_ERROR_MESSAGES: {
		'PAY-0700': `Une erreur inconnue s'est produite avec la passerelle de paiement.`,
		'PAY-0701': 'Carte non trouvée, veuillez essayer une autre carte.',
		'PAY-0740': `Votre banque a refusé cette transaction. Cela peut arriver lorsque vous voyagez ou que vous dépensez des montants plus élevés que d'habitude. Veuillez contacter votre banque pour autoriser la transaction ou utiliser une autre carte.`,
		'PAY-0741': `Votre carte n'est pas configurée pour cette transaction. Veuillez contacter votre banque pour autoriser cette transaction ou utiliser une autre carte.`,
		'PAY-0742':
			'Le solde de votre carte est insuffisant. Veuillez utiliser une autre carte.',
		'PAY-0743':
			'Votre numéro CVV est incorrect. Veuillez réessayer avec le bon numéro.',
		'PAY-0744':
			'Les détails de votre carte ne sont pas valides. Veuillez réessayer ou utiliser une autre carte.',
		'PAY-0745':
			'Vous avez dépassé la limite de prélèvement pour cette carte selon votre banque. Veuillez essayer avec une autre carte.',
		'PAY-0746': `Votre banque a refusé cette transaction. Cela peut arriver lorsque vous voyagez ou que vous dépensez des montants plus élevés que d'habitude. Veuillez contacter votre banque pour autoriser la transaction ou utiliser une autre carte.`,
		'PAY-0752': `Vous utilisez une ancienne version de l'application. Veuillez mettre l'application à jour ou consulter le site www.headout.com pour réserver vos billets.`,
		'PAY-0753': `Échec du paiement : l'adresse e-mail utilisée pour cette réservation figure peut-être sur la liste noire de notre passerelle de paiement. Veuillez réessayer avec une autre adresse e-mail.`,
		'PAY-0300': `La devise n'est pas acceptée.`,
		'PAY-0748': 'Payment Capture Failed',
		'PAY-0749': 'Payment Refund Failed',
		'PAY-0750': 'Payment Void Not Allowed',
		'PAY-0751': 'Payment Void Failed',
		'PAY-0301': 'Payment Transaction not marked risky.',
		'PAY-0302': 'Payment Transaction expired.',
	},

	INVALID_CARD_DETAILS: 'Données de la carte non valides’',
	ENTER_VALID_CARD_DETAILS_TO_CONTINUE:
		'Entrez des informations valides pour continuer',
	TRANSACTION_PROCESSING:
		'Nous sommes en train de traiter votre transaction.',

	DO_NOT_REFRESH: 'Veuillez ne pas fermer ou rafraîchir cette page.',
	TRANSACTION_FAILED: 'La transaction a échoué.',
	RETRY: 'Réessayer',

	FAILED_PAYMENT_RETRY:
		'Veuillez réessayer ou choisir un autre mode de paiement pour compléter votre réservation.',

	PAYMENT_FAILED_RETRY:
		'Le paiement a échoué, veuillez réessayer ou utiliser une autre méthode.',

	THREE_DS_FAILURE:
		'Veuillez réessayer ou choisir un autre mode de paiement pour compléter votre réservation.',

	MUST_DO_THINGS_IN_CITY: 'Incontournables à faire à {0}',
	SEE_TICKETS: 'Voir les billets',

	PARTNERS_SECTION_HEADING:
		'Nous collaborons avec les meilleurs partenaires au monde',

	CANCELLATION_POLICY_HEADING: "Politique d'annulation",

	CANCELLATION_POLICY: {
		NON_CANCELLABLE_NON_RESCHEDULABLE:
			'Ces billets ne peuvent être ni annulés ni reportés.',

		VALID_UNTIL_DATE:
			'Ces billets ne peuvent pas être annulés. Cependant, vous pouvez les utiliser à tout moment jusqu’au {0}.',

		VALID_WITHIN_NEXT_DAYS:
			'Ces billets ne peuvent pas être annulés. Toutefois, vous pouvez les utiliser à tout moment pendant les {0} prochains jours.',

		VALID_WITHIN_NEXT_MONTHS:
			'Ces billets ne peuvent pas être annulés. Cependant, vous pouvez les utiliser à tout moment durant les {0} prochains mois.',

		EXTENDED_BUT_UNKNOWN_VALIDITY:
			'Ces billets ne peuvent pas être annulés. Cependant, ils sont valables pour une période prolongée.',

		NON_CANCELLABLE_BUT_RESCHEDULABLE:
			'Ces billets ne peuvent pas être annulés. Cependant, ils peuvent être reportés jusqu’à {0} heures avant le début de l’expérience.',

		CANCELLABLE_HOURS:
			'Vous pouvez annuler ces billets jusqu’à {0} heures avant le début de l’expérience et bénéficiez d’un remboursement complet.',

		CANCELLABLE_DAYS:
			'Vous pouvez annuler ces billets jusqu’à {0} jours avant le début de l’expérience et obtenir un remboursement complet.',

		NON_CANCELLABLE_BUT_RESCHEDULABLE_BEFORE_TIME:
			'Ces billets ne peuvent pas être annulés. Toutefois, ils peuvent être reportés jusqu’à {0} le {1}.',

		CANCELLABLE_UNTIL_TIME:
			"Vous pouvez annuler gratuitement jusqu'au {0} le {1}.",
	},

	VALIDITY: {
		HEADING: 'Validité des billets',
		UNTIL_DATE: 'Ces billets sont valables jusqu’au {0}.',
		UNTIL_DAYS_FROM_PURCHASE:
			'Ces billets sont valables pendant {0} jours à compter de la date d’achat.',

		UNTIL_MONTHS_FROM_PURCHASE:
			'Ces billets sont valables pendant {0} mois à compter de la date d’achat.',

		EXTENDED_BUT_UNKNOWN_VALIDITY:
			'Ces billets sont valables pour une durée prolongée. Les détails exacts seront indiqués sur le billet.',

		VALID_UNTIL: 'Valable jusqu’au : {0}',
	},

	NEARBY_CITIES_TO_EXPLORE: 'Villes proches à découvrir',

	PAYPAL: {
		PAY_WITH: 'Payer avec',
	},

	SIMILAR_EXPERIENCES: 'Expériences similaires qui pourraient vous plaire',

	SELECT_PAYMENT_METHOD:
		'Veuillez sélectionner un mode de paiement pour poursuivre.',

	NUMBER_OF_PAYMENT_METHODS: '{0} options disponibles',

	RESCHEDULE_PAGE: {
		RESCHEDULE_IN_PROGRESS: 'Report en cours',
		RESCHEDULE_IN_PROGRESS_PARAGRAPH: `Notre équipe de réservation est sur le coup. Vous devriez recevoir une mise à jour dans l'heure qui suit. Voici les changements que vous avez demandés.`,
		RESCHEDULE_SHEET_CTA: `D'accord`,
		SELECT_REVISED_DATE: 'Sélectionnez une autre date',
		SELECT_REVISED_TIME: 'Sélectionnez une autre heure',
		CONFIRM_RESCHEDULE: 'Confirmer la modification',
		CURRENT_DETAILS: 'Votre réservation en cours',
	},
	DISCOUNTED_SEATS_AVAILABLE: 'Dates avec offres spéciales',

	// ****************** Voucher Page ************************
	VOUCHER: {
		CHECK_IN: 'Entrer',
		TRACKING_LINK: 'Lien de suivi',
		DUMMY_CALLOUT_COPY:
			'Ce billet est uniquement prévu pour des tests en interne. Ne peut être utilisé.',
		BOOKING_ID: 'Numéro de réservation',
		DOWNLOAD_AND_SHOW: 'Téléchargez et montrez votre billet',
		YOUR_TICKET: 'Votre billet',
		CONFIRMATION_NUMBER: 'Montrez le numéro de confirmation',
		SCAN_TICKETS: 'Scannez les billets',
		CLAIM_TICKETS: 'Récupérer les billets',
		DOWNLOAD_TICKETS: 'Télécharger le billet',
		ACCESS_TRACKING_LINK: 'Accéder au lien de suivi',
		ACCESS_DRIVER_AND_RIDE_DETAILS:
			'Accédez aux détails du conducteur et aux informations sur le lieu de rencontre ici.',
		DOWNLOAD_AND_SHOW_PARAGRAPH:
			'Téléchargez et montrez ces billets sur place.',
		ESCORTED_ENTRY_CALLOUT: {
			TITLE: 'Important',
			PARAGRAPH:
				'Rendez-vous à votre point de rencontre (et non de rendez-vous) une fois sur place. Votre hôte prendra le relais ! Faites défiler la page pour les détails du point de rencontre.',
		},
		EXCHANGE_TICKET_NOTE:
			'Échangez ce bon sur place pour obtenir des billets physiques.',
		BOOKING_DETAILS: 'Détails de la réservation',
		IMPORTANT_INSTRUCTIONS: 'Informations importantes',
		CANCELLATION_POLICY: `Politique d'annulation`,
		NEED_HELP: `Besoin d'aide ?`,
		VISIT_HELP_PAGE: `Visitez notre page d'aide`,
		URGENT_CALLS: `Problèmes urgents ? Appelez-nous 24/7`,
		SCAN_CODES: 'Scannez les codes',
		GRID: {
			PURCHASED_BY: 'Acheté par',
			GUEST: 'Participants',
			SEATS: 'Sièges',
			EXPERIENCE_DATE: `Date de l'expérience`,
			DURATION: 'Durée',
			TIME: 'Heure',
			START_TIME: 'Début',
			CLOSING_TIME: 'Heure de fermeture',
			OPENING_TIME: 'Heure d’ouverture',
			VALID_UNTIL: `Valable jusqu'au`,
			LOCATION_REACH_HERE: 'Adresse',
			PICKUP_LOCATION: 'Point de rencontre',
			DIRECTIONS: `Comment s'y rendre`,
			LOCAL_PARTNER_DETAILS: 'Coordonnées du partenaire local',
			PARTNER_REF_NUMBER: 'Numéro de référence du partenaire',
		},
		COMMON_HELP_NOTE:
			'Remarque : Si vous avez des questions concernant cette activité ou toute autre question relative à votre réservation, veuillez consulter notre page de',
		COMMON_HELP_CENTER: 'service client.',
		PENDING: {
			EVENT_DETAILS: `Détails de l'expérience`,
			STATUS_PENDING: 'Statut : En attente',
			RESERVATION_UNDER_PROGRESS:
				'La réservation est en cours. Vos billets vous seront envoyés par e-mail sous peu.',
			KINDLY_REFRESH:
				'Veuillez rafraîchir cette page pour voir vos billets.',
		},
		PSEUDO_OPEN_DATED: {
			HEADING: 'Réservez un créneau pour votre visite',
			RESERVE_MESSAGE: {
				FIRST_HALF: 'pour réserver votre créneau préféré au moins',
				HOURS_BEFORE: 'heures avant',
				SECOND_HALF: 'que vous prévoyez de visiter.',
			},
			CHECK_SLOT_MESSAGE: 'pour vérifier les créneaux disponibles.',
			CLICK_HERE: 'Cliquez ici',
		},
		CANCEL_RESERVATION_PENDING: 'Votre réservation est annulée',
		TICKET_PAX_COUNT: 'Billet {0} sur {1}',
		PURCHASE_DATE: "Date d'achat",
		DISCLAIMER_HEADING: 'Avertissement',
		PRICE: 'Prix',
		DISCLAIMER_PARAGRAPH: `Ce billet donne accès à une personne au(x) parc(s) ou à l'événement indiqué(s) ci-dessus.  Il n'est valable que pour la/les date(s) mentionnée(s).
		Un billet non daté ne garantit pas l'accès au(x) parc(s) en cas de forte affluence ce jour-là.
		Il incombe au/à la titulaire du billet de se conformer au règlement intérieur de chaque zone, affiché à l'entrée.
		Il est interdit de revendre le billet sans autorisation.
		En outre, sauf accord contraire, les billets ne peuvent pas être offerts ou utilisés à des fins publicitaires ou promotionnelles, par exemple dans le cadre d'une loterie.
		Un billet ne comportant pas de numéro de série Disneyland® Paris ne sera pas valable.
		EURO DISNEY ASSOCIÉS S.A.S. - SIREN 397471822 - RCS MEAUX - €3,033,978,999.61 - Licences L-R-22-678, 681, 684, 686, 689, 695, 696, 700, 702, 707, 712, 725, 730, 731 et 4484, L-D-22-3405, 3420, 3421, 3422 et 3454 et L-R-25-2587 et 2588.`,
		SELECTED_OPTION: 'Option sélectionnée',
		UNLOCK_CODES_CTA: 'View Ticket ID',
		UNLOCK_TICKETS:
			'Click the button below to unlock your unique registration ID to sign up on the official website and secure your spot.',
		START_REGISTRATION: 'Access your registration ID',
	},

	BROWSE_BY_THEMES: {
		VIEW_ALL_CATEGORY: 'Voir toutes les expériences',
	},

	// ****************** Vox Audio Guide Help Page ************************
	HOW_TO_ACCESS_AUDIO_GUIDE: "Comment accéder à l'audioguide ?",

	FOLLOW_INSTRUCTIONS:
		'Suivez les instructions suivantes pour accéder aux audioguides',

	STEP: 'Étape',
	INSTALL_OUR_APP: 'Installez notre application',
	INSTALL_OUR_APP_DESC: `Téléchargez et installez l'application Headout sur votre téléphone portable.`,
	GO_TO_ACCOUNT_PAGE: 'Rendez-vous sur la page du compte',
	GO_TO_ACCOUNT_PAGE_DESC: `Tapez sur l'icône du compte dans la barre de navigation.`,
	LOGIN_TO_ACCOUNT: 'Connectez-vous à votre compte',
	LOGIN_TO_ACCOUNT_DESC: `Connectez-vous avec l'adresse e-mail que vous avez utilisée pour votre réservation.`,
	GO_TO_AUDIO_GUIDE: 'Rendez-vous sur la page des audioguides',
	GO_TO_AUDIO_GUIDE_DESC: `Sur l'écran du compte, cherchez et sélectionnez « Audioguides » dans le menu.`,
	START_THE_GUIDE: `Démarrez l'audioguide`,
	START_THE_GUIDE_DESC: `Trouvez votre expérience et tapez sur « lancer l'audioguide ».`,
	HAPPY_HEADOUTING: 'Profitez bien de votre expérience Headout.💜',

	WE_HOPE_YOU_ENJOY_EXPERIENCE:
		'Nous espérons que vous apprécierez votre expérience avec nous. Nous sommes impatients de vous revoir !',

	BOOK_NOW_GO_LATER_BANNER: {
		HEADER: 'La flexibilité, ça nous connaît',
		DESCRIPTION: {
			WITHOUT_VALIDITY: 'Réservez sans devoir choisir une date',
			WITH_VALIDITY: 'Partez à tout moment avant ou à cette date',
			TRAVEL_BEFORE: 'Voyagez avant le',
		},
	},

	B1G1: "Deux pour le prix d'un",
	LESS_IS_MORE_TITLE: 'La crème de la crème',

	LESS_IS_MORE_TEXT:
		'Vous ne trouverez que le meilleur sur Headout. Nous nous chargeons de tout à votre place.',

	GREED_IS_GOOD_TITLE: 'La cupidité a parfois du bon',

	GREED_IS_GOOD_TEXT:
		'Nous vous offrons un service de qualité, les prix les plus bas, une disponibilité de dernière minute et une assistance 24/7.',

	WE_DONT_JUDGE_TITLE: 'Touchez à tout',

	WE_DONT_JUDGE_TEXT:
		"Que ce soit pour une excursion ou un spectacle, un jeu ou un musée, nous avons tout ce qu'il faut.",

	NO_PAIN_ONLY_GAIN_TITLE: 'Vous gagnez au change',

	NO_PAIN_ONLY_GAIN_TEXT:
		"Vous n'avez pas aimé ? Nous vous remboursons. Et nous nous y engageons.",

	HOME_PAGE_BANNER_HEADING:
		'Les meilleures expériences au monde choisies pour vous',

	SEARCH_RESULTS: 'Résultats de la recherche',
	SEE_MORE_RESULTS_FOR: 'Voir plus de résultats pour',
	COUNT_EXPERIENCE: '{0} expérience',
	COUNT_EXPERIENCES: '{0} expériences',
	SPECIAL_OFFER: 'Offre spéciale',

	REVIEW_LOC: {
		VIEW_ORIGINAL: 'Voir le commentaire original en {0}',
		VIEW_ORIGINAL_NO_LANG:
			'Ce commentaire est traduit. Voir le commentaire original.',
		TRANSLATE: 'Traduire le commentaire en {0}',
		LANGUAGES: {
			EN: 'anglais',
			ES: 'espagnol',
			FR: 'français',
			IT: 'italien',
			DE: 'allemand',
			PT: 'portugais',
			NL: 'néerlandais',
		},
	},

	CONTINUE: 'Continuer',
	PICK_ANOTHER_DATE: 'Choisir une autre date',

	LIVE_PRICE: {
		PRICE_DECREASE: {
			TITLE: "Félicitations, vous venez d'économiser {0} de plus! 🎉",
			SUB_TEXT:
				'Le prix de cette expérience a baissé. Profitez de cette réduction et merci de nous avoir choisis.',
		},
		PRICE_INCREASE: {
			TITLE: "Attention ! Le prix de l'expérience a été mis à jour.",
			SUB_TEXT:
				'Le prix a augmenté de {0}. Cela peut arriver en raison de changements de prix de dernière minute de la part du partenaire local. Ne vous inquiétez pas, ce tarif est le plus bas pour le créneau que vous avez choisi.',
		},
		DISCLAIMER: {
			DESCRIPTION:
				'Les prix de cette expérience sont susceptibles de changer au moment de la réservation en raison de modifications de dernière minute de la part du partenaire local.',
		},
	},

	COMBO_UPSELL: {
		SCREEN_TITLE: 'Réservez des combos, obtenez',
		SCREEN_TITLE_OFF_PERCENT: '- {0}%',
		SCREEN_SUBTEXT:
			'En visite à {0} ? Choisissez parmi les expériences ci-dessous et créez de nouveaux souvenirs tout en profitant de belles réductions.',

		PRODUCT_MORE_DETAILS: 'Plus de détails',
		SELECT_A_DATE: 'Sélectionner une date',
		OFF_WITH_PERCENT: 'Réduction {0} %',

		SELECT_A_TIME: 'Sélectionner un créneau horaire',
		RATINGS_TEXT: '{0} évaluations',

		CTA: {
			PROCEED_TO_CHECKOUT: 'Procéder au paiement',
			SKIP: 'Je passe',
			SELECT_PRODUCT: 'Sélectionner le produit',
		},

		MORE_DETAILS: "Plus d'informations",
		PROCEED_TO_CHECKOUT: 'Procéder au paiement',
		FAILED_TO_LOAD: 'Échec du chargement de la page',
		TRY_AGAIN: "Veuillez réessayer ou contacter notre équipe d'assistance.",
		UH_OH: 'Oups !',

		INTERNET_DISCONNECTED:
			'Vous ne semblez pas être connecté·e au réseau internet.',

		TRY_AGAIN_CTA: 'Réessayer',
		CONFIRM_SELECTION: 'Confirmer la sélection',
		TOTAL: 'Total',

		ERROR_MSGS: {
			ALL_MISSING:
				"Veuillez sélectionner la date, l'heure et le nombre de personnes pour continuer",
			DATE_AND_PAX_MISSING:
				'Veuillez sélectionner la date et le nombre de personnes pour continuer',
			TIME_AND_PAX_MISSING:
				"Veuillez sélectionner l'heure et le nombre de personnes pour continuer",
			PAX_MISSING:
				'Veuillez sélectionner le nombre de personnes pour continuer',
		},

		SELECT_PRODUCT: "Sélectionner l'expérience",
		OKAY: "J'ai compris",
		WHO_COMING: 'Sélectionner le nombre de personnes',
		PRICE_BREAKUP: 'Répartition du prix',
	},

	SEAT_SELECTION: 'Sélectionner vos sièges',
	TRAVELER_MEDIA: 'Souvenirs de vacances',

	LTT: {
		SELECT_TIME: 'Sélectionner une heure',
		AVAILABLE_TIME: 'Créneau horaire disponible',

		EXPERIENCE_AVAILABLE_ONLY_AT:
			'Cette expérience est disponible uniquement à l’heure indiquée ci-dessous',

		TWO_PART_SHOW: 'Spectacle en deux parties',
		INTERVAL: 'Entracte',
		EDIT: 'Modifier',
		CLEAR_ALL: 'Tout effacer',
		SELECTION_CLEARED: 'Sélection effacée',
		UNDO: 'Annuler',
		TOTAL: 'Total',
		VIEW_SELECTED_SEATS: 'Voir les places sélectionnées',
		BACK_TO_SEATMAP: 'Retour au plan de la salle',

		SEATS_SELECTED: {
			SINGLE: '{0} siège sélectionné',
			PLURAL: '{0} sièges sélectionnés',
		},
	},

	REVIEWS_SECTION: {
		SECTION_HEADING: 'Des millions de personnes adorent partir avec nous',
		SORTING: {
			MOST_RELEVANT: 'Le plus pertinent',
			MOST_RECENT: 'Le plus récent',
			SORT_BY: 'Trier par',
		},
		FILTERING: {
			GREATER_THAN_4: '4+ étoiles',
			EQUAL_TO_3: '3 étoiles',
			LESS_THAN_3: '< 3 étoiles',
			WITH_IMAGES: 'Avec images',
		},
		EMPTY_STATE: {
			SUB_HEADING:
				"Aucun commentaire n'a été trouvé pour les filtres sélectionnés.",
			CTA: 'Voir tous les commentaires',
		},
		VERIFIED_REVIEW: 'Avis de partenaire vérifié',
		REVIEW_SECTION_HEADER: 'Les avis de nos voyageurs',
		TRUST_VB_TAG: 'Réservation vérifiée',
		HEADING: "Ce qu'en disent nos visiteurs",
		HEADING_BOOSTER_TEXT: 'Aimé par +35 M de gens',
		SEE_MORE_BUTTON_TEXT: 'Afficher les {0} avis',
		REVIEW_CARD_MODAL_TITLE: 'Avis',
	},

	PERSONA_AFFINITY: {
		SECTION_HEADING: '{0}, selon vos goûts',
	},

	USE_COUPON_CODE: 'UTILISER LE CODE PROMO',
	MINIMUM_10_OFF:
		"Au moins - 10 % lorsque vous réservez via l'application Headout",

	SCAN_ME: 'Scannez-moi',
	BOOK_IN_APP: "Réserver via l'app",

	APP_PAGE: {
		CITY_LINE: 'Les billets pour votre expérience à {0} vous attendent',
		DOWNLOAD_APP_TO_ACCESS_TICKETS:
			'Téléchargez l’app pour accéder à vos billets dès maintenant !',
		ACCESS_TICKET_OFFLINE: 'Accédez à votre billet hors ligne',
		SCAN_TO_DOWNLOAD: 'Scanner pour télécharger',
		GET_REAL_TIME_INFO: 'Obtenez des mises à jour en temps réel en chemin',
		GET_APP_ONLY_DEALS: 'Obtenez des offres exclusives à l’app',
		AVAILABLE_ON: 'Disponible sur',
	},

	SELECT_PAGE_REVAMP: {
		SELECT_DATE: 'Sélection',

		PHOTO_GALLERY: 'Galerie photos',

		HEADOUT_GALLERY: 'Galerie Headout',
		GUEST_SNAPSHOTS: 'Clichés souvenirs',
	},

	LIVE_INVENTORY: {
		SLOT_UNAVAILABLE: "Ce créneau n'est plus disponible.",
		DIFFERENT_SLOT: 'Veuillez sélectionner un autre créneau.',
		CTA: 'Réserver un autre créneau',
	},

	COOKIE_BANNER: {
		DESKTOP:
			'Headout utilise des cookies pour améliorer votre visite du site Web.',
		MOBILE: 'Nous utilisons des cookies.',
		LEARN_MORE: 'En savoir plus',
	},

	SEARCHBAR_TEXTS: {
		SEARCH_FOR: 'Tapez votre recherche',
		EXPERIENCES_AND_CITIES: 'expériences et villes',
		BURJ_KHALIFA: 'Burj Khalifa',
		DUBAI: 'Dubaï',
		VATICAN_MUSEUMS: 'Musées du Vatican',
		ROME: 'Rome',
		EIFFEl_TOWER: 'Tour Eiffel',
		PARIS: 'Paris',
	},

	TOP_100: 'Top 100',
	ASIA: 'Asie',
	AFRICA: 'Afrique',
	EUROPE: 'Europe',
	NORTH_AMERICA: 'Amérique du Nord',
	SOUTH_AMERICA: 'Amérique du Sud',
	OCEANIA: 'Océanie',
	DISCOVER_ALL_CITIES_WORLDWIDE: 'Découvrez toutes les villes du monde ',

	DISCOVER_TOP_THINGS_WORLDWIDE:
		'Découvrez les meilleures choses à faire à travers le monde',

	BROADWAY_SELECT: {
		HEADERS: {
			DATE_SELECTION_HEADER: 'Quand voulez-vous y aller ?',
			TIME_SELECTION_HEADER: 'Quelle heure préférez-vous ?',
			PAX_SELECTION_HEADER: 'Combien de billets ?',
			SEAT_SELECTION_HEADER: 'Où voulez-vous vous asseoir ?',
			YOUR_PREFERENCES: 'Votre choix',
			DATE_TIME_HEADING: 'Date & heure',
			NO_OF_TICKETS_HEADING: 'Nombre de billets',
		},

		BUTTON_CONFIRM: 'Confirmer',
		BUTTON_PROCEED_TO_PAYMENT: 'Procéder au paiement',
		BUTTON_GET_SEATS: 'Obtenir des sièges',
		BUTTON_CANCEL: 'Annuler',
		BEST_AVAILABLE: 'Meilleure disponibilité',

		SLOT_UNAVAILABLE: 'Non disponible',

		BEST_SEAT_DISCLAIMER:
			'Vous recevrez les meilleurs sièges disponibles pour la section et le prix sélectionnés dans cette étape. Les billets achetés ensemble seront placés ensemble.',

		COUNTDOWN_TIMER_TEXT: 'Nous gardons vos sièges pendant',
		YOUR_SEATS: 'Vos sièges',
		RELEASE_SEATS_CONFIRMATION_HEADING: 'Vous changez de siège ?',

		RELEASE_SEATS_CONFIRMATION_TEXT:
			"En modifiant votre sélection, vous libérez les sièges que vous occupiez déjà. Ces sièges seront proposés à d'autres personnes.",

		RELEASE_SEATS_CONFIRM_CTA_TEXT: 'Libérer les sièges',
		RELEASE_SEATS_DENY_CTA_TEXT: 'Garder les sièges',
		TIMEOUT_HEADING: 'Désolé, votre temps est écoulé !',

		TIMEOUT_TEXT:
			"Nous n'avons pas pu conserver vos places plus longtemps. Choisissez à nouveau un créneau avant que vos sièges préférés ne soient réservés.",

		TIMEOUT_CTA_TEXT: 'Réserver ma place',
		SOLDOUT_HEADING: 'Complet',

		SOLDOUT_TEXT:
			'La section que vous avez choisie est complète, veuillez sélectionner une autre date ou une autre section et continuer. ',
		SOLDOUT_CTA_TEXT: 'Ok',

		LOADER_HEADING:
			'Un petit instant, nous vous trouvons les meilleurs sièges de la salle.',

		LOADER_TEXT: 'Veuillez ne pas fermer ou actualiser cette page.',
	},

	SELECT_GUESTS: 'Sélectionner les participants',
	ROW: 'Rangée',
	SECTION: 'Zone',
	SELECTION_LABEL: 'Les meilleurs sièges réunis dans cette zone',
	SELECTION_LABEL_SINGULAR: 'Le meilleur siège disponible dans cette zone',
	TICKET: 'Billet',
	CLICK_ON_SEATMAP: 'Cliquez ci-dessous pour voir vos sièges',

	EXTERNAL_SEATMAP: {
		RESERVATION_FAILED:
			'Les sièges que vous avez sélectionnés ne sont plus disponibles. Veuillez sélectionner d’autres sièges.',

		FETCH_FAILED:
			"Les sièges n'ont pas pu être sélectionnés. Veuillez sélectionner à nouveau l'heure de spectacle souhaitée.",
		LOADING_TEXT: 'Confirmation de vos sièges en cours',
	},

	SHARED_AIRPORT_TRANSFER: {
		ONE_WAY: 'Aller simple',
		ROUND_TRIP: 'Aller-retour',
		FROM: 'Depuis',
		TO: 'Vers',
		STANDARD_TICKET: 'Billet standard',
		PRIVATE_TRANSFER: 'Navette privée',
		FIRST_CLASS: 'Première classe',
		SECOND_CLASS: 'Deuxième classe',
		BUSINESS_FIRST_CLASS_TICKET: 'Billet 1ère classe affaires',
		DAY_TRANSFER: 'Navette de jour',
		NIGHT_TRANSFER: 'Navette de nuit',
		TRAVEL_ANY_TIME:
			'Voyagez à tout moment pendant les horaires d’ouverture',
		ONE_WAY_TRANSFER: 'Navette aller simple',
		ROUND_TRIP_TRANSFER: 'Navette aller-retour',
		WHERE_FROM: 'Depuis',
		WHERE_TO: 'Vers',
		TICKET_TYPE_UNAVAILABLE: 'Indisponible',
		NO_TRIPS_FOUND: 'Aucun voyage trouvé',
		TRY_RESETTING_FILTERS:
			'Essayez de réinitialiser les filtres afin de voir des résultats',
		RESET_FILTERS: 'Réinitialiser les filtres',

		READ_LESS: 'Lire moins',
		SELECT_YOUR_TICKET: 'Sélectionnez votre billet',
		ONLY_ONE_TICKET_TYPE_AVAILABLE: 'Un seul type de billet est disponible',
		ONLY_ONE_DESTINATION_AVAILABLE: 'Une seule destination est disponible',
		ONLY_ONE_AIRPORT_AVAILABLE: 'Un seul aéroport est disponible',
	},

	PRIVATE_AIRPORT_TRANSFER: {
		SEARCH: 'Rechercher',
		FROM: 'Depuis',
		TO: 'Vers',
		SELECT_PICKUP: 'Sélectionnez le ramassage',
		SELECT_DROPOFF: 'Sélectionner le dépôt',
		ENTER_DESTINATION: 'Saisissez votre destination',
		PICKUP_DATE: 'Date de départ',
		SELECT_DATE: 'Choix de date',
		PICKUP_TIME: 'Heure de départ',
		SELECT_TIME: "Choix d'heure",
		GUESTS: 'Invités',
		GUEST: 'Invité',
		ADD_GUESTS: 'Ajouter invités',
		SHOWING_TRANSFERS_FOR: 'Navettes affichées pour',
		ALL_TRANSFERS_INCLUDE: 'Nos navettes incluent',
		AIRCON_VEHICLES: 'Des véhicules climatisés',
		FREE_HOUR_WAITING: "Un temps d'attente gratuit d'une heure",
		ENG_SPEAKING_DRIVER: 'Des chauffeurs parlant anglais',
		HOW_THIS_WORKS: 'Comment ça marche',
		BOOK_ONLINE: 'Réservez en ligne',

		RECIEVE_CONFIRMATION:
			'Recevez la confirmation et les coordonnées du chauffeur',

		MEET_DRIVER: 'Retrouvez votre chauffeur',
		ENJOY_RIDE: 'Profitez de votre trajet',
		NO_OPTIONS_SEARCH: 'Aucune option ne correspond à votre recherche',
		EDIT_SEARCH_NUDGE:
			"Modifiez l'heure ou le lieu sélectionné pour voir les options disponibles.",
		EDIT_SELECTION: 'Modifier la sélection',
		ONWARD_JOURNEY: 'Onward journey',
	},

	CREDITS_PAGE_LOGIN_SECTION: {
		ACCESS_CREDITS: 'Accédez à vos crédits avec le portefeuille Headout',
		CREDITS_SECURE_WITH_EMAIL:
			'Vos crédits sont en sécurité dans votre portefeuille Headout. Pour vérifier votre solde, connectez-vous avec : ',
		CREDITS_SECURE:
			'Vos crédits sont gardés en sécurité dans votre portefeuille Headout. Connectez-vous pour consulter le solde de votre portefeuille.',
	},

	PAYABLE_PER_PERSON: 'Prix par personne',

	// City SiteMap
	UPCOMING_DESTINATIONS: 'Prochaines destinations',
	NEXT_ON_THE_MAP: 'À suivre sur la carte',

	// SELECT_PAGE_EXPERIMENT
	NEW_SELECT_PAGE: {
		SELECT_OPTIONS: 'Vos options',
		READ_MORE: "Plus d'informations",
		READ_LESS: "Moins d'informations",
		STAY_INFORMED: 'Bon à savoir',
		SINGLE_TIME: 'Créneau horaire disponible',
		VISIT_ANYTIME: 'Entrée possible à tout moment',
		HIDE_INCLUSIONS: 'Masquer les inclusions ',
		VIEW_INCLUSIONS: 'Voir les inclusions',
		SELECT_PAX: 'Sélectionner les participants',
		GUEST: 'participant·e',
		GUESTS: 'participant·es',
	},

	MWEB_CHECKOUT_PAGE: {
		REVIEW_AND_PAY: 'Vérifier et payer',
		AMOUNT_SAVED: 'Super, vous avez économisé {0} !',
		ORDER_DETAILS: 'Détails de la réservation',

		BILLABLE_CURRENCY_WARNING:
			'Vous payez en {0} et le total est de {1}. Le montant total que vous payez peut varier légèrement en fonction des taux de change de votre banque.',

		VIEW_MORE: 'Afficher plus',
		VIEW_LESS: 'Afficher moins',
		EMAIL_DESTINATION: 'Vos billets seront envoyés à {0}',
		UNAVAILABLE_OPTION: 'Aucune option disponible',
		COUPON_APPLIED_SUCCESS: '{0} appliqué correctement.',
		YAY: 'Génial !',
		WITH: 'avec',
		PAY_WITH_CARD_TYPE: 'Payer avec une carte de crédit ou de débit',
		ENTER_PROMO_CODE: 'Saisir le code promo',
		PROMO_CODE: 'Code promo',
		OTHER_PAYMENT_OPTIONS: 'Autres modes de paiement',
	},

	RECOMMENDED_DURATION: 'Temps recommandé',
	ADDRESS: 'Adresse',
	ALSO_KNOWN_AS: 'Aussi connu comme',
	YEAR_OPENED: 'Inauguration',
	FOUNDED_BY: 'Fondé par',
	VISITORS_PER_YEAR: 'Visiteurs par an',
	EXPECTED_WAIT_TIME_STANDARD: "Temps d'attente estimé - Normal",
	UNESCO_STATUS: "Classement à l'Unesco",
	ARCHITECTURE_STYLE: 'Style architectural',
	PEAK_OFF_PEAK_WAIT_TIME: '{0} (heures de pointe), {1} (heures creuses)',
	GREAT_FOR: 'Idéal pour',
	ABOUT_POI_NAME: 'Informations sur : {0}',
	WHY_VISIT_POI_NAME: '{0} : Pourquoi faut-il visiter ?',
	HIGHLIGHTS: 'Points forts',
	PRO_TIPS_TO_PICK: 'Conseils pour vous aider à choisir',
	PLAN_YOUR_VISIT: 'Planifier votre visite',
	GETTING_THERE: "Comment s'y rendre",

	ENTRANCES: 'Entrées',
	TIMINGS: 'Horaires',
	AMENITIES: 'Équipements',
	ACCESSIBILITY: 'Accessibilité',
	RESCTRICTED_ITEMS: 'Restrictions',
	DRESS_CODE: 'Code vestimentaire',
	NEAREST_BUS_STOP: 'Arrêt de bus le plus proche',
	NEAREST_METRO_STATION: 'Station de métro la plus proche',
	NEAREST_TRAIN_STATION: 'Gare ferroviaire la plus proche',
	NEAREST_PARKING: 'Parking le plus proche',

	NOT_ALLOWED: 'Interdit',
	DID_YOU_KNOW: 'Le saviez-vous ?',
	GUEST_GUIDELINES: 'Directives pour les visiteurs',
	NEAREST_TRAM_STATION: 'Arrêt de tram plus proche',

	HOHO: {
		STOPS_AND_ATTRACTIONS: 'Arrêts et attractions à proximité',
		HOP_ON_OFF_AT: "Montez et descendez à l'un de ces {0} arrêts.",
		TIMINGS_FREQUENCY: 'Horaires et fréquence',
		TOUR_DURATION: 'Durée du tour',
		EVERY_X_MINS: 'Every {0}',
		VIEW_LOCATION: 'Voir le lieu',
		TOP_ATTRACTIONS: 'Principales attractions',
		ROUTES_SCHEDULES: 'Itinéraires et horaires',
		NEED_TO_KNOW: 'À savoir',
		GALLERY: 'Galerie',
		SELECT_PREFFERED_TOUR: 'Sélectionnez votre tour préféré',
		SELECT_A_TOUR: 'Sélectionner un tour',
		SELECT_TOUR_TO_CONTINUE: 'Sélectionnez un tour pour continuer',
		HOP_ON_OFF_ANYTIME: 'Montez et descendez à tout moment entre',
		SELECT_PREFFERED_TIME: 'Choisissez votre créneau horaire',
		SHOW_ALL_PHOTOS: 'Afficher toutes les photos',
		NEXT_ON: 'Prochainement',
		SELECT_TIMESLOT: 'Sélectionner un créneau horaire',
		SELECT_TIMESLOT_TO_CONTINUE:
			'Sélectionnez un créneau horaire pour continuer',

		OFF_PERCENT: '{0} % de réduction',

		CONTENT_TABS: {
			Selections: 'Sélections',
			Inclusions: 'Inclusions',
			Routes: 'Itinéraires',
			Details: 'Détails',
			Reviews: 'Avis',
			Guest_Stories: 'Histoires vécues',
		},

		ALL_PHOTOS: 'All photos',
		TIMMINGS: 'Timings',
		BOARDING_POINTS: '{0} boarding points',
	},

	BROADWAY_FEE: 'Le prix comprend des frais de service de {0}.',

	FEE_TYPES: {
		AUDIO_GUIDE_FEE: "Frais d'audioguide",
		CANCELLATION_INSURANCE_FEE: "Frais d'assurance annulation",
		CONVENIENCE_FEE: 'Frais de commodité',
		HELIPORT_FEE: "Frais d'héliport",
		PRIORITY_BOARDING: 'Embarquement prioritaire',
		SERVICE_CHARGE: 'Frais de service',
		SERVICE_TAX: 'Taxe sur les services',
		VAT: 'TVA',
		VENDOR_SERVICE_FEE: 'Frais de service du vendeur',
		INTREPID_MEUSEUM: 'Intrepid Museum',
		SEAT_RESERVATION_FEE: 'Frais de réservation de siège',
		GUIDEBOOK: 'Guide numérique',
		TAX: 'Taxe',
		FEE: 'Frais de dossier',
	},

	COMMON_PAX_AVAILABILITY:
		'Désolé, vous ne pouvez réserver que {0} billets pour cette expérience.',

	PAX_AVAILABILITY:
		'Désolé, vous ne pouvez réserver que {0} billets {1} pour cette expérience.',

	RECOMMENDATIONS_PAGE: {
		DISCOUNT_REMOVAL_WARNING:
			"Sûr·e ? Vous allez passer à côté d'une remise de {0} %.",

		DISCOUNT_UNLOCKED_SUCCESSFULLY:
			'Hourra ! Vous avez encore économisé {0} % !',

		POWERED_BY: 'opéré par',
		ADD_MORE_EXPERIENCES: "Ajouter d'autres expériences.",
		SELECT_PREFERENCE: 'Sélectionner votre préférence',
		EXPERIENCE_ADDED: 'Expérience ajoutée.',
		ADD: 'Ajouter',
		ADD_GUESTS: 'Ajouter des participant·e·s',
		COULD_NOT_ADD_EXP: 'Oups, veuillez réessayer.',
		REMOVE_EXPERIENCE: "Supprimer l'expérience.",
		EXPERIENCE_REMOVED: 'Expérience supprimée.',
		REVIEW_PAY: 'Il vous suffit de tout vérifier et payer.',
		YOU_ARE_SAVING_X: 'Vous avez économisé {0} grâce à Headout.',
		ALL_DONE: 'Et voilà ! Rendez-vous à {0}.',
		VIEW_DETAILS: 'Voir les détails',
		HIDE_DETAILS: 'Masquer les détails',
		SELECT: 'Sélectionner',
		REMOVE_ADD_ON: 'Supprimer le complément ?',

		NO_LONGER_A_PART:
			'Le complément ne fera plus partie de votre commande.',

		ELEVATE_YOUR_EXP_WITH: 'Améliorez votre expérience avec',
		ADD_ONS: 'des compléments',
		ADD_ONS_HEADING: 'Des compléments',
		ORDER_SUMMARY: 'RÉCAPITULATIF',

		ADD_NOW_SAVE_BIG:
			'Vous verrez et vivrez plus de choses à {0}. Réservez et économisez.',

		LIMITED_OFFER: "Offre limitée valable aujourd'hui",
		OFFER_DISCOUNT: 'Réduction',
		ADD_ON_PRODUCT_REMOVED: 'Add-on has been removed',
	},

	TOTAL_PAX_BROADWAY: {
		SINGULAR: 'Total pour {0} billet',
		PLURAL: 'Total pour {0} billets',
	},

	CHALLENGE_MODAL_HEADER: 'Vérification de paiement',

	DISCOUNT: {
		CREDITS: 'Crédits Headout',
		PROMO: 'Code promo',
	},

	GOOGLE_AUTH_ERRORS: {
		SIGNIN_CANCELLED:
			'Connexion annulée. La fenêtre de connexion a été fermée. Veuillez réessayer.',
		ACCOUNT_DISABLED: `Votre compte Google est désactivé ou restreint. Vérifiez l'état de votre compte ou essayez de vous connecter avec un autre compte.`,
		PERMISSION_DENIED:
			'Les autorisations demandées vous ont été refusées. Veuillez accorder les autorisations au moment de la connexion pour continuer.',
	},

	USER_FIELDS: {
		SUB_HEADING_PRIMARY:
			"Vous réservez pour quelqu'un ? Entrez ses coordonnées.",
		SUB_HEADING_REMAINING:
			'Ajoutez le nom de chaque personne pour un accès facile.',
	},
	DELETE_ACCOUNT: 'Supprimer le compte',
	REQUEST_SUCCESSFUL: 'Demande acceptée',
	PROCESSING_DELETION: 'Traitement de votre demande en cours',
	PLEASE_PAGE_DO_CLOSE: 'Veuillez ne pas fermer ou rafraîchir cette page.',
	THANK_HEADING_YOU_FOR: 'Merci de partir avec nous !',
	ACCOUNT_BE_DAYS_DELETED:
		'Votre compte sera supprimé dans les 30 jours. Si vous vous reconnectez avec la même adresse e-mail, un nouveau compte sera créé pour vous.',
	OKAY: "D'accord",
	GOT_IT: 'Compris',
	REQUEST_FAILED: 'Échec de la demande',
	WERE_DELETION_INITIATE_REQUEST:
		"Nous n'avons pas pu traiter votre demande de suppression en raison d'une erreur. Veuillez nous écrire à l'adresse privacy@headout.com pour procéder à la suppression manuellement.",
	ACCOUNT_DELETE_TEXT_1: `Ensupprimant votre compte, vous perdrez l'historique de vos réservations, les informations sauvegardées, les crédits Headout et tout autre avantage. Une fois supprimés, ces éléments ne peuvent être récupérés, mais vous pouvez toujours créer un nouveau compte.`,
	ACCOUNT_DELETE_TEXT_2: `Les réservations ou remboursements en cours ne seront plus accessibles, et Headout peut retarder la suppression en cas de problèmes non résolus concernant les réservations ou les annulations. Les communications relatives aux réservations actives et aux questions en suspens se poursuivront jusqu'à ce qu'elles soient résolues. Pour toute question, écrivez-nous à support@headout.com.`,
	ACCOUNT_DELETE_TEXT_3: `Headout peut conserver certaines données pour des raisons de sécurité, de prévention de la fraude, de respect de la loi ou pour d'autres raisons légitimes exigées par la loi.`,
	RE_SEE_GO_WE: `Êtes-vous sûr·e de vouloir nous quitter ?`,
	SAD_TO_SEE: 'Ça nous fait de la peine de vous voir partir !',
	DELETE: 'Supprimer',
	CANCEL: 'Annuler',
	SETTINGS: 'Paramètres',
	DAY_TRIPS: {
		JUMP_LINK_ITEMS: {
			TESTIMONIALS: {
				TITLE: '+ de {0} millions de voyageurs nous aiment',
				SUBTITLE_WITHOUT_REVIEWS:
					'Nous offrons la meilleure expérience qui soit',
			},
		},
		NEAR_BY_DESTINATIONS_TITLE:
			"Découvrir d'autres destinations depuis {0}",
		FROM_DESTINATION: 'Excursions depuis {0}',
	},

	MANAGE_BOOKING_TITLE: 'Headout : mes réservations',

	CROSS_SELL_DISCOUNT: {
		PREFIX: '{0} économisés',
		SUFFIX: '{0} % de remise appliqués',
	},

	USER_CURRENCY_PAYABLE: 'Vous paierez {0}',
	BEST_SEATS: 'Les meilleurs sièges voisins de cette section',

	// POI Additional Info Banner
	CLOSED_ON: 'Fermé le',
	FREE_ENTRY_ON: 'Entrée gratuite le',
	AND: 'et',
	TIMEZONE_INFO:
		"Les horaires sont indiqués à l'heure locale du lieu du lieu.",

	FEEDBACK: {
		OR: 'OR',
		PLEASE_ENTER_NAME: 'Please enter your full name',
		FILE_SIZE_UPLOAD: 'You can only upload a maximum of 3 images/videos.',
		MIN_CHARS: '30 caractères min',
		DRAG_AND_DROP_MESSAGE:
			'Déposez votre fichier ou cliquez ici pour le télécharger.',
		THANKS_FEEDBACK:
			'Merci pour votre retour. Cela nous aide à améliorer notre expérience.',
		YOUR_FEEDBACK: 'Votre avis compte pour nous !',
		EMAIL_BOOKING_ERROR:
			'Veuillez saisir votre adresse électronique ou votre numéro de réservation.',
		SUBMIT: 'Envoyer',
		ENTER_NAME: 'Saisissez votre nom complet',
		ENTER_BOOKING_ID: 'Saisissez votre numéro de réservation.',
		PLEASE_ENTER_FEEDBACK:
			'Veuillez rédiger votre commentaire en 30 caractères au minimum.',
		EMAIL_ID: 'Adresse e-mail',
		BOOKING_ID: 'Numéro de réservation de Headout',
		PHOTOS_SUBTITLES:
			'Partagez des photos pour mieux illustrer votre avis et aider les prochains visiteurs à se décider.',
		FEEDBACK_TITLE: 'Racontez-nous votre expérience',
		FEEDBACK_PLACEHOLDER:
			'Dites-nous ce que vous avez aimé ou ce qui pourrait être amélioré pour cette expérience (min 30 caractères).',
		PHOTOS: 'Ajoutez des photos',
		MAX_SIZE: 'max size 10MB',
		ENTER_EMAIL: `Saisissez l'adresse e-mail utilisée pour la réservation.`,
	},
	SCARCITY_BOOSTERS: {
		LIKELY_TO_SELL_OUT: {
			DATE_LEVEL: 'Bientôt épuisé, dépêchez-vous de réserver !',
			SELLING_OUT_FAST: 'Bientôt épuisé',
			THESE_TICKETS_ARE_SELLING_OUT_FAST:
				'Ces billets se vendent rapidement !',
			CONFIRM_YOUR_TICKETS: `Confirmez vos billets avant qu'ils ne soient épuisés.`,
		},
		TICKETS_LEFT: {
			X_TICKETS_LEFT_GET_YOURS:
				'Plus que {0} billets, réservez sans attendre !',
			X_TICKETS_LEFT: '{0} billets restants',
			X_TICKETS_LEFT_SINGULAR: '{0} billet restant',
		},
		FREE_GUIDED_TOUR: {
			EXCLUSIVE: 'Exclusive',
			TIP_GUIDE_LATER:
				'Only pay for tickets now and tip the guide if you like the tour.',
		},
	},

	FLEXIBLE_CANCELLATION: {
		TITLE: 'Annulation flexible',
		DESCRIPTOR_SUBTEXT:
			"Vous serez remboursé·e intégralement, moyennant une petite somme, si vous annulez votre expérience {0} heures à l'avance.",
		KNOW_MORE: 'En savoir plus',
		FULL_REFUND: 'Remboursement intégral',
		INSTANT: 'Immédiat',
		NO_QUESTIONS: 'Sans poser de question',
		TNC: "Conditions d'utilisation",
		ELIGIBILITY:
			"Éligibilité : Le programme d'annulation flexible doit être sélectionné et acheté au moment de la réservation.",
		CANCELLATION_DEADLINE:
			"Délai d'annulation : Les réservations peuvent être annulées jusqu'à 24 heures avant le début de l'expérience.",
		REFUND_AMOUNT:
			"Montant du remboursement : Vous recevrez un remboursement du montant initial de la réservation (moins les frais de protection en cas d'annulation).",
		NON_TRANSFERABLE:
			'Ne peut être transféré : Valable pour cette réservation uniquement.',
		GUIDELINES:
			"Instructions : Le programme est annulé si la personne utilise une partie du billet avant l'annulation. Dans ce cas, les politiques d'annulation standard s'appliquent et aucun remboursement supplémentaire ne sera accordé.",
		FLEXI_CANCEL_AT: 'Annulation flexible à {0} seulement',
		FLEXI_CANCEL_AT_DISABLED: 'Annulation flexible non disponible',
		INSTANT_REFUND:
			"Remboursement immédiat et intégral en cas d'annulation {0} heures à l'avance. ",
		INSTANT_REFUND_DISABLED:
			"Cette option n'est pas applicable si le montant à payer dépasse {0}. ",
		FLEXIBLE_CANCELLATION_FEE: "Frais d'annulation flexible",
		TICKETS_CONFIRMED:
			"Vos billets sont confirmés ! Pour garantir une réservation en toute sécurité, les billets seront visibles 24 heures avant l'heure de début de l'expérience.",
		PROTECTED_UNTIL: "Protégé jusqu'au {0}",
		UNSURE_TRAVEL_PLANS: 'Pas sûr·e de vos projets de voyage ?',
		REFUND_GUARANTEED: 'Remboursement garanti à 100 %',
		NO_REFUND: 'Pas de remboursement',
		SAFE_CHOICE: 'Choix sûr',
		CANCELLABLE_UNTIL: `Annulation possible jusqu'au {0}`,
		LOCAL_TIME: 'heure locale.',
		NO_QUESTIONS_ASKED: `Pas de questions, annulez pour n'importe quelle raison.`,
		IF_YOU_ARE_SURE: `Si vous êtes sûr·e, alors nous sommes sûrs. Sachez simplement qu'aucun remboursement n'est possible.`,
		ONLY_PERCENTAGE_OF_TOTAL: 'Seulement {0} % du prix total',
		CHOSEN_BY_TRAVELERS:
			'Choisi par des centaines de voyageurs la semaine dernière',
		HEADOUT_PROTECTS: 'headout PROTEGE',
		TICKETS_CONFIRMED_WITH_BNPL:
			'Vos billets sont confirmés ! Ils seront visibles une fois le paiement effectué.',
	},
	CHOOSE_OPTION: 'Choisir une option',
	TRUSTPILOT_WIDGET_CAPTION_DESKTOP:
		'Des avis sincères et fiables pour les explorateurs du monde entier.',
	TRUSTPILOT_WIDGET_CAPTION_MOBILE: `Des avis sincères d'explorateurs du monde entier.`,
	TRUST_TOOLTIP_HEADER: 'Comment recueillons-nous les avis ?',
	TRUST_TOOLTIP_CONTENT:
		'Ces notes comprennent des avis vérifiés provenant à la fois des clients de Headout et de nos partenaires de confiance qui organisent cette expérience au niveau local. Tous les avis proviennent de personnes qui ont vécu cette expérience.',
	COMBO_DISCOUNT_BANNER:
		'Offre combo de {0} % activée après votre sélection.',
	PARTNER_INFO: {
		SUPPLIED_BY: 'Géré par',
		REGISTERED_ADDRESS: 'Adresse enregistrée',
		COMPANY_NUMBER: 'Numéro SIREN',
		VAT_NUMBER: 'Numéro de TVA',
		EIN_NUMBER: 'Numéro EIN',
		EMAIL_ADDRESS: 'Adresse électronique',
		PHONE_NUMBER: 'Numéro de téléphone',
		X_MORE: '{0} autres',
		DELI: 'et',
	},

	SCROLL_TO_DETAILS: "Voir pour plus d'infos",
	SELECT_OPTIONS: 'Choisir une option',
	OPTIONS: 'Options',
	MEETING_POINT: 'Point de rencontre',
	RESERVE_NOW_PAY_LATER: {
		BNPL_CHARGE_SCHEDULED:
			"Nous avons essayé de débiter votre carte le {0} à {1}, mais le paiement n'a pas abouti. Nous allons reprogrammer votre expérience, mais assurez-vous d'effectuer le paiement manuellement avant le {2} afin d'éviter l'annulation de la réservation.",
		BOOK_NOW_PAY_LATER: 'Réserver maintenant, payer plus tard',
		CANCEL_BEFORE:
			"Réservez votre place, ne payez rien aujourd'hui et annulez jusqu'à {0} heures à l'avance.",
		KNOW_MORE: 'En savoir plus',
		KNOW_MORE_DETAILS:
			"Réservez votre expérience à {0} aujourd'hui. Annulez gratuitement jusqu'à {1} heures avant le début de l'expérience.",
		OPTION_AT_CHECKOUT:
			'Vous pouvez sélectionner cette option au moment du paiement.',
		BOOK_NOW_PAY_LATER_AT_CHECKOUT:
			'Réservez maintenant, payez plus tard, disponible au paiement.',
		WHEN_TO_PAY: 'Choisir la date de paiement',
		PAY_NOW: 'Payer maintenant',
		RESERVE_NOW_DESC:
			"Nous débiterons votre carte de {0} le {1} à {2}. Vous pouvez résilier gratuitement jusqu'au {3} à {4} heure locale.",
		PAYABLE_TODAY: "Monant à payer aujourd'hui",
		PAYMENT_HEADING: 'Confirmez avec une carte de crédit ou de débit',
		PAYMENT_TRUST: "Votre carte ne sera pas débitée aujourd'hui.",
		SOUNDS_GOOD: "D'accord",
		BOOK_NOW_AT: 'Confirmer pour {0}',
		BILLABLE_CURRENCY_WARNING:
			'Vous paierez en {0} et votre total sera de {1}. Le montant peut varier selon les taux de change de votre banque.',
		BOOK_NOW_PAY_LATER_DESCRIPTOR_SUBTEXT:
			'Réservez maintenant sans rien payer. Annulez gratuitement si vos plans changent.',
		BNPL_TERMS_CONTENT: {
			TITLE: 'Book Now, Pay Later Terms and Conditions',
			TERMS_OF_USE: 'Terms of Use',
			INTRO: "These Book Now, Pay Later Terms and Conditions ('Terms') govern all Bookings made by the User while using the Book Now Pay Later ('BNPL') feature available on the Platform. These Terms shall be read along with the {0}, and all capitalized terms used, but not defined herein, shall have the respective meanings ascribed to them in the {1}. In case of any overlap or non-alignment in terms of interpretation, the final decision shall always be taken by Headout, and You shall not interpret the terms as per your own convenience.",
			SECTIONS: [
				{
					TITLE: '1. What is BNPL?',
					CONTENT:
						'Book Now, Pay Later ("BNPL") is a deferred payment facility provided by Headout that enables eligible users to book experiences without making an upfront payment at the time of booking. Upon selection of BNPL during the checkout process, the user\'s booking shall be confirmed and recorded as a valid reservation, subject to the terms set forth herein. Under the BNPL facility:',
					SUB_POINTS: [
						'No upfront payment is required at the time of booking.',
						'The user shall provide valid card details at the time of booking, and Headout shall initiate an automatic charge ("auto-payment") to the provided payment instrument on a date and time specified at the time of booking, typically occurring before the expiration of the applicable cancellation window.',
						'The user may cancel the booking at any time before the scheduled auto-payment without incurring any payment obligation.',
					],
				},
				{
					TITLE: '2. What are the terms of eligibility?',
					SUB_POINTS: [
						'BNPL is available only for bookings made at least four (4) or more days in advance of the experience date.',
						'Only selected, cancellable experiences are eligible.',
						'Headout reserves the right to determine eligibility.',
					],
				},
				{
					TITLE: '3. What is the Booking and Payment Process?',
					SUB_POINTS: [
						'When You choose BNPL, your booking is confirmed and a reservation is created immediately.',
						'You will be required to enter valid card details at the time of booking. No payment will be deducted at this stage.',
						'Payment will be charged on your card 12-24 hours before the cancellation window closes. The exact time will be shown at checkout and in your confirmation email. If booking is cancelled before the card is charged, You will not be liable to make any payment for such booking(s).',
						'If the payment is successful, your tickets will be unlocked and made accessible via your registered account/email.',
						'If the payment fails, your booking will be automatically cancelled, and you will be notified via email.',
						'You may cancel your BNPL booking at any time before the cancellation window closes, as per the cancellation policy of the experience.',
						'If cancellation occurs after the payment is processed, the applicable refund will be governed by our regular cancellation policy.',
					],
				},
				{
					TITLE: '4. What are the exclusions?',
					CONTENT: 'BNPL does not apply to:',
					SUB_POINTS: [
						'Non-cancellable experiences',
						'Experiences scheduled to take place within four (4) days from the booking date.',
					],
				},
				{
					TITLE: '5. Other Terms:',
					SUB_POINTS: [
						'Card details are tokenized and stored securely via our Payment Service Provider (PSP) in compliance with applicable laws and regulations.',
						'You authorize us to initiate a one-time charge on the scheduled auto-payment date.',
						'You will receive confirmation, reminders, and updates related to your BNPL booking via email and/or push notifications.',
						'Reminder emails will be sent 24 hours before the scheduled auto-payment',
						'We reserve the right to restrict or suspend BNPL access for users found abusing the system.',
					],
				},
				{
					TITLE: '6. Limitations of Liability',
					CONTENT:
						'Headout acts solely as an intermediary platform and is not the provider of the experiences. Our liability is limited to refunding the Covered Amount. We disclaim responsibility for all indirect losses.',
				},
				{
					TITLE: '7. Modifications',
					CONTENT:
						'Headout may modify or discontinue the BNPL and these Terms at any time. The latest version will always be available on our website. Continued use after updates indicates your acceptance.',
				},
				{
					TITLE: '8. Contact Us',
					CONTENT:
						'For support related to BNPL, reach out to us at support@headout.com',
				},
			],
		},
	},
	TOFU: {
		BOOKINGS_LAST_MONTH: '{0}+ réservations en un mois',
		SEE_MORE: 'Voir {0} autres',
	},
	TOFU_VERTICAL_COLLECTION_LAYOUT: {
		EXPERIENCES_CARD_TITLE: 'Découvrez les meilleures expériences',
	},
	COMPANY_DETAILS_CONTENT: {
		title: "Coordonnées de l'entreprise",
		LEGAL_INFO: {
			title: 'Informations juridiques',
			ENTITY_NAME: "Nom de l'entité juridique",
			ADDRESS: 'Adresse postale',
			AUTH_REP: 'Représentant légaux',
			REG_NO: "Numéro d'immatriculation de l'entreprise",
			TIN: "Numéro d'identification fiscale (NIF)",
		},
		LEGAL_NOTICE: {
			title: 'Mentions légales',
			content:
				'Toute correspondance juridique doit être adressée à notre service juridique par e-mail ou postal :',
			EMAIL_ADD: 'Adresse électronique',
			POSTAL_ADD: 'Adresse postale',
		},
		ODR: {
			title: 'Règlement en ligne des litiges (RLL)',
			content:
				"Headout n'a ni la volonté ni l'obligation de participer à une procédure de résolution des litiges devant une commission d'arbitrage des consommateurs. Cependant, conformément à la réglementation européenne, vous pouvez accéder à la plateforme de règlement en ligne des litiges (RLL) de la Commission européenne via :",
		},
	},
	PRIOR_TERMS_OF_USE_CONTENT: {
		linkText: 'Current Terms of Use',
		title: 'Headout: Prior Terms of Use',
		introduction:
			'These Terms of Use will be effective from the Last Updated date mentioned above ("Terms of Use").',
		lastUpdated: '2nd April 2025',
		sections: [
			{
				title: 'Definitions',
				items: [
					'Additional Information: Headout may seek certain information about the User and all other persons who are meant to be part of the Booking, to assess eligibility to complete the Booking and/or obtain the relevant Services.',
					'Book/ Booking: this means booking a Service by the User on the Headout Platform/ Website.',
					'Booking Confirmation: this includes a booking confirmation voucher/ticket along with a confirmation email issued by Headout once the User completes payment against a Booking.',
					'Experiences/ Services: it includes sightseeing tours, leisure activities, attraction tickets and other tourism and entertainment services.',
					'Headout/ We: Headout Inc. is a Delaware corporation, having its address at 82 Nassau St #60351 New York, NY 10038 and includes its affiliates, group/ related companies, its successors and assigns.',
					"Headout Account: the account created by any User while registering on Headout's Platform/ Website.",
					'Headout Account Credentials: means the login ID and the password set by any User while creating a Headout Account.',
					'Headout Credits: are booking credits valid for future bookings made on the Platform. These can be acquired by User(s) as a refund against a cancelled booking or service, through targeted marketing campaigns or other mechanisms as Headout may determine at its discretion. Headout Credits are only available to Users who have a valid Headout Account.',
					'Interactive Forums: means discussion forums, bulletin boards, review services or other forums in which You and other users of the Website may post User Content.',
					'Listing: each Experience or Service listed on the Platform.',
					'Platform/ Website: The Internet booking platform of Headout accessible via www.headout.com. It also includes related websites, affiliate and partner websites, mobile applications, tools, platforms, linked social media accounts or other facilities.',
					'Privacy Policy: a legal document that governs the privacy terms of Headout.',
					'Refund Amount: means the amount processed/ refunded by a Supplier on cancellation of Booking.',
					"Sales Channel: it includes Headout's websites, mobile applications, salespersons, call centres, branch offices, agents etc.",
					'Suppliers: it includes the end service provider i.e. tour operators, activity organizers, attractions, travel agents and ticket suppliers.',
					'Supplier Terms: the terms and conditions specified by the Supplier that will govern the provision of the Services provided by the Supplier and availing of the Services.',
					'Terms of Use: a legal document that governs the usage of any Sales Channel by the User.',
					'Third Party Websites: means websites operated by parties other than Headout.',
					"User/ You/ Your: any person who visits/ shows interest/avails any Service available on Headout's Platform or through any of its Sales Channel.",
					"User Content: means any content posted by a User on the Platform in several different ways, including but not limited to writing reviews, making posts, uploading and posting photos or videos, making comments or suggestions, submitting ideas, rating other users' contributions and making other similar contributions or submissions to the Website and/or otherwise to Headout. The User Content is visible to all Users of the Platform.",
					'Website Content: means the content and information available on the Website including, but not limited to, messages, data, information, text, music, sound, photos, graphics, video, maps, icons, software, code or other material.',
				],
			},
			{
				title: 'Introduction',
				items: [
					'These Terms of Use together with the Privacy Policy, constitute a binding contract between the User and Headout. These Terms of Use govern inter alia usage of any Sales Channel by the User including but not limited to Platform/ Website. Headout operates the Platform/ Website that allows inter alia (a) Suppliers to offer Experiences/ Services listed on the Platform to the User(s); and (b) the conclusion of contracts directly between User(s) and the Suppliers of such Services.',
					'Headout is not a travel or tour agency and does not provide such Experiences or Services on its own. When a User books an Experience or Service on the Platform, it purchases the same directly from the Supplier. Headout through its Platform only facilitates the purchase of tickets to the Experiences. Headout also does not act as an agent to the User, in any capacity, except to the extent of facilitating payments by User to the Suppliers.',
				],
			},
			{
				title: 'Access and Use of the Platform',
				items: [
					'By accessing, registering and/or by making a Booking on the Platform, User agrees to each of the terms mentioned in the Terms of Use, without any modification. The User represents that he/she has read and understood the Terms of Use. In all Bookings, the person making the Booking shall be deemed to have accepted these Terms of Use on behalf of all persons named in the Booking.',
					"Headout may revise these Terms of Use from time to time. The revised version will be effective from the date it gets posted unless otherwise specified. If changes/revisions to these Terms of Use reduce Your rights or increase Your responsibilities, Headout will post a notice of the same on the Headout website or intimate its Users via email. By continuing to use the Platform after Headout carries out changes to these Terms of Use, You agree to abide by and be bound by those changes. If You are not agreeable to any of the terms mentioned in this document, You must not use or access Headout's Platform.",
					'As a condition to the use of the Platform, You represent and warrant that: (i) all information supplied by You in the course of the use of the Platform and/or a completing Booking is true, accurate, current and complete, and (ii) You are 18 years or older.',
					'If You as a minor wants to make any Booking on the Platform, You are bound to ensure that such Booking shall only be made by a person that has attained the age of majority (parents, siblings or legal guardian).',
					'Your use of the Website and carrying out Bookings is permitted only for personal, non-commercial use and/or to make legitimate requests to make a Booking of the Experiences offered on the Website. You agree not to use the Website to make any speculative, false or fraudulent requests for Bookings. In case, if Headout becomes aware of any such instance, Headout will have the right to cancel such bookings and the User will have no right to claim any damages from Headout.',
					'You further represent and warrant that (a) Your Headout Account is not currently suspended and you have not previously been restricted by Headout from using the Website; (b) You are not acting on behalf of a competitor of Headout; (c) You will not create more than one Headout Account; and (d) You have full power and authority to enter into this legally binding agreement with Headout and in doing so will not violate any other agreement to which You are a party.',
					'We retain the right at our sole discretion to deny access to the Website to anyone at any time and for any reason, including, but not limited to, for violation of these Terms of Use.',
					'By accessing and using the Website, You agree and acknowledge that Headout does not endorse any of the Listings or content on the Website and Headout cannot vouch for its accuracy. You also agree that Headout merely provides a marketplace platform and is not an actual supplier of any Experience. You, therefore, access and use the Website at Your own risk.',
					'You may need to create a Headout Account and provide information about Yourself to use some of the features on the Website, including when You make a Booking. You are responsible for maintaining the confidentiality of Your Headout Account Credentials. You are also solely responsible for all activities (including Bookings) that occur in connection with Your Headout Account. You agree to notify us immediately of any unauthorized use of Your Headout Account by sending an email to support@headout.com. You also agree that in case of any unauthorized use of Your Headout Account, You will not raise any claim against Headout. As a User of the Website, you understand and agree that neither Headout nor its affiliates will have any liability to you or others for any unauthorized bookings made using your Headout account and/or Headout account credentials. In case you notice any unauthorized use of your Headout Account, you will immediately (1) change the Headout Account Credentials and (2) inform Headout about such unauthorized use.',
					'We may terminate or suspend access to Your Headout Account or Your ability to use the Website, in whole or in part, at our sole discretion, for any or no reason, and without notice or liability of any kind. For example, We may terminate or suspend Your Headout Account or ability to use the Website if You misuse the Website. Any such termination or suspension could prevent You from accessing Your Headout Account, the Website, User Content, Website Content, and/or any other related information including but not limited to your active Bookings.',
					'You may suspend Your Headout Account at any time by contacting us to request that We disable Your Headout Account, and by discontinuing Your use of any and all parts of the Website. If You suspend Your Headout Account, We may continue to display Your previously published User Content and are under no obligation to remove any of such User Content.',
				],
			},
			{
				title: 'Searching and Booking on Headout',
				items: [
					'You can search for Experiences by using the various options made available on the Website or by using criteria like the type of Experience, travel destination etc. Search results are based on their relevance to Your search and other criteria.',
					'When You Book a Listing, You are agreeing to pay the price mentioned in the Listing, applicable taxes and other applicable fees like the Headout service fee and any other fees/charges identified during check-out. The price of each Listing will be quoted on a per-person basis unless otherwise specified. The prices are based on the tariff specified by the Supplier who has made the concerned Listing available on the Platform. Headout does not determine the pricing of the Listings. The prices will be listed in the currency chosen by You while using the Website. Any currency conversions required to effect payment for the Booking will be done at the rate determined by Headout. The prices quoted against a Listing are subject to change without notice until a Booking has been made.',
					'Services included in a Booking are determined by the Supplier. Prices quoted in a Listing only include the services as specifically shown on the listing page.',
					'While these Terms of Use govern Your use of the Website, including Your request for a Booking, the provision of the Services by the Supplier and Your availing of the Services will be governed by the Supplier Terms. These Suppliers Terms may be specified in the Listing, communicated to You following the completion of the Booking, or be available on the website of the Supplier or the concerned Experience. You agree to read and understand and be bound by the Supplier Terms before availing of the Services under a Booking. Notwithstanding the foregoing, to the extent, the Supplier Terms conflict with these Terms of Use in respect of Your legal relationship with Headout, these Terms of Use shall prevail. Your interactions with Suppliers are at Your own risk.',
					"You further agree and acknowledge that Headout shall not be liable to You or any other person for any losses, expenses, damages (including property damage) or injuries caused to You on account of (i) the Supplier Terms not being communicated to You; (ii) Your failure to read and understand the Supplier Terms; (iii) the Supplier's breach of the Supplier Terms; (iv) any error, defect or inaccuracy in the Supplier Terms; or (v) any other acts, omissions, errors, representations, warranties, breaches or negligence of a Supplier.",
					"The Booking of certain Listings requires You to meet certain prerequisites or criteria to establish Your eligibility to Book the Listing and avail of the relevant Services. You are required to read and understand the prerequisites or criteria which are part of the Supplier Terms. We may even seek certain Additional Information, to assess User's eligibility to complete the Booking and/or obtain the relevant Services. You agree to provide the Additional Information accurately. If a Booking is completed based on inaccurate Additional Information and the Supplier finds You ineligible to obtain the Services, then Headout will not be liable for any losses, damages or costs incurred by You in connection with such Booking. Headout will also not be under an obligation to refund the Booking price if You are unable to obtain the Services from the Supplier because the Supplier found You ineligible for the same.",
					'When You complete payment against a Booking a Booking Confirmation will be issued from Headout. On completion of payment against a Booking, a bipartite contract for the supply and purchase of the Services is formed directly between You and the Supplier.',
					"In addition to these Terms of Use, a User shall also read the FAQs available in the 'Help' section on Headout's Website to have a detailed understanding of the services provided by Headout. The user agrees that it shall be bound by the content of such FAQs in addition to these Terms of Use.",
				],
			},
			{
				title: 'Payments',
				items: [
					'When You make a Booking, Headout collects Your payment information and processes the payment to ensure that the price paid by You for the Booking is transferred and deposited to the account of the Supplier, after the deduction of Headout charges, if any. In doing so, Headout has a limited responsibility of collecting the payment from the User and transferring it to the Supplier. Full payment is required to make or confirm a Booking unless otherwise specified.',
					'The value of the Booking may be subject to duties, foreign transactions fee, currency exchange or other fees applicable in Your country of residence. Your bank or payment card company may convert the payment into the local currency (of Your country of residence) and may charge fees, resulting in differences between the amount displayed on the Listing, and the final amount charged to You. Headout recommends that You contact Your bank or card company if You have any questions concerning any applicable currency conversion or fees.',
					'Headout Credits can be used by registered Users of Headout for future bookings. Headout Credits are non-transferable and cannot be refunded or redeemed for cash. Headout reserves the right to make changes to the usage terms of Headout Credits, including but not limited to their value, usage and validity without prior notice or intimation. In case, if Headout finds out that You are misusing the Headout Credits intending to cause an illegitimate loss to Headout and gain to Yourself, Headout shall have all the rights to take appropriate action including but not limited to reversal of Headout Credits and deactivation of Headout Account.',
					"Headout being an online marketplace cannot issue a tax invoice for the Booking made by a User. However, upon the User's written request, Headout may issue a payment receipt for a completed booking. Such receipt shall include details including, but not limited to, the amount paid, any Headout Credits applied, the guest's name, and the relevant tour details. The User may request a receipt by contacting support@headout.com, and Headout shall endeavor to issue the same within twenty-four (24) hours of receiving the request. Headout reserves the right to determine the format and content of the receipt at its sole discretion.",
				],
			},
			{
				title: 'Cancellations and Booking Modifications',
				items: [
					'Once a Booking is completed, it cannot be changed by You or cancelled with a refund, unless otherwise stated in the Listing or the Supplier Terms applicable to such Listing.',
					'All matters concerning cancellation and modifications of Bookings are decided and/or determined by the Supplier. Given that the purchase of the Experience is a contract between You and the Supplier, Headout does not frame the terms of cancellation/modification of the Bookings or take any decision regarding cancellation/modification of the Bookings, unless agreed to the contrary between Headout and the concerned Supplier.',
					'Subject to the terms of cancellation/modification set out in the Listing or Supplier Terms, You may: (i) opt to either cancel or modify a Booking; or (ii) reach out to Headout at the contact details specified in the Booking Confirmation to inquire about the options available for cancellation/modification of a Booking. Headout may, on receiving such a request, if required, contact the concerned Supplier and obtain information or seek confirmation before cancellation/modification of a Booking.',
					'If a Booking has been cancelled/modified by You as per the terms mentioned herein and as per the cancellation terms of the Supplier, Headout will, subject to receipt of the Refund Amount from the Supplier, refund the applicable amount to You. Headout clarifies that under no circumstances will Headout pay You the Refund Amount until Headout receives it from the Supplier. Once Headout receives the Refund Amount from the Supplier, Headout will endeavour to initiate the refund within seven (7) days of receipt from the Supplier. As a default practice, Headout processes the Refund Amount to the original source of payment. However, In case the original source of payment is unavailable, You can choose to receive the refund in the form of Headout Credits to the Headout Account of the user. These Headout Credits are neither transferable nor can be refunded or redeemed in the form of cash. As referred previously, currently, Headout Credits cannot be used partially for a booking. Headout reserves the right to make changes to the usage terms of Headout Credits, including but not limited to, value, usage, and validity without prior notice or intimation.',
					'If You make a Booking using a promotion code, or if You accept a discount or special-offer price during the check-out process, You may invalidate Your discount or special-offer price by cancelling/modifying Your Booking. Headout will process any refund to You after adjusting such discount or special offer availed by you at the time of Booking.',
					"No refunds are available once an Experience has commenced, or in respect of any Experience's package, accommodation, meals or any other Services that You have started to utilize.",
					'A Supplier may make a change to a Booking after Your purchase, changes including but not limited to the date, price, inclusions, coverage, age requirements, and/or any other features and/or requirements of the Experience. Headout will endeavour to communicate to You any such changes at the earliest possible opportunity, as soon as Headout becomes aware of the same. Your rights, concerning such changes, vis-à-vis the Supplier, shall be governed by the Supplier Terms. Headout shall not be liable to You or any other person for any losses, expenses, costs, damages or injuries arising on account of or about such changes made to the booking.',
					"Pursuant to such change(s), if the Supplier cancels the Booking or allows You to cancel the Booking, then Headout will endeavour to process the Refund Amount received from the Supplier within seven (7) days of receipt of the same from the Supplier. If the Supplier permits You to modify the Booking pursuant to the changes, any information that We receive on this matter will be communicated to You as soon as We become aware. Headout will not be liable to You or any other person for any losses, expenses, costs or damages arising on account of or concerning (i) Your inability to modify the Booking, (ii) the Supplier's failure to communicate regarding the modification of the Booking with either us or You, or (iii) the Services availed pursuant to modification of the Booking.",
					"We may decide, in our sole discretion, that it is necessary or desirable for the protection of our interests, the Supplier's interests and/or Your interests, to withdraw our services resulting in an override of the Supplier's cancellation policy. We may also determine, in our sole discretion, to arrange for You a refund of a part or all of the amounts charged to You. You agree that We will have no liability for such cancellations or refunds.",
					'In any scenario of cancellation of any Booking, You agree and understand that Headout shall be only liable to process the refund of the Booking amount upon receiving the same from the Supplier. You also agree that all liabilities against any Booking are attributable to the Supplier. Headout will not undertake any other liability of any sort including but not limited to any incidental losses incurred by You.',
				],
			},
			{
				title: 'Your Responsibility and Assumption of Risk',
				items: [
					'You are responsible and liable for Your acts and omissions and are also responsible for the acts and omissions of anyone participating in the Experience. For example, this means: (i) You are responsible for leaving the venue of an Experience in the same or substantially the same condition it was in when You arrived; (ii) You must act with integrity, treat others at the venue of the Experience with respect, always comply with all applicable laws and any terms or rules as may be set out by the Supplier. Your failure to comply with the applicable local laws or terms set out by the Supplier may result in the Supplier asking you to leave/exit the Experience or attraction or any other action as per law.',
					'You acknowledge that the activities following the Booking carry inherent risks and accordingly agree that, to the maximum extent permitted by applicable law, You assume the entire risk arising out of Your access to and use of the Platform, participation in any Experience, any other interaction You have with other persons at the venue of the Experience or online. This means You are responsible to analyze and understand that the Experience chosen by you for the Booking is suitable for You by all means and manners. For example, Experiences may carry the risk of illness, bodily injury, disability, or death, and You freely and willfully assume those risks by choosing to participate in those Experiences.',
				],
			},
			{
				title: 'Website Prohibited Activities',
				items: [
					'The Website Content, as well as the infrastructure used to provide such Website Content, is either proprietary to us or granted to us under a valid license. You agree not to otherwise modify, copy, distribute, transmit, display, perform, reproduce, publish, license, create derivative works from, transfer, or sell or re-sell any Website Content, or any products or services obtained from or through the Website. Any other use of the Website Content, products and/or services requires the prior written permission of Headout.',
					{
						text: 'Additionally, You agree that You will not and will not assist or enable others to:',
						subItems: [
							'use the Website or the Website Content for any commercial or unlawful purpose',
							'access, monitor or copy any Website Content using any robot; spider, scraper or other automated means or any manual process to access, scrape, index, retrieve or otherwise use the Website or any Website Content for any purpose without our express written permission',
							'violate the restrictions on the Website or bypass or circumvent other measures employed to prevent or limit access to the Website',
							'take any action that imposes, or may impose, in our discretion, an unreasonable or disproportionately large load on our infrastructure or makes excessive traffic demands on the Website',
							'"frame", "mirror" or otherwise incorporate any part of the Website into any other website without our prior written authorization',
							'attempt to modify, translate, adapt, edit, decompile, disassemble, or reverse engineer any software associated with the Website',
							"use the Website to threaten, stalk, defraud, incite, harass, or advocate the harassment of another person, or otherwise interfere with another user's use of the Website",
							'use the Website to promote bigotry or discrimination against protected classes',
							'use the Website to violate any third-party right, including any breach of confidence, copyright, trademark, patent, trade secret, moral right, privacy right, right of publicity, or any other intellectual property or proprietary right',
							'use the Website to submit or transmit pornography or illegal content',
							'use the Website to solicit personal information from minors, or to harm or threaten to cause harm to, any person including minors',
							'attempt to gain unauthorized access to the Website, user accounts, computer systems or networks connected to the Website through hacking, password mining or any other means',
							'use the Website to transmit any computer viruses, worms, defects, Trojan horses or other items of a destructive nature',
							'use any device, software or routine that interferes with the proper working of the Website, or otherwise attempts to interfere with the proper working of the Website',
							'use the Website to violate the security of any computer network, crack passwords or security encryption codes',
							'disrupt or interfere with the security of, or otherwise cause harm to, the Website',
							'remove, circumvent, disable, damage or otherwise interfere with any security-related features of the Website, features that prevent or restrict the use or copying of Website Content, or features that enforce limitations on the use of the Website',
							'post any content on the website that violates of or is specifically prohibited under the laws of the United States of America or the local laws of the country from where the Website is being accessed.',
						],
					},
				],
			},
			{
				title: 'Fraudulent Activities',
				items: [
					'We maintain a zero-tolerance policy for any fraudulent activity. On certain occasions, where We suspect that occurance of a fraudulent transaction, We may contact You to request additional information to verify the legitimacy of Your booking and ensure it is not associated with any fraudulent activities. If You choose not to provide this requested information, We reserve the right to cancel Your booking. Please note that these actions are strictly in best interest of all the Users as well as the Suppliers and Headout will not be responsible for any such cancellations.',
					'Fraudsters may employ different phishing techniques to obtain personal and confidential information including payment details of indivduals, with an ill intent to defraud them. These phishing techniques may involve the creation of fake websites, messages, emails, and more. We strongly advise You to remain vigilant and informed about these phishing methods. If You come across or become a victim of any such phishing attempts in the name of Headout, we kindly request that You promptly report such activities to orm@headout.com. We also urge You to immediately report such transactions to Your bank or any such other authority as may be required under law.',
				],
			},
			{
				title: 'Electronic Communications',
				items: [
					'When You use the Headout Website, or send e-mails, text messages, and other communications from Your desktop or mobile device to us, You are communicating with us electronically and agree that We may communicate with You in a variety of ways, such as by e-mail, in-app push notices, or by posting notices and messages on the Website.',
					'You may unsubscribe from marketing-related e-mails by raising a request on support@headout.com. Any such request will be addressed within seven (7) working days of receipt of the request. However, Headout may continue to send You non-marketing messages, such as messages related to any upcoming Bookings.',
					'You will keep Headout indemnified against any/ all types of losses, expenses, costs, damages or injuries arising on account of or concerning any action taken by any local telecom-related regulatory authority or any other authority due to any erroneous complaint raised by the User with respect to the communications mentioned hereinabove or due to a piece of wrong contact information provided by the User for any reason whatsoever.',
				],
			},
			{
				title: 'Content',
				items: [
					'You and other users of the Website may post or submit some User Content to Headout or on its Website. We may use such User Content in several different ways, including but not limited to displaying it on the Website, reformatting it, translating it into other languages, editing it for clarity and grammar, incorporating it into advertisements and other works, creating derivative works from it, promoting it,  and distributing it. You also agree that Headout may reach out to You to post reviews and/or shoot videos or images of the experiences booked by You which is entirely optional. In case, You agree to share such User Content with Headout, Headout shall have the unlimited right to use, repurpose or reproduce such User Content on its Platform. No consideration shall be payable by Headout to You for such User Content.',
					'By submitting User Content, You grant Headout and its subsidiaries and/ or affiliates a worldwide, non-exclusive, royalty-free, fully paid-up, perpetual, transferable, irrevocable and fully sub-licensable right to (a) use, reproduce, modify, adapt, translate, distribute, publish, create derivative works from and publicly display and perform such User Content throughout the world in any media, now known or hereafter devised, for any purpose; and (b) use the name that You submit in connection with such User Content. You acknowledge that Headout may choose to provide attribution of Your User Content at our discretion. You acknowledge and agree that User Content is non-confidential and non-proprietary. If it is determined that You retain moral rights (including rights of attribution or integrity) in the User Content, You hereby declare that (a) You do not require that any personally identifying information be used in connection with the User Content, or any derivative works of or upgrades or updates thereto; (b) You have no objection to the publication, use, modification, deletion and exploitation of the User Content by Headout or its licensees, successors and assigns; (c) You forever waive and agree not to claim or assert any entitlement to any and all moral rights of an author in any of the User Content; and (d) You forever release Headout, and its licensees, successors and assigns, from any claims that You could otherwise assert against Headout under any such moral rights.',
					'The Website also contains some Interactive Forums and You are solely responsible for Your use of such Interactive Forums. You agree that You will use such Interactive Forums at Your own risk. By using any such  Interactive Forums, You expressly agree not to post, upload, transmit, distribute, store, create or otherwise publish through the Website any User Content that comprises or includes:',
					{
						text: 'Prohibited content includes:',
						subItems: [
							'content that is unlawful, libellous, defamatory, obscene, pornographic, indecent, lewd, suggestive, harassing, threatening, invasive of privacy or publicity rights, abusive, inflammatory, fraudulent or otherwise objectionable',
							'content that would constitute, encourage or provide instructions for a criminal offence, violate the rights of any party, or would otherwise create liability or violate any applicable law',
							'content that may infringe any patent, trademark, trade secret, copyright or other intellectual or proprietary rights of any party',
							'content that impersonates any person or entity or otherwise misrepresents Your affiliation with a person or entity, including Headout',
							'private information of any third party, including, without limitation, name, address, telephone number, e-mail address and credit card number',
							'Viruses, corrupted data or other harmful, disruptive or destructive files',
							'content that is unrelated to the topic of the Interactive Area(s) in which such User Content is posted',
							'content or links to content that, in the sole judgment of Headout (i) violates the previous sub-sections herein, (ii) is objectionable, (iii) restricts or inhibits any other person from using or enjoying the Interactive Areas or the Website, and/or (iv) may expose Headout or its affiliates or Website users to any harm or liability of any type',
						],
					},
					"You alone are responsible for the User Content You submit. You assume all risks associated with such User Content, including anyone's reliance on its accuracy, completeness or usefulness, or any disclosure by You of information in such User Content that makes You personally identifiable. You represent that You own, or have the necessary permissions to use, and authorize the use of, such User Content as described herein. You may not imply that such User Content is in any way sponsored or endorsed by Headout.",
					'User shall be solely responsible and liable for any User Content posted, stored or uploaded on the Platform, or for any loss or damage thereto. User agrees to not post any User Content that may amount to defamation, slander, libel, omissions, falsehoods, obscenity, pornography, profanity or is in breach of law in any manner. In case Headout is held liable by any court of law or any governmental authority for any User Content posted by You on the Website, You agree to hold Headout indemnified against any such losses and/ or damages suffered by Headout.',
					'Headout may screen, edit or monitor User Content. Headout reserves the right, and has absolute discretion, to remove, screen, translate or edit without notice any User Content at any time and for any reason, and/or to have such actions performed by third parties on its behalf, and You are solely responsible for creating back-up copies and replacements of Your User Content at Your sole cost and expense. Headout has no obligation to retain or provide You with copies of Your User Content.',
					'If any User identifies Content on the Headout platform that is unlawful or otherwise in contravention of applicable laws, they may submit a written complaint to legal@headout.com. Upon receipt of such a complaint, Headout shall use its best efforts to review and address the issue within 3 business  days. Headout will notify the complainant of its decision, within the same timeframe. Headout reserves the right to take any action it deems appropriate, including but not limited to the removal or modification of the reported content.',
					"If a User is adversely affected by a content moderation action taken by Headout, they may raise a dispute by submitting a written request to legal@headout.com within six (6) months from the date of such action. Headout shall review the request and communicate its decision to the User. If the User is dissatisfied with Headout's determination, they may pursue out-of-court dispute resolution mechanisms, as may be available under applicable law.",
					'Any use by You of the Interactive Forums or other portions of the Website in violation of the foregoing violates these Terms of Use and may result in, among other things, termination or suspension of Your rights to use the Interactive Forums, the Website and/or closure of Your Headout Account.',
				],
			},
			{
				title: 'Links to Third Party Websites',
				items: [
					'The Website may contain hyperlinks to Third Party Websites. Such hyperlinks are provided for Your reference only. Their presence on the Website does not signify any endorsement by Headout of the material on such Third-Party Websites nor any association with their operators. We do not control Third Party Websites and are not responsible for their contents, or the privacy or other practices of those that own and operate them. It is Your sole responsibility to ensure that the hyperlinks You select and/or software You download from any such Third-Party Websites are free of viruses.',
					'In some cases, You may be asked on a Third-Party Website, whether You wish to link Your profile with the Platform Headout. Choosing to do so is completely optional. If You decide to link Your profiles and You later wish to disable such links, You should contact the relevant Third-Party Website.',
					"You may notice some Third Party Websites links available on the Headout's Website. Such links if accessed by the User shall be at their own risk and Headout shall not be held liable in case of any loss or damage suffered by accessing such links and sharing personal information on such links voluntarily. Users will be bound by the terms of usage and privacy policy of such Third Party Websites and are advised to review such terms.",
				],
			},
			{
				title: 'Digital Millennium Copyright Act Compliance',
				items: [
					'If You believe that Your work has been copied on our Website, or any of our other systems or networks in a way that constitutes copyright infringement, please write to us at IP@headout.com. While sending any notice under this head of any alleged infringement, please provide the following information to Headout:',
					{
						text: 'Your notice must include:',
						subItems: [
							'An electronic or physical signature of the person authorised to act on behalf of the owner of the copyright interest',
							'A description of the copyrighted work that You claim has been infringed',
							'A description of where the material that You claim is infringing is located on the Website',
							'Your address, telephone number and email address',
							'A statement by You that You have good faith and belief that the alleged use is not authorised by the copyright owner, its agent or the law',
							"A statement by You, made under penalty of perjury, that the above information in Your notification is accurate and that You are the copyright owner or authorised to act on the copyright owner's behalf",
						],
					},
					'Headout will only respond to those notices that substantially comply with the above requirements. We will investigate Your claim and will notify you by the method of contact You used to file Your notice with us.',
					'To ensure that Your notification complies with the requirement of the Digital Millennium Copyright Act, please see 17 U.S.C. § 512(c)(3).',
				],
			},
			{
				title: 'Disclaimer of Warranties and Limitation of Liability',
				items: [
					'WE PROVIDE THE PLATFORM AND ALL WEBSITE CONTENT "AS IS" WITHOUT WARRANTY OF ANY KIND AND WE DISCLAIM ALL WARRANTIES, WHETHER EXPRESS OR IMPLIED. FOR EXAMPLE: (I) WE DO NOT ENDORSE OR WARRANT THE EXISTENCE, CONDUCT, PERFORMANCE, SAFETY, QUALITY, LEGALITY OR SUITABILITY OF ANY SUPPLIER, LISTING OR EXPERIENCE; (II) WE DO NOT WARRANT THE PERFORMANCE OR NON-INTERRUPTION OF THE WEBSITE; AND (III) WE DO NOT WARRANT THAT VERIFICATION, IDENTITY OR BACKGROUND CHECKS CONDUCTED ON LISTINGS OR SUPPLIERS (IF ANY) WILL IDENTIFY PAST MISCONDUCT OR PREVENT FUTURE MISCONDUCT. THE DISCLAIMERS IN THESE TERMS OF USE APPLY TO THE MAXIMUM EXTENT PERMITTED BY LAW. IF YOU HAVE STATUTORY RIGHTS OR WARRANTIES WE CANNOT DISCLAIM, THE DURATION OF ANY SUCH STATUTORILY REQUIRED RIGHTS OR WARRANTIES, WILL BE LIMITED TO THE MAXIMUM EXTENT PERMITTED BY LAW.',
					'NOTWITHSTANDING ANYTHING CONTAINED HEREIN, IN NO EVENT WILL HEADOUT BE LIABLE TO YOU OR ANY OTHER PARTY FOR ANY CONSEQUENTIAL, INDIRECT, EXEMPLARY, SPECIAL OR PUNITIVE DAMAGES, WHETHER ARISING OUT OF BREACH OF CONTRACT, TORT (INCLUDING NEGLIGENCE), OR OTHERWISE, REGARDLESS OF WHETHER SUCH DAMAGE WAS FORESEEABLE AND WHETHER OR NOT HEADOUT HAS BEEN ADVISED OF THE POSSIBILITY OF SUCH DAMAGES.',
					"HEADOUT'S AGGREGATE LIABILITY UNDER THESE TERMS OF USE SHALL NOT EXCEED THE AMOUNT PAID BY YOU TO HEADOUT IN CONNECTION WITH THE BOOKING WHICH FORMS THE SUBJECT MATTER OF A CLAIM HEREUNDER. THE DISCLAIMERS AND LIMITATIONS IN THIS CLAUSE WILL APPLY NOTWITHSTANDING ANY FAILURE OF THE ESSENTIAL PURPOSE OF ANY LIMITED REMEDY AND TO THE MAXIMUM EXTENT PERMITTED UNDER APPLICABLE LAW.",
				],
			},
			{
				title: 'Force Majeure',
				items: [
					'The User agrees that there can be certain exceptional circumstances where Headout and/or the Supplier may end up in a scenario where they will not be in a position to honour the confirmed bookings due to various reasons like an act of God, a pandemic, an epidemic, business exigencies, labour unrest, insolvency, government decisions, terrorist activity, any operational and technical issues, or any other reason beyond the control of Headout and/or Supplier.',
					'The User understands and agrees that Headout merely being a marketplace, where Booking has been made, cannot be held responsible and liable for any such Force Majeure circumstance leading to the cancellation of a Booking. However, in case Headout has any advance knowledge of any such scenario that can lead to cancellation or dishonour of bookings, it will have a limited responsibility to refund the booking amount after deducting requisite and applicable charges if refunded by the concerned Supplier.',
					"The User further agrees that in case the Booking doesn't get confirmed because of some technical reasons (like network downtime, the issue with a third party server, the issue with payment gateway/banks etc.) or any other similar issues, Headout will have limited responsibility of refunding the booking amount, if any, received from the User. The user also agrees that once the said refund gets processed, Headout will be discharged from all the liabilities.",
					'In case there are any indirect, punitive, incidental, special or consequential damages, Headout will not be liable for the same and the User will not come after Headout for recovery of any such losses.',
				],
			},
			{
				title: 'Indemnification',
				items: [
					"You shall indemnify, defend, and hold Headout and its employees, directors, agents, and Suppliers harmless from and against any action, claim, suit, proceeding, demand, investigation, or charge alleging any costs, losses, liabilities, damages, fines, judgments, fees, or expenses (including reasonable attorneys' fees and court costs) arising out of (i) Your breach of these Terms of Use or the Supplier Terms (ii) Your failure to comply with applicable law in connection with the use of the Website or in obtaining the Services; or (iii) any personal injury, property damage, or death resulting from Your act or omission either in connection with the use of the Website, participation in the Experiences or availing of any of the Services.",
				],
			},
			{
				title: 'General Provisions',
				items: [
					'Governing Law and Jurisdiction: These Terms of Use will be governed by and construed and enforced in accordance with the laws of the State of New York, without reference to conflict of laws principles. Each Party hereby irrevocably submits to the exclusive jurisdiction of the state and federal courts in the State of New York with regard to any dispute arising out of or relating to these Terms of Use.',
					'Injunctive Relief: You acknowledge and agree that a breach of some of Your obligations herein may cause substantial harm to Headout, which could not be remedied by payment of damages alone. Accordingly, You hereby agree that Headout will be entitled to seek preliminary and permanent injunctive relief, without a requirement to post a bond, in any jurisdiction where damage may occur, in addition to all other remedies available to it for any such breach.',
					"Assignment; Binding Effect: You shall not assign or delegate these Terms of Use or any of Your rights, or duties under these Terms of Use without the prior written consent of Headout, and any purported assignment shall be void and of no force or effect. Headout may freely assign or delegate these Terms of Use or any of its licenses, rights, or duties hereunder at Headout's sole discretion. These Terms of Use will be binding upon and inure to the benefit of Headout, its successors, and permitted assigns.",
					'Partial Invalidity: If any provision of these Terms of Use is held to be invalid or unenforceable by a court of competent jurisdiction, then the remaining provisions will, nevertheless, remain in full force and effect, and such provision will be reformed in a manner to effectuate the original intent of the provision in the form it was incorporated into these Terms of Use. If such reformation is not possible in a manner that is enforceable, then such term will be severed from the remaining terms, and the remaining terms will remain in effect.',
					"No waiver: No waiver of any term or condition of these Terms of Use will be valid or binding on Headout unless the same has been assented to in writing by an officer of Headout. Headout's failure to enforce at any time any of the provisions of these Terms of Use, or the failure to require at any time performance by You of any of the provisions of these Terms of Use, will in no way be construed to be a present or future waiver of such provisions, nor in any way affect Headout's ability to enforce each and every such provision thereafter.",
					'Entire Agreement: Between You and Headout, these Terms of Use set forth the entire agreement and understanding relating to the subject matter herein and supersede all prior and contemporaneous communications, representations, discussions, and agreements concerning such subject matter.',
					'In the event of any inconsistency or conflict between the English version of these Terms of Use and any translation, the English version shall prevail and be the governing document for all purposes.',
				],
			},
		],
	},
	TERMS_OF_USE_CONTENT: {
		linkText: "Conditions d'utilisation antérieures",
		title: "Headout: Conditions d'Utilisation",
		introduction:
			"Les présentes Conditions d'Utilisation prennent effet à compter de la date de la dernière Mise à Jour mentionnée ci-dessus (« Conditions d'Utilisation ).",
		lastUpdated: '20 janvier 2026',
		sections: [
			{
				title: 'Définitions',
				items: [
					"Informations complémentaires : Headout peut demander certaines informations sur l'Utilisateur et toutes les autres personnes censées faire partie de la Réservation, afin d'évaluer l'éligibilité à la réalisation de la Réservation et/ou à l'obtention des Services concernés.",
					"Réserver/ Réservation : il s'agit de la réservation d'une Expérience par l'Utilisateur sur la Plateforme Headout/le Site Web, y compris, mais sans s'y limiter, tout Service Headout supplémentaire.",
					"Confirmation de Réservation : ceci inclut un bon de confirmation de réservation/billet ainsi qu'un e-mail de confirmation émis par Headout une fois que l'Utilisateur a effectué le paiement d'une Réservation.",
					"Expériences/ Services du Fournisseur : cela comprend les visites touristiques, les activités de loisirs, les billets d'entrée aux attractions et autres services touristiques et de divertissement fournis par le Fournisseur.",
					"Headout/ Nous : Headout Inc. est une société du Delaware, dont l'adresse est 82 Nassau St #60351 New York, NY 10038, qui comprend ses sociétés affiliées, son groupe/ses sociétés apparentées, ses successeurs et ses ayants droit.",
					'Compte Headout : le compte créé par un Utilisateur lors de son inscription sur la Plateforme/le Site Web de Headout.',
					"Identifiants du Compte Headout : correspond à l'identifiant de connexion et au mot de passe définis par tout Utilisateur lors de la création d'un Compte Headout.",
					"Crédits Headout : correspondent à crédits de Réservation valables pour les Réservations futures effectuées sur la Plateforme. Ceux-ci peuvent être acquis par le ou les utilisateurs sous forme de Remboursement d'une Réservation, par le biais de campagnes de marketing ciblées ou d'autres mécanismes que Headout peut déterminer à sa discrétion. Les Crédits Headout ne sont disponibles que pour les Utilisateurs disposant d'un Compte Headout valide.",
					"Services Headout : comprennent (a) l'exploitation de la Plateforme/du Site Web qui permet entre autres aux Fournisseurs de proposer aux Utilisateurs les Expériences répertoriées sur la Plateforme ; et (b) la conclusion de contrats directement entre le(s) Utilisateur(s) et les Fournisseurs de ces Services. Les Services Headout peuvent également inclure la fourniture de audioguides, qui peuvent être développés conjointement par Headout avec le Fournisseur, sur l'application mobile Headout Dex, avec des capacités d'intelligence artificielle en lien avec les Expériences réservées par l'intermédiaire de la Plateforme (« Services Headout Supplémentaires »).",
					"Forums Interactifs : désigne les forums de discussion, tableaux d'affichage, services d'évaluation ou autres forums dans lesquels Vous et d'autres Utilisateurs du Site Web peuvent publier du Contenu Utilisateur.",
					'Annonce : chaque Expérience ou Service inscrit sur la Plateforme Headout.',
					"Plateforme/ Site Web : désigne la plateforme de réservation Internet de Headout accessible via le site www.headout.com. Cela inclut également les sites web connexes, les sites web affiliés et partenaires, les applications mobiles (y compris l'application mobile Headout Dex), les outils, les plateformes, les comptes de réseaux sociaux liés ou d'autres installations.",
					'Politique de Confidentialité : document juridique qui régit les conditions de confidentialité de Headout.',
					"Montant du remboursement : désigne le montant traité/remboursé par un Fournisseur lors de l'annulation de la Réservation.",
					"Canal de vente : ceci comprend les sites web, les applications mobiles, les vendeurs, les centres d'appel, les succursales, les agents, etc. de Headout.",
					"Services : désigne collectivement les Services du Fournisseur et les Services de Headout, selon ce qui est applicable dans le cadre de l'interaction d'un Utilisateur avec la Plateforme.",
					"Fournisseurs : il s'agit du fournisseur de services final, c'est-à-dire les voyagistes, les organisateurs d'activités, les attractions, les agents de voyage et les fournisseurs de billets.",
					"Conditions du Fournisseur : les conditions spécifiées par le Fournisseur qui régissent la fourniture des services fournis par le Fournisseur et l'Utilisation des Services.",
					"Conditions d'Utilisation : document juridique régissant l'utilisation d'un Canal de Vente par l'Utilisateur.",
					'Sites web tiers : désigne les sites web exploités par des parties autres que Headout.',
					"Utilisateur / Vous / Votre : toute personne qui visite / montre de l'intérêt / apprécie un service disponible sur la plateforme de Headout ou par l'intermédiaire de l'un de ses Canaux de Vente.",
					"Contenu Utilisateur : désigne tout contenu publié par un Utilisateur sur la Plateforme de différentes manières, y compris, mais sans s'y limiter, la rédaction de critiques, la rédaction de messages, le téléchargement et la publication de photos ou de vidéos, la formulation de commentaires ou de suggestions, la soumission d'idées, l'évaluation des contributions des autres utilisateurs et d'autres contributions ou soumissions similaires sur le site web et/ou à Headout. Le Contenu Utilisateur est visible par tous les Utilisateurs de la Plateforme.",
					"Contenu du site web : désigne le contenu et les informations disponibles sur le Site Web, y compris, mais sans s'y limiter, les messages, les données, les informations, les textes, la musique, les sons, les photos, les graphiques, les vidéos, les cartes, les icônes, les logiciels, les codes ou tout autre matériel.",
				],
			},
			{
				title: 'Introduction',
				items: [
					"Les présentes Conditions d'utilisation ainsi que la Politique de Confidentialité, constituent un contrat liant l'Utilisateur et Headout. Les présentes Conditions d'Utilisation régissent notamment l'utilisation de la Plateforme par l'Utilisateur",
					"La société Headout n'étant pas une agence de voyage ou de tourisme, elle ne fournit pas ces Expériences ou Services de Fournisseurs elle-même. Lorsqu'un Utilisateur réserve une Expérience ou un Service sur la Plateforme, il l'achète directement au Fournisseur. Par l'intermédiaire de sa Plateforme, Headout ne fait que faciliter l'achat de billets pour les Expériences. Headout n'agit pas non plus en tant qu'agent de l'Utilisateur, sous quelque forme que ce soit, sauf dans la mesure où il facilite les paiements de l'Utilisateur aux Fournisseurs.",
				],
			},
			{
				title: 'Accès et Utilisation de la Plateforme',
				items: [
					"En accédant, en s'enregistrant, en utilisant et/ou en effectuant une Réservation sur la Plateforme, l'Utilisateur accepte chacun des termes mentionnés dans les Conditions d'utilisation, sans aucune modification. L'Utilisateur déclare avoir lu et compris les Conditions d'Utilisation. Pour toutes les réservations, la personne qui effectue la réservation est réputée avoir accepté les présentes Conditions d'utilisation au nom de toutes les personnes mentionnées dans la Réservation.",
					"Headout se réserve le droit de modifier les présentes Conditions d'utilisation à tout moment. La version révisée prendra effet à compter de la date de sa publication, sauf indication contraire. Si des modifications/révisions des présentes Conditions d'utilisation réduisent vos droits ou accroissent vos responsabilités, Headout publiera un avis à cet effet sur le site Web de Headout ou en informera ses Utilisateurs par e-mail. En continuant à utiliser la Plateforme après que Headout a apporté des modifications à ces Conditions d'utilisation, vous acceptez de vous conformer à ces modifications et d'être lié par elles. Si Vous n'êtes pas d'accord avec l'une des conditions mentionnées dans le présent document, vous ne devez ni utiliser ni accéder à la Plateforme Headout.",
					"Comme condition d'utilisation de la Plateforme, vous déclarez et garantissez que : (i) toutes les informations fournies par Vous dans le cadre de l'utilisation de la Plateforme et/ou de la réalisation d'une Réservation sont véridiques, exactes, à jour et complètes, et (ii) Vous êtes âgé·e de 18 ans ou plus.",
					"Si Vous êtes mineur·e et que Vous souhaitez utiliser la Plateforme, tout Service Headout et/ou effectuer toute Réservation sur la Plateforme, Vous êtes tenu·e de vous assurer que cette utilisation/Réservation ne sera entreprise que par, ou avec le consentement et la supervision d'une personne ayant atteint l'âge de la majorité (parents, frères et sœurs ou tuteur légal).",
					"Votre utilisation du Site web, des Services Headout et la réalisation de Réservations ne sont autorisées qu'à des fins personnelles et non commerciales, et/ou pour effectuer des demandes légitimes de Réservation des Expériences que propose le Site web. Vous acceptez de ne pas utiliser le Site web pour faire des demandes spéculatives, fausses ou frauduleuses ou à des fins interdites par les présentes Conditions d'Utilisation. Si Headout constate un tel cas, Headout aura le droit d'annuler ces Réservations ou de suspendre votre accès aux Services Headout et/ou à la Plateforme concernés, et l'Utilisateur n'aura pas le droit de réclamer des dommages-intérêts à Headout.",
					"Vous déclarez et garantissez en outre que (a) Votre Compte Headout n'est pas actuellement suspendu et que vous n'avez pas été précédemment empêché par Headout d'utiliser le Site Web ; (b) Vous n'agissez pas pour le compte d'un concurrent de Headout ; (c) Vous ne créerez pas plus d'un compte Headout ; et (d) vous avez le plein pouvoir et l'autorité de conclure cet accord juridiquement contraignant avec Headout et, ce faisant, vous ne violerez aucun autre accord auquel vous êtes partie.",
					"Nous nous réservons le droit, à notre seule discrétion, de refuser l'accès au Site Web à quiconque, à tout moment et pour quelque raison que ce soit, y compris, mais sans s'y limiter, en cas de violation des présentes Conditions d'utilisation.",
					"En accédant et en utilisant le site Web, vous acceptez et reconnaissez que Headout ne cautionne aucune des Annonces ou du contenu du Site Web et que Headout ne peut garantir leur exactitude. Vous acceptez également que Headout ne soit qu'une plateforme de marché et non le Fournisseur réel d'une quelconque Expérience. Vous, par conséquent, accédez au Site Web et l'utilisez à vos propres risques.",
					"Il se peut que vous deviez créer un Compte Headout et fournir des informations Vous concernant pour utiliser certaines fonctions du Site Web, y compris lorsque vous effectuez une Réservation. Vous êtes responsable du maintien de la confidentialité de vos Identifiants de Compte Headout. Vous êtes également seul·e responsable de toutes les activités (y compris les Réservations) liées à votre Compte Headout. Si vous constatez une utilisation non autorisée de votre Compte Headout, vous devez immédiatement (1) modifier les Identifiants de votre Compte Headout et (2) informer Headout de cette utilisation non autorisée. Vous acceptez également qu'en cas d'utilisation non autorisée de votre Compte Headout, Vous ne ferez aucune réclamation contre Headout. En tant qu'Utilisateur du Site web, vous comprenez et acceptez que ni Headout ni ses affiliés n'auront de responsabilité envers vous ou d'autres personnes pour toute réservation non autorisée effectuée à l'aide de votre compte Headout et/ou des identifiants de votre compte Headout.",
					"Nous nous réservons le droit de résilier ou suspendre l'accès à Votre Compte Headout, ainsi que votre capacité à utiliser le Site web, en tout ou en partie, à notre seule discrétion, pour quelque raison que ce soit ou sans raison, et sans préavis ni responsabilité de quelque nature que ce soit. Par exemple, Nous pouvons résilier ou suspendre votre Compte Headout ou votre capacité à utiliser le Site web si Vous en faites un usage abusif. Une telle résiliation ou suspension pourrait vous empêcher d'accéder à Votre Compte Headout, au site web, aux Services Headout, au Contenu Utilisateur, au Contenu du Site Web et/ou à toute autre information connexe, y compris, mais sans s'y limiter, vos Réservations actives.",
					"Vous pouvez demander la désactivation de Votre Compte Headout à tout moment en nous contactant, et en cessant votre utilisation de toutes les parties du Site web. Si Vous suspendez votre Compte Headout, Nous pouvons continuer à afficher votre Contenu Utilisateur précédemment publié et nous n'avons aucune obligation de supprimer ce Contenu Utilisateur.",
					"L'Utilisation des Services Headout Supplémentaires et/ou de certaines fonctionnalités de la Plateforme peut nécessiter l'activation d'autorisations de l'appareil telles que le microphone, l'appareil photo, les services de localisation et l'accès à votre photothèque. Vous pouvez gérer ou révoquer ces autorisations à tout moment via les paramètres de votre appareil, mais certaines fonctionnalités et/ou Services Headout Supplémentaires peuvent ne pas fonctionner correctement si les autorisations sont désactivées.",
				],
			},
			{
				title: 'Recherche et Réservation sur la Plateforme',
				items: [
					"Vous pouvez rechercher des Expériences en utilisant les différentes options disponibles sur le Site web ou en utilisant des critères tels que le type d'Expérience, la destination du voyage, etc. Les résultats de la recherche se basent sur leur pertinence par rapport à Votre recherche et à d'autres critères.",
					"Lorsque vous réservez une Annonce, Vous acceptez de payer le prix mentionné dans l'Annonce, les taxes applicables et les autres frais applicables, tels que les frais de service Headout ainsi que tous les autres frais identifiés lors du check-out. Le prix de chaque Annonce sera indiqué par personne, sauf indication contraire. Les prix sont basés sur le tarif spécifié par le Fournisseur qui a mis à disposition l'Annonce concernée sur la Plateforme. Headout ne détermine pas le prix des Annonces. Certaines Expériences peuvent avoir des variantes différentes, notamment lorsque Headout fournit des Services Headout Supplémentaires. Si Vous sélectionnez une telle variante, le prix et tous les frais applicables à la variante seront reflétés lors du paiement. Les prix seront indiqués dans la devise choisie par Vous lors de l'utilisation du Site Web. Toute conversion de devise nécessaire pour effectuer le paiement de la Réservation sera effectuée au taux déterminé par Headout. Les prix indiqués pour une Annonce sont susceptibles d'être modifiés sans préavis jusqu'à ce qu'une réservation ait été effectuée.",
					"Les Services inclus dans une Réservation sont déterminés par le Fournisseur, sauf si Vous optez pour la variante avec des Services Headout Supplémentaires. Les prix indiqués dans une Annonce ne comprennent que les services spécifiquement indiqués sur la page de l'Annonce.",
					"Alors que les présentes Conditions d'Utilisation régissent votre utilisation du Site web, y compris votre demande de Réservation, la fourniture des Services par le Fournisseur et votre utilisation des Services seront régies par les Conditions du Fournisseur. Ces Conditions des Fournisseurs peuvent être spécifiées dans l'Annonce, vous être communiquées après la réalisation de la Réservation, ou être disponibles sur le site Internet du Fournisseur ou de l'Expérience concernée. Vous acceptez de lire, de comprendre et d'être lié·e par les Conditions du Fournisseur avant de bénéficier des Services du Fournisseur dans le cadre d'une Réservation. Nonobstant ce qui précède, dans la mesure où les Conditions du Fournisseur entrent en conflit avec les présentes Conditions d'Utilisation en ce qui concerne votre relation juridique avec Headout, les présentes Conditions d'Utilisation prévaudront. Vos interactions avec les Fournisseurs se font à vos risques.",
					"Vous acceptez et reconnaissez en outre que Headout ne sera pas responsable envers Vous ou toute autre personne des pertes, dépenses, dommages (y compris les dommages matériels) ou blessures qui vous sont causés du fait que (i) les Conditions du fournisseur ne vous ont pas été communiquées ; (ii) Votre incapacité à lire et à comprendre les Conditions du Fournisseur ; (iii) la violation par le fournisseur des conditions du Fournisseur ; (iv) toute erreur, tout défaut ou toute inexactitude dans les Conditions du Fournisseur ; ou (v) tout autre acte, omission, erreur, déclaration, garantie, manquement ou négligence d'un Fournisseur.",
					"La Réservation de certaines Annonces nécessite que Vous remplissiez certaines conditions préalables ou certains critères pour garantir votre éligibilité à la Réservation de l'Annonce et à l'utilisation des Services du Fournisseur correspondants. Vous êtes tenu·e de lire et de comprendre les conditions préalables ou les critères qui font partie des Conditions du Fournisseur. Nous pouvons même demander certaines informations supplémentaires afin d'évaluer l'éligibilité de l'Utilisateur à effectuer la Réservation et/ou à obtenir les Services du Fournisseur concernés. Vous vous engagez à fournir des Informations complémentaires exactes. Si une Réservation est effectuée sur la base d'Informations Complémentaires inexactes et que le Fournisseur vous juge inéligible pour obtenir les Services, Headout ne sera pas responsable des pertes, dommages ou coûts encourus par vous dans le cadre de cette Réservation. Headout ne sera pas non plus tenu de rembourser le prix de la Réservation si Vous n'êtes pas en mesure d'obtenir les Services du Fournisseur du fait que ce dernier Vous a jugé inéligible.",
					"Lorsque vous effectuez le paiement d'une Réservation, une Confirmation de Réservation est émise par Headout. À l'issue du paiement d'une Réservation, un contrat bipartite correspondant à la fourniture et l'achat des Services du Fournisseur est établi directement entre Vous et le Fournisseur.",
					"Dans le cas où vous avez réservé une variante de l'Expérience qui inclut des Services Headout Supplémentaires, Headout peut vous fournir des directives pour accéder à ces services par le biais d'un e-mail ou de tout autre moyen que Headout peut juger utile de temps à autre. L'accès aux Services Headout Supplémentaires est limité aux Utilisateurs qui ont effectué une Réservation pour une Expérience concernée. Headout Vous accorde une licence limitée, non exclusive et non transférable d'utilisation des Services Headout Supplémentaires pour la durée de l'accès fourni par Headout. Vous ne pouvez pas copier, distribuer, modifier, créer des œuvres dérivées ou exploiter de quelque manière que ce soit les services Headout Supplémentaires, sauf dans les cas expressément autorisés par les présentes.",
					"En plus des présentes Conditions d'Utilisation, l'Utilisateur doit également lire les FAQ disponibles dans la section « Aide » du Site Web de Headout afin de comprendre en détail les Services de Headout. L'Utilisateur accepte d'être lié par le contenu de ces FAQ en plus des présentes Conditions d'Utilisation.",
				],
			},
			{
				title: 'Conditions Générales pour Headout Promise',
				items: [
					{
						text: 'Contenu de Headout Promise :',
						subItems: [
							'Headout Promise garantit que (a) Vous recevez les bons billets à temps ; (b) Vous obtenez ce que vous avez réservé ; et (c) Nous sommes disponibles pour vous aider 24 heures sur 24, 7 jours sur 7.',
							"Si quelque chose se passe mal de notre côté, nous réglons le problème ou vous remboursons (conformément à l'approche « corriger d'abord » (fix-first)).",
						],
					},
					"Éligibilité : Headout Promise ne s'applique qu'aux réservations effectuées directement par l'intermédiaire de Headout.",
					{
						text: "Approche « corriger d'abord » : Lorsqu'un problème survient en raison d'une faute imputable à Headout ou à son Fournisseur, Headout s'engage à :",
						subItems: [
							'tenter dans un premier temps de résoudre le problème en procédant à une nouvelle réservation ou en émettant des billets corrigés ; et',
							'fournir un remboursement uniquement lorsque le problème ne peut pas être raisonnablement résolu, ou lorsque vous refusez la solution proposée (lorsque cela est autorisé).',
						],
					},
					{
						text: "Garantie d'Expérience :",
						subItems: [
							"La Garantie d'Expérience s'applique lorsque (a) l'expérience ou le lieu ferme de manière inattendue ; (b) Notre Partenaire sur le terrain annule l'Expérience : (c) Le/la guide ne se présente pas pour une Expérience guidée ; (d) Toute inclusion matérielle promise dans le cadre de votre Réservation est manquante (par exemple, l'entrée promise, les navettes ou d'autres éléments essentiels conformément à la réservation).",
							"Si l'une des situations susmentionnées se produit, Headout proposera l'une des solutions suivantes : (a) Renouvellement de réservation : Avec votre accord, nous renouvellerons Votre réservation pour une Expérience équivalente ou similaire, sans frais supplémentaires. ou (b) Remboursement : Si Vous ne souhaitez pas effectuer une nouvelle réservation, le montant payé pour l'Expérience Vous sera remboursé.",
							"La Garantie d'expérience ne s'applique pas lorsque (a) la Réservation est annulée par Vous ; (b) lorsque les problèmes sont imputables à Vous, y compris les informations incorrectes fournies par Vous, une arrivée tardive, le non-respect des conditions d'entrée ou une absence ; (c) des problèmes surviennent en raison du mauvais temps, de longs temps d'attente et la saturation aux heures de pointe, les perturbations du trafic, les grèves et les retards des transports locaux ; ou (d) l'insatisfaction concerne la qualité du service ou les attentes subjectives au-delà des inclusions publiées.",
							"Vous comprenez que Headout agit uniquement en tant que facilitateur de la réservation pour Vous, mais que la responsabilité ultime de la performance, de la livraison et de l'exploitation d'une expérience incombe uniquement au Fournisseur.",
						],
					},
					{
						text: 'Garantie des Billets :',
						subItems: [
							"La Garantie des Billets s'applique lorsque (a) les Billets émis par Headout reflètent une date, une heure ou une option différente de celle que Vous avez sélectionnée ; (b) les billets sont retardés ou ne sont pas livrés à temps en raison d'une erreur de la part de Headout ; ou (c) les billets ne fonctionnent pas sur place en raison d'un problème technique ou de traitement lié à Headout.",
							"Si l'un des problèmes susmentionnés survient uniquement en raison d'une erreur de Headout, nous émettrons rapidement des billets corrigés ou, si les billets corrigés ne peuvent être fournis à temps, nous Vous rembourserons l'intégralité du montant de la réservation.",
							"La Garantie des Billets ne s'applique pas lorsque (a) Vous avez choisi la mauvaise date, le mauvais horaire ou la mauvaise option de billet ; (b) le billet ne fonctionne pas en raison des systèmes techniques du lieu, des défaillances du système d'entrée ou de problèmes de matériel de numérisation indépendants de notre volonté ; ou (c) des retards ou non-livraison dus à vos paramètres d'e-mail, à des informations de contact incorrectes.",
						],
					},
					"Garantie d'Assistance : Headout offre une assistance 24/7 en plusieurs langues avant, pendant et après votre Expérience. Vous pouvez nous joindre par chat, téléphone ou e-mail, et Headout fera des efforts raisonnables pour résoudre votre requête le plus rapidement possible.",
					{
						text: "Demande d'Indemnisation dans le cadre de Headout Promise :",
						subItems: [
							"Pour bénéficier des avantages de Headout Promise, Vous devez (a) contacter l'Assistance Headout dans les 24 heures suivant le problème ; (b) fournir des informations précises sur les réservations ; et (c) fournir des détails/preuves raisonnables (tels que des captures d'écran, une preuve de rejet du site, une communication avec le partenaire, etc.).",
							"L'absence de déclaration dans les délais requis peut limiter ou annuler les avantages liés à l'éligibilité.",
						],
					},
					{
						text: 'Limites de Remboursement :',
						subItems: [
							'Seul le montant payé au moment de la Réservation sera remboursé dans le cadre de Headout Promise.',
							"Cela ne couvre pas (a) les frais accessoires ou imprévus (frais de déplacement, hébergement, nourriture, etc.) ; (b) les pertes personnelles, les blessures ou les dommages survenus au cours de l'expérience ; ou (c) les pertes résultant d'une erreur du/de la client·e (coordonnées incorrectes, arrivée tardive, absence).",
						],
					},
					"Mécanisme de remboursement : Par défaut, Headout traite le remboursement vers la source de paiement d'origine. Cependant, dans le cas où la source originale de paiement n'est pas disponible, Vous pouvez choisir de recevoir le remboursement sous la forme de Crédits Headout sur votre Compte Headout qui peuvent être utilisés pour effectuer toute réservation future sur Headout. Ces Crédits Headout ne sont ni cessibles, ni remboursables, ni échangeables contre de l'argent. Les remboursements seront effectués dans les délais prévus. Le temps de réflexion réel peut varier en fonction de votre banque ou de votre prestataire de paiement.",
					{
						text: "Réserve de droits : Headout peut ajouter, modifier, suspendre ou retirer Headout Promise (ou toute partie de celle-ci) à tout moment, sans préavis ni responsabilité. En cas de suspicion de mauvaise utilisation, d'abus, d'activité frauduleuse ou de violation des présentes Conditions, Headout peut :",
						subItems: [
							'refuser les avantages prévus dans le cadre de Headout Promise,',
							'annuler la réservation, et/ou',
							"suspendre l'éligibilité aux futures prestations du programme.",
						],
					},
					"Tous les autres termes de la Politique d'annulation et de la Politique de confidentialité s'appliquent.",
				],
			},
			{
				title: 'Paiements',
				items: [
					"Lorsque vous effectuez une Réservation, Headout recueille Vos informations de paiement et traite le paiement pour s'assurer que le prix payé par Vous pour la Réservation est transféré et déposé sur le compte du Fournisseur, après la déduction des frais de Headout, le cas échéant. Ce faisant, Headout dispose de la responsabilité limitée de collecter le paiement de l'Utilisateur et de le transférer au Fournisseur. Le paiement intégral est exigé pour effectuer ou confirmer une Réservation, sauf indication contraire.",
					"La valeur de la Réservation peut être soumise à des droits, des frais de transactions étrangères, des frais de change ou à d'autres frais applicables dans votre pays de résidence. Votre banque ou la société émettrice de Votre carte de paiement peut convertir le paiement en devise locale (de Votre pays de résidence) et peut facturer des frais, ce qui entraîne des différences entre le montant affiché sur l'Annonce et le montant final qui Vous est facturé. Headout Vous recommande de contacter votre banque ou la société émettrice de Votre carte si vous avez des questions concernant la conversion de devises ou les frais applicables.",
					"Les Utilisateurs enregistrés de Headout peuvent utiliser les Crédits Headout pour des réservations futures. Les Crédits Headout ne sont pas transférables et ne peuvent être remboursés ou échangés contre de l'argent. Headout se réserve le droit de modifier les conditions d'utilisation des Crédits Headout, y compris, mais sans s'y limiter, la valeur, l'utilisation et la validité, sans préavis ni intimation. Si Headout découvre que vous utilisez abusivement ses Crédits dans l'intention de lui causer une perte illégitime et un gain pour Vous-même, Headout aura tous les droits de prendre les mesures appropriées, y compris, mais sans s'y limiter, l'annulation des Crédits Headout et la désactivation du Compte Headout.",
					"Headout, en tant que place de marché en ligne, ne peut pas émettre de facture fiscale pour la Réservation effectuée par un Utilisateur. Toutefois, sur demande écrite de l'Utilisateur, Headout peut délivrer un reçu de paiement pour une réservation effectuée. Ce reçu comprendra des informations détaillées, notamment le montant payé, les éventuels Crédits Headout appliqués, le nom du participant et les détails de la visite. L'Utilisateur peut demander un reçu en contactant support@headout.com ; Headout s'efforcera alors de le délivrer dans les vingt-quatre (24) heures suivant la réception de la demande. Headout se réserve le droit de déterminer le format et le contenu du reçu à sa seule discrétion.",
				],
			},
			{
				title: 'Annulations et Modifications de Réservations',
				items: [
					"Une fois qu'une Réservation est effectuée, Vous ne pouvez pas la modifier ni l'annuler avec un Remboursement, sauf indication contraire dans l'Annonce ou dans les Conditions du Fournisseur ou dans toute autre condition applicable à cette Annonce.",
					"Toutes les questions relatives à l'annulation et à la modification des Réservations sont décidées et/ou déterminées par le Fournisseur et/ou Headout (selon le cas). Étant donné que l'achat de l'Expérience est un contrat entre Vous et le Fournisseur, Headout n'encadre pas les conditions relatives à l'Expérience, y compris, mais sans s'y limiter, les conditions d'annulation/modification y afférentes, sauf accord contraire entre Headout et le Fournisseur concerné.",
					"Sous réserve des conditions d'annulation/modification énoncées dans l'Annonce ou les Conditions du Fournisseur ou toute autre condition applicable à l'Annonce, Vous pouvez : (i) choisir d'annuler ou de modifier une Réservation ; ou (ii) contacter Headout aux coordonnées spécifiées dans la Confirmation de Réservation pour se renseigner sur les options disponibles pour l'annulation/modification d'une Réservation. Headout peut, à la réception d'une telle demande, si nécessaire, contacter le Fournisseur concerné et obtenir des informations ou demander une confirmation avant l'annulation/modification d'une Réservation.",
					"Si une Réservation a été annulée/modifiée par Vous conformément aux conditions mentionnées dans le présent document et conformément aux conditions d'annulation du Fournisseur, Headout vous remboursera le montant applicable, sous réserve de la réception du montant du Remboursement par le Fournisseur. Headout précise qu'en aucun cas, Headout ne vous versera le montant du Remboursement avant de l'avoir reçu du Fournisseur. Une fois que Headout aura reçu le montant du Remboursement de la part du Fournisseur, Headout s'efforcera d'envoyer le Remboursement dans les sept (7) jours suivant la réception du Remboursement par le Fournisseur. Par défaut, Headout traite le Montant du Remboursement à la source de paiement d'origine. Toutefois, si la source de paiement initiale n'est pas disponible, Vous pouvez choisir de recevoir le Remboursement sous la forme de Crédits Headout sur le Compte Headout de l'Utilisateur. Ces Crédits Headout ne sont ni cessibles, ni remboursables, ni échangeables contre de l'argent. Comme indiqué précédemment, les Crédits Headout ne peuvent pas être utilisés partiellement pour une Réservation. Headout se réserve le droit de modifier les conditions d'utilisation des Crédits Headout, y compris, mais sans s'y limiter, la valeur, l'utilisation et la validité, sans préavis ni intimation.",
					"Si Vous effectuez une Réservation à l'aide d'un code promotionnel, ou si vous acceptez une réduction ou un prix promotionnel au cours de la procédure d'enregistrement, Vous pouvez invalider Votre réduction ou prix promotionnel en annulant/modifiant Votre Réservation. Headout Vous remboursera après avoir ajusté la réduction ou l'offre spéciale dont Vous avez bénéficié au moment de la Réservation.",
					"Aucun Remboursement n'est possible une fois qu'une Expérience a commencé, ou en ce qui concerne le forfait d'une Expérience, l'hébergement, les repas ou tout autre service que Vous avez commencé à utiliser.",
					"Un Fournisseur peut apporter des modifications à une Réservation après votre achat, y compris, mais sans s'y limiter, la date, le prix, les inclusions, la couverture, les conditions d'âge, et/ou toute autre caractéristique et/ou condition de l'Expérience. La société Headout s'efforcera de vous communiquer ces changements le plus tôt possible, dès qu'elle en aura connaissance. Vos droits concernant ces changements vis-à-vis du Fournisseur sont régis par les Conditions du Fournisseur. Headout ne sera pas tenu responsable envers Vous ou toute autre personne des pertes, dépenses, coûts, dommages ou blessures découlant de ces changements apportés à la réservation.",
					"Suite à ce(s) changement(s), si le Fournisseur annule la Réservation ou Vous permet d'annuler la Réservation, Headout s'efforcera de traiter le Montant du Remboursement reçu du Fournisseur dans les sept (7) jours suivant la réception dudit montant de la part du Fournisseur. Si le Fournisseur Vous permet de modifier la Réservation conformément aux changements, toute information que Nous recevrons à ce sujet Vous sera communiquée dès que Nous en aurons connaissance. Headout ne sera pas responsable envers Vous ou toute autre personne des pertes, dépenses, coûts ou dommages découlant de ou concernant (i) votre incapacité à modifier la Réservation, (ii) le manquement du Fournisseur à communiquer sur la modification de la Réservation avec nous ou Vous, ou (iii) les Services du Fournisseur utilisés conformément à la modification de la Réservation.",
					"Nous pouvons décider, à notre seule discrétion, qu'il est nécessaire ou souhaitable pour la protection de nos intérêts, des intérêts du Fournisseur et/ou de Vos intérêts, de retirer nos services, ce qui entraîne une dérogation à la politique d'annulation du Fournisseur. Nous pouvons également décider, à notre seule discrétion, de Vous rembourser tout ou partie des montants qui Vous ont été facturés. Vous acceptez que Nous ne sommes pas responsables de ces annulations ou remboursements.",
					"En cas d'annulation d'une Réservation, Vous acceptez et comprenez que Headout ne sera tenu de procéder au remboursement du montant de la Réservation qu'après avoir reçu ce Remboursement de la part du Fournisseur. Vous acceptez également que toutes les responsabilités à l'égard d'une Réservation soient imputables au Fournisseur. Headout n'assumera aucune autre responsabilité de quelque nature que ce soit, y compris, mais sans s'y limiter, pour toute perte fortuite que Vous subiriez.",
					'Pour éviter toute ambiguïté, dans le cas où Votre réservation comprend des Services Headout Supplémentaires qui sont fournis directement par Headout et non par le Fournisseur, Headout sera seul responsable de la détermination et du traitement de tout remboursement attribuable à ces Services Headout Supplémentaires, conformément aux conditions applicables.',
				],
			},
			{
				title: 'Votre Responsabilité et Votre Acceptation du Risque',
				items: [
					"Vous êtes responsable de vos actes et omissions, mais également des actes et omissions de toute personne participant à l'Expérience. Par exemple, cela signifie que : (i) Vous êtes responsable de laisser le lieu d'une Expérience dans le même ou substantiellement le même état que celui dans lequel il se trouvait à votre arrivée ; (ii) Vous devez agir avec intégrité, traiter les autres sur le lieu de l'Expérience avec respect, toujours respecter toutes les lois applicables et tous les termes ou règles qui peuvent être énoncés par le Fournisseur. Sans respect de Votre part des lois locales applicables ou des conditions fixées par le Fournisseur, ce dernier peut vous demander de quitter l'Expérience ou l'attraction, ou de prendre toute autre mesure prévue par la loi.",
					"Vous reconnaissez que les activités qui suivent la Réservation comportent des risques inhérents et acceptez par conséquent que, dans la mesure maximale autorisée par la loi applicable, vous assumiez l'intégralité des risques découlant de Votre accès et de votre utilisation de la Plateforme, de votre participation à toute Expérience, de toute autre interaction que vous avez avec d'autres personnes sur le lieu de l'Expérience ou en ligne. Cela signifie qu'il Vous incombe d'analyser et de comprendre si l'Expérience que vous avez choisie lors de la Réservation Vous convient par tous les moyens et toutes les manières. Par exemple, les Expériences peuvent comporter un risque de maladie, de blessure corporelle, d'invalidité ou de décès. Vous assumez donc librement et volontairement ces risques en choisissant de participer à ces Expériences.",
				],
			},
			{
				title: 'Activités Interdites sur le Site Web',
				items: [
					"Le Contenu du Site Web et/ou les Services Headout Supplémentaires, ainsi que l'infrastructure utilisée pour les fournir, nous appartiennent ou nous sont accordés en vertu d'une licence valide. Vous acceptez de ne pas modifier, copier, distribuer, transmettre, afficher, exécuter, reproduire, publier, concéder sous licence, créer des œuvres dérivées, transférer, vendre ou revendre tout Contenu du Site Web et/ou les Services Supplémentaires Headout, ou tout produit ou service obtenu à partir ou via le Site Web. Toute autre utilisation du Contenu du Site Web, des produits et/ou des services nécessite l'autorisation écrite préalable de Headout.",
					{
						text: "En outre, vous acceptez de ne pas aider ou permettre à d'autres :",
						subItems: [
							"d'utiliser le Site Web ou son Contenu à des fins commerciales ou illégales ;",
							"d'accéder à tout Contenu du Site Web, de le surveiller ou de le copier à l'aide d'un robot ; d'accéder, extraire, indexer, récupérer ou utiliser de quelque manière que ce soit le Site Web ou tout Contenu du Site Web à quelque fin que ce soit sans notre autorisation écrite expresse, que ce soit à l'aide d'un robot, d'un scraper ou de tout autre moyen automatisé ou manuel ;",
							"de violer les restrictions applicables au Site Web ou de contourner les autres mesures employées pour empêcher ou limiter l'accès au Site Web ;",
							'de prendre des mesures qui imposent ou peuvent imposer, à notre discrétion, une charge déraisonnable ou disproportionnée sur notre infrastructure ou qui imposent un trafic excessif sur le Site Web ;',
							"d'« encadrer », « refléter » ou incorporer de quelque manière que ce soit toute partie du Site Web dans un autre site web sans notre autorisation écrite préalable ;",
							'de tenter de modifier, traduire, adapter, éditer, décompiler, désassembler ou désosser tout logiciel associé au Site Web ;',
							"d'utiliser le Site pour menacer, traquer, frauder, inciter, harceler ou préconiser le harcèlement d'une autre personne, ou interférer de toute autre manière avec l'utilisation du site web par un autre utilisateur ;",
							"d'utiliser le Site pour promouvoir le sectarisme ou la discrimination à l'encontre de populations protégées ;",
							"d'utiliser le Site Web pour violer les droits d'un tiers, y compris tout abus de confiance, droit d'auteur, marque, brevet, secret commercial, droit moral, droit à la vie privée, droit de publicité ou tout autre droit de propriété intellectuelle ou droit de propriété ;",
							"d'utiliser le Site Web pour soumettre ou transmettre de la pornographie ou des contenus illégaux ;",
							"d'utiliser le Site Web pour solliciter des informations personnelles auprès de mineurs, ou pour nuire ou menacer de nuire à toute personne, y compris les mineurs ;",
							"de tenter d'obtenir un accès non autorisé au Site Web, aux comptes utilisateurs, aux systèmes informatiques ou aux réseaux connectés au site par le biais d'un piratage, d'une extraction de mot de passe ou de tout autre moyen ;",
							"d'utiliser le Site Web pour transmettre des virus informatiques, des vers, des défauts, des chevaux de Troie ou d'autres éléments de nature destructive ;",
							"d'utiliser un dispositif, un logiciel ou une routine qui interfère ou qui tente d'interférer avec le bon fonctionnement du Site ;",
							"d'utiliser le Site Web pour violer la sécurité d'un réseau informatique, craquer des mots de passe ou des codes de cryptage de sécurité ;",
							'de perturber ou interférer avec la sécurité du Site Web ou lui porter préjudice de toute autre manière ;',
							"de supprimer, contourner, désactiver, endommager ou interférer de toute autre manière avec les fonctions de sécurité du Site Web, les fonctions qui empêchent ou restreignent l'utilisation ou la copie du contenu du Site, ou les fonctions qui imposent des limites à l'utilisation du site web ;",
							"de publier sur le Site Web un contenu qui viole ou est spécifiquement interdit par les lois des États-Unis d'Amérique ou les lois locales du pays à partir duquel on accède au Site Web.",
						],
					},
				],
			},
			{
				title: 'Activités frauduleuses',
				items: [
					"Nous appliquons une politique de tolérance zéro à l'égard de toute activité frauduleuse. Dans certains cas, lorsque Nous soupçonnons l'existence d'une transaction frauduleuse, Nous pouvons Vous contacter pour vous demander des informations complémentaires afin de vérifier la légitimité de Votre Réservation et de nous assurer qu'elle n'est pas associée à des activités frauduleuses. Si Vous choisissez de ne pas fournir les informations demandées, nous nous réservons le droit d'annuler Votre Réservation. Veuillez noter que ces actions sont strictement dans l'intérêt de tous les utilisateurs ainsi que des Fournisseurs et que Headout ne sera pas responsable de ces annulations.",
					"Les fraudeurs peuvent utiliser différentes techniques d'hameçonnage pour obtenir des informations personnelles et confidentielles, y compris les données de paiement des particuliers, dans l'intention de les escroquer. Ces techniques d'hameçonnage peuvent impliquer la création de faux sites web, de faux messages, de faux e-mails, etc. Nous vous conseillons vivement de rester vigilant et informé sur ces méthodes d'hameçonnage. Si Vous rencontrez ou êtes victime de telles tentatives d'hameçonnage au nom de Headout, nous Vous demandons de signaler rapidement ces activités à orm@headout.com. Nous Vous encourageons également à signaler immédiatement de telles transactions à votre banque ou à toute autre autorité compétente conformément à la législation en vigueur.",
				],
			},
			{
				title: 'Communications électroniques',
				items: [
					"Lorsque Vous utilisez le Site Web de Headout ou que Vous nous envoyez des courriels, des messages texte et d'autres communications à partir de votre ordinateur ou de votre appareil mobile, Vous communiquez avec nous par voie électronique et acceptez que nous puissions communiquer avec vous de diverses manières, par exemple par courriel, par des avis push in-app ou en affichant des avis et des messages sur le Site Web.",
					'Vous pouvez vous désabonner des courriers électroniques liés au marketing en en faisant la demande sur support@headout.com. Toute demande de ce type sera traitée dans les sept (7) jours ouvrables suivant la réception de la demande. Cependant, Headout peut continuer à vous envoyer des messages non marketing, tels que des messages relatifs à des réservations à venir.',
					"Vous vous engagez à indemniser Headout contre toute perte, dépense, coût, dommage ou préjudice résultant de ou lié à toute action entreprise par une autorité de régulation des télécommunications locale ou toute autre autorité, en raison d'une plainte erronée déposée par l'Utilisateur concernant les communications mentionnées ci-dessus, ou en raison de coordonnées incorrectes fournies par l'Utilisateur, quelle qu'en soit la raison.",
				],
			},
			{
				title: 'Contenu',
				items: [
					"Vous et d'autres utilisateurs du Site Web pouvez afficher ou soumettre du Contenu Utilisateur à Headout ou sur son Site Web. Nous pouvons utiliser ce Contenu Utilisateur de différentes manières, notamment en l'affichant sur le Site Web, en le reformatant, en le traduisant dans d'autres langues, en l'éditant pour des raisons de clarté et de grammaire, en l'incorporant dans des publicités et d'autres œuvres, en créant des œuvres dérivées à partir de ce contenu, en le promouvant et en le distribuant. Vous acceptez également que Headout puisse Vous contacter pour publier des avis et/ou réaliser des vidéos ou prendre des photos des Expériences que vous avez réservées et/ou des Services Headout dont Vous avez bénéficié, ce qui est entièrement facultatif. Si Vous acceptez de partager ce Contenu Utilisateur avec Headout, Headout disposera alors du droit illimité d'utiliser, de réaffecter ou de reproduire ce Contenu Utilisateur sur sa Plateforme. Headout ne Vous versera aucune contrepartie pour ce Contenu Utilisateur.",
					"En soumettant du Contenu Utilisateur, Vous accordez à Headout et à ses filiales et/ou affiliés un droit mondial, non exclusif, libre de redevances, entièrement payé, perpétuel, transférable, irrévocable et entièrement sous-licenciable pour (a) utiliser, reproduire, modifier, adapter, traduire, distribuer, publier, créer des œuvres dérivées, afficher et exécuter publiquement ce Contenu Utilisateur dans le monde entier, sur tout support, existant ou futur, à toute fin ; et (b) utiliser le nom que Vous soumettez en relation avec ce Contenu Utilisateur. Vous reconnaissez que Headout peut choisir d'attribuer votre Contenu Utilisateur à sa discrétion. Vous reconnaissez et acceptez que le Contenu Utilisateur est non confidentiel et non exclusif. S'il est établi que Vous conservez des droits moraux (y compris des droits d'attribution ou d'intégrité) sur le Contenu Utilisateur, vous déclarez par la présente que (a) Vous n'exigez pas qu'une quelconque information d'identification personnelle soit utilisée en rapport avec le Contenu Utilisateur, ou toute œuvre dérivée, mise à niveau ou mise à jour de celui-ci ; (b) Vous n'avez aucune objection à la publication, l'utilisation, la modification, la suppression et l'exploitation du contenu utilisateur par Headout ou ses licenciés, successeurs et ayants droit ; (c) Vous renoncez à jamais et acceptez de ne pas revendiquer ou faire valoir un quelconque droit à tous les droits moraux d'un auteur sur le Contenu Utilisateur ; et (d) Vous libérez à jamais Headout, ainsi que ses licenciés, successeurs et ayants droit, de toute réclamation que Vous pourriez autrement faire valoir à l'encontre de Headout en vertu de ces droits moraux.",
					"Le Site contient également des forums interactifs dont Vous êtes seul responsable de l'utilisation que vous en faites. Vous acceptez d'utiliser ces forums interactifs à Vos propres risques. En utilisant ces forums interactifs, Vous acceptez expressément de ne pas publier, télécharger, transmettre, distribuer, stocker, créer ou publier de toute autre manière par l'intermédiaire du Site Web tout Contenu Utilisateur qui comprend ou inclut :",
					{
						text: 'Les contenus interdits sont les suivants :',
						subItems: [
							'du contenu illégal, diffamatoire, obscène, pornographique, indécent, lubrique, suggestif, harcelant, menaçant, portant atteinte à la vie privée ou aux droits de publicité, abusif, provocateur, frauduleux ou autrement répréhensible',
							"du contenu qui constituerait, encouragerait ou fournirait des instructions en vue d'une infraction pénale, violerait les droits de toute partie, ou créerait autrement une responsabilité ou violerait toute loi applicable",
							"du contenu susceptible d'enfreindre un brevet, une marque, un secret commercial, un droit d'auteur ou tout autre droit intellectuel ou de propriété d'une partie",
							"du contenu qui usurpe l'identité d'une personne ou d'une entité ou qui représente faussement votre affiliation avec une personne ou une entité, y compris Headout",
							"les informations privées d'un tiers, y compris, sans s'y limiter, le nom, l'adresse, le numéro de téléphone, l'adresse électronique et le numéro de carte de crédit",
							"des virus, des données corrompues ou d'autres fichiers nuisibles, perturbateurs ou destructeurs",
							'du contenu sans rapport avec le sujet de la ou des zones interactives dans lesquelles ce contenu utilisateur est publié',
							"du contenu ou des liens vers du contenu qui, à la seule discrétion de Headout (i) viole les sous-sections précédentes de la présente, (ii) est répréhensible, (iii) restreint ou empêche toute autre personne d'utiliser ou de profiter des zones interactives ou du Site Web, et/ou (iv) peut exposer Headout, ses affiliés ou les utilisateurs du Site Web à un préjudice ou à une responsabilité de quelque type que ce soit.",
						],
					},
					"Vous êtes seul responsable du Contenu Utilisateur que Vous soumettez. Vous assumez tous les risques associés à ce Contenu Utilisateur, y compris le fait que quiconque se fie à son exactitude, à son exhaustivité ou à son utilité, ou toute divulgation par Vous d'informations contenues dans ce Contenu Utilisateur qui vous rendent personnellement identifiable. Vous déclarez que Vous êtes propriétaire ou que Vous disposez des autorisations nécessaires pour utiliser et autoriser l'utilisation de ce Contenu Utilisateur tel que décrit dans le présent document. Vous ne pouvez pas laisser entendre que ce Contenu Utilisateur est, de quelque façon que ce soit, commandité ou approuvé par Headout.",
					"L'Utilisateur est seul responsable de tout Contenu Utilisateur publié, stocké ou téléchargé sur la Plateforme, ou de toute perte ou dommage qui en résulterait. L'Utilisateur s'engage à ne pas publier de Contenu Utilisateur susceptible de constituer une diffamation, une calomnie, une omission, un mensonge, une obscénité, une pornographie, un blasphème ou d'enfreindre la loi de quelque manière que ce soit. Dans le cas où Headout serait déclaré responsable par un tribunal ou une autorité gouvernementale pour tout Contenu Utilisateur publié par Vous sur le Site Web, vous acceptez d'indemniser Headout contre toute perte et/ou dommage subi par Headout.",
					"Headout peut filtrer, éditer ou surveiller le Contenu Utilisateur. Headout se réserve le droit, à sa discrétion absolue, de supprimer, filtrer, traduire ou éditer sans préavis tout Contenu Utilisateur à tout moment et pour quelque raison que ce soit, et/ou de faire exécuter ces actions par des tiers en son nom. Vous êtes seul responsable de la création de copies de sauvegarde et de remplacements de Votre Contenu Utilisateur à Vos seuls frais et dépens. Headout n'a aucune obligation de conserver ou de Vous fournir des copies de votre Contenu Utilisateur.",
					"Si un Utilisateur identifie sur la Plateforme du Contenu illégal ou qui contrevient aux lois applicables, il peut soumettre une plainte écrite à legal@headout.com. Dès réception d'une telle plainte, Headout s'efforcera d'examiner et de traiter le problème dans un délai de 3 jours ouvrables. Headout informera le plaignant de sa décision dans le même délai. Headout se réserve le droit de prendre toute mesure qu'il juge appropriée, y compris, mais sans s'y limiter, la suppression ou la modification du contenu signalé.",
					"Si un Utilisateur est affecté par une action de modération de contenu prise par Headout, il peut soulever un litige en soumettant une demande écrite à legal@headout.com dans un délai de six (6) mois à compter de la date de cette action. Headout examinera la demande et communiquera sa décision à l'Utilisateur. Si l'Utilisateur est insatisfait de la décision de Headout, il peut recourir à des mécanismes de résolution de conflit extrajudiciaires, tels qu'ils peuvent être prévus par la législation applicable.",
					"Toute utilisation par Vous des forums interactifs ou d'autres parties du Site Web en violation de ce qui précède constitue une violation des présentes Conditions d'utilisation et peut entraîner, entre autres, la résiliation ou la suspension de Vos droits d'utilisation des Forums interactifs, du Site Web et/ou la fermeture de votre Compte Headout.",
				],
			},
			{
				title: 'Liens vers des sites Web tiers',
				items: [
					"Le Site Web peut contenir des hyperliens vers des Sites Web Tiers. Ces hyperliens Vous sont fournis à titre de référence uniquement. Leur présence sur le Site ne signifie pas que Headout approuve le contenu de ces sites Web tiers ni qu'elle est associée à leurs exploitants. Nous ne contrôlons pas les Sites Web de tiers et ne sommes pas responsables de leur contenu, ni des pratiques de confidentialité ou autres de ceux qui les possèdent et les exploitent. Si l'Utilisateur accède à ces liens, il le fait à ses propres risques et Headout ne peut être tenu responsable en cas de perte ou de dommage résultant de l'accès à ces liens et du partage volontaire d'informations personnelles sur ces sites. Les Utilisateurs seront liés par les conditions d'utilisation et la politique de confidentialité de ces Sites Web Tiers ; il leur est donc conseillé de les consulter. Il est de Votre seule responsabilité de Vous assurer que les hyperliens que Vous sélectionnez et/ou les logiciels que vous téléchargez à partir de ces Sites Web Tiers sont exempts de virus.",
					'Dans certains cas, il peut Vous être demandé sur un Site Web Tiers si Vous souhaitez lier votre profil à la Plateforme Headout. Ce choix est totalement facultatif. Si Vous décidez de lier vos profils, puis décidez par la suite de désactiver ces liens, Vous devrez contacter le Site Web Tiers concerné.',
				],
			},
			{
				title: "Conformité à la Loi Américaine sur le Droit D'Auteur Numérique",
				items: [
					"Si Vous pensez que Votre travail a été copié sur notre Site Web ou sur l'un de nos autres systèmes ou réseaux d'une manière qui constitue une violation des droits d'auteur, veuillez nous écrire à l'adresse IP@headout.com. Lors de l'envoi d'un avis de violation présumée, veuillez fournir les informations suivantes à Headout :",
					{
						text: 'Votre avis doit comprendre',
						subItems: [
							"une signature électronique ou physique de la personne autorisée à agir au nom du titulaire du droit d'auteur",
							"une description de l'œuvre protégée par des droits d'auteur dont Vous prétendez qu'elle a été violée",
							"une description de l'endroit où le matériel que Vous affirmez être en infraction se trouve sur le Site Web",
							'votre adresse, votre numéro de téléphone et votre adresse e-mail',
							"une déclaration de Votre part indiquant que Vous pensez de bonne foi que l'utilisation présumée n'est pas autorisée par le détenteur des droits d'auteur, son agent ou la loi",
							"une déclaration de Votre part, sous peine de parjure, selon laquelle les informations présentes dans votre notification sont exactes et que Vous êtes le détenteur des droits d'auteur ou autorisé à agir au nom du détenteur des droits d'auteur.",
						],
					},
					"Headout ne répondra qu'aux avis qui respectent en grande partie les exigences susmentionnées. Nous examinerons Votre demande et vous en informerons par le moyen de contact que Vous avez utilisé pour nous déposer votre demande.",
					'Pour vous assurer que votre notification est conforme aux exigences du Digital Millennium Copyright Act, veuillez consulter 17 U.S.C. § 512(c)(3).',
				],
			},
			{
				title: 'Clause de Non-Responsabilité et Limitation de Responsabilité',
				items: [
					"NOUS FOURNISSONS LA PLATEFORME ET TOUT LE CONTENU DU SITE WEB « EN L'ÉTAT » SANS GARANTIE D'AUCUNE SORTE ET NOUS DÉCLINONS TOUTE GARANTIE, EXPRESSE OU IMPLICITE. PAR EXEMPLE : (I) NOUS N'APPROUVONS NI NE GARANTISSONS L'EXISTENCE, LA CONDUITE, LA PERFORMANCE, LA SÉCURITÉ, LA QUALITÉ, LA LÉGALITÉ OU L'ADÉQUATION D'UN FOURNISSEUR, D'UNE LISTE OU D'UNE EXPÉRIENCE ; (II) NOUS NE GARANTISSONS PAS LA PERFORMANCE OU LA NON-INTERRUPTION DU SITE WEB ; ET (III) NOUS NE GARANTISSONS PAS QUE LES VÉRIFICATIONS, LES CONTRÔLES D'IDENTITÉ OU D'ANTÉCÉDENTS EFFECTUÉS SUR LES LISTINGS OU LES FOURNISSEURS (LE CAS ÉCHÉANT) PERMETTRONT D'IDENTIFIER DES COMPORTEMENTS RÉPRÉHENSIBLES PASSÉS OU DE PRÉVENIR DES COMPORTEMENTS RÉPRÉHENSIBLES FUTURS. LES CLAUSES DE NON-RESPONSABILITÉ FIGURANT DANS LES PRÉSENTES CONDITIONS D'UTILISATION S'APPLIQUENT DANS TOUTE LA MESURE PERMISE PAR LA LOI. SI VOUS AVEZ DES DROITS OU DES GARANTIES STATUTAIRES QUE NOUS NE POUVONS PAS EXCLURE, LA DURÉE DE CES DROITS OU GARANTIES STATUTAIRES SERA LIMITÉE DANS TOUTE LA MESURE PERMISE PAR LA LOI.",
					"NONOBSTANT LES DISPOSITIONS DES PRÉSENTES, HEADOUT NE SERA EN AUCUN CAS RESPONSABLE ENVERS VOUS OU TOUTE AUTRE PARTIE DES DOMMAGES CONSÉCUTIFS, INDIRECTS, EXEMPLAIRES, SPÉCIAUX OU PUNITIFS, QU'ILS RÉSULTENT D'UNE RUPTURE DE CONTRAT, D'UN DÉLIT CIVIL (Y COMPRIS LA NÉGLIGENCE) OU AUTRE, QUE CES DOMMAGES AIENT ÉTÉ PRÉVISIBLES OU NON ET QUE HEADOUT AIT ÉTÉ AVISÉ OU NON DE LA POSSIBILITÉ DE TELS DOMMAGES.",
					"EN VERTU DES PRÉSENTES CONDITIONS D'UTILISATION, LA RESPONSABILITÉ TOTALE DE HEADOUT NE SAURAIT DÉPASSER LE MONTANT QUE VOUS AVEZ PAYÉ À HEADOUT EN LIEN AVEC LA RÉSERVATION FAISANT L'OBJET D'UNE RÉCLAMATION EN VERTU DES PRÉSENTES. LES CLAUSES DE NON-RESPONSABILITÉ ET DE LIMITATION DE CETTE CLAUSE S'APPLIQUERONT INDÉPENDAMMENT DE TOUTE DÉFAILLANCE DU BUT ESSENTIEL DE TOUT RECOURS LIMITÉ ET DANS LA MESURE MAXIMALE PERMISE PAR LA LOI APPLICABLE.",
				],
			},
			{
				title: 'Force Majeure',
				items: [
					"L'Utilisateur accepte qu'il puisse exister certaines circonstances exceptionnelles dans lesquelles Headout et/ou le Fournisseur pourraient se trouver dans l'impossibilité d'honorer les Réservations confirmées ou de prester les Services du Fournisseur et/ou de Headout pour diverses raisons telles qu'un cas de force majeure, une pandémie, une épidémie, des impératifs commerciaux, des conflits sociaux, une insolvabilité, des décisions gouvernementales, des activités terroristes, des problèmes opérationnels et techniques, ou toute autre raison indépendante de la volonté de Headout et/ou du Fournisseur.",
					"L'Utilisateur comprend et accepte que Headout, en tant que simple place de marché, dans le cas où la Réservation a été effectuée, ne peut être tenu pour responsable de toute circonstance de Force majeure conduisant à l'annulation d'une Réservation. Cependant, si Headout a connaissance à l'avance d'un tel scénario qui peut conduire à l'annulation ou au refus de Réservations, il aura une responsabilité limitée pour rembourser le montant de cette réservation après déduction des frais requis et applicables s'ils sont remboursés par le Fournisseur concerné.",
					"L'Utilisateur accepte en outre que si la Réservation n'est pas confirmée pour des raisons techniques (comme un temps d'arrêt du réseau, un problème avec un serveur tiers, un problème avec une passerelle de paiement/banque, etc.) ou tout autre problème similaire, Headout aura la responsabilité limitée de rembourser le montant de la Réservation, le cas échéant, reçu de la part de l'Utilisateur. L'Utilisateur accepte également de décharger Headout de toute responsabilité une fois le Remboursement effectué.",
					"En cas de dommages indirects, punitifs, accessoires, spéciaux ou consécutifs, Headout n'en sera pas responsable et l'Utilisateur ne pourra pas poursuivre Headout pour le recouvrement de telles pertes.",
				],
			},
			{
				title: 'Indemnisation',
				items: [
					"Vous vous engagez à indemniser, défendre et tenir Headout ainsi que ses employés, dirigeants, agents et Fournisseurs à l'abri de toute action, réclamation, poursuite, procédure, demande, enquête ou accusation alléguant des coûts, pertes, responsabilités, dommages, amendes, jugements, frais ou dépenses (y compris les frais d'avocat raisonnables et les frais de justice) découlant de (i) votre violation des présentes Conditions d'utilisation ou des Conditions du Fournisseur ; (ii) votre manquement à respecter la législation applicable en lien avec l'utilisation du Site Web ou l'obtention des Services ; ou (iii) toute blessure personnelle, dommage matériel ou décès résultant de votre acte ou omission, que ce soit en lien avec l'utilisation du Site Web, la participation aux Expériences ou l'utilisation de l'un des Services.",
				],
			},
			{
				title: 'Dispositions Générales',
				items: [
					"Loi applicable et juridiction : les présentes Conditions d'utilisation sont régies, interprétées et appliquées conformément aux lois de l'État de New York, sans référence aux principes de conflit de lois. Chaque Partie soumet irrévocablement sa demande à la juridiction exclusive des tribunaux d'État et fédéraux de l'État de New York pour tout litige découlant de ou lié aux présentes Conditions d'utilisation.",
					"Mesures injonctives : Vous reconnaissez et acceptez qu'un manquement à certaines de vos obligations aux termes des présentes peut causer un préjudice substantiel à Headout, auquel il ne pourrait être remédié par le seul versement de dommages-intérêts. En conséquence, vous acceptez par la présente que Headout soit habilité à demander une mesure injonctive préliminaire et permanente, sans obligation de fournir une caution, dans toute juridiction où des dommages pourraient survenir, en plus de tous les autres recours qui lui sont disponibles en cas de violation.",
					"Cession ; Effet contraignant : Vous ne devez pas céder ou déléguer ces Conditions d'utilisation ou l'un de Vos droits ou devoirs en vertu de ces conditions d'utilisation sans le consentement écrit préalable de Headout, et toute prétendue cession sera nulle et sans effet. Headout peut librement céder ou déléguer cet Accord ou l'une de ses licences, droits ou obligations en vertu des présentes, à sa seule discrétion. Les présentes Conditions d'utilisation lieront et bénéficieront à Headout, à ses successeurs et ayant droits autorisés.",
					"Invalidité partielle : si une disposition des présentes Conditions d'utilisation est jugée invalide ou inapplicable par un tribunal compétent, les autres dispositions resteront néanmoins en vigueur et plein effet, et cette disposition sera modifiée de manière à réaliser l'intention initiale de la disposition dans la forme dans laquelle elle a été intégrée dans les présentes Conditions d'utilisation. Si une telle réforme n'est pas possible d'une manière exécutoire, ladite disposition sera dissociée des autres dispositions restantes, et les autres dispositions resteront en vigueur.",
					"Aucune renonciation : aucune renonciation à un terme ou à une condition des présentes conditions d'utilisation ne sera valide ni n'engagera Headout, à moins qu'elle n'ait été approuvée par écrit par un dirigeant de Headout. Le fait que Headout ne fasse pas appliquer, à tout moment, l'une des dispositions des présentes Conditions d'utilisation, ou ne demande pas à tout moment l'exécution par Vous de l'une des dispositions des présentes Conditions d'utilisation, ne pourra en aucun cas être interprété comme une renonciation actuelle ou future à ces dispositions, ni affecter de quelque manière que ce soit la capacité de Headout à faire respecter chacune de ces dispositions par la suite.",
					"Intégralité de l'accord : entre vous et Headout, les présentes Conditions d'utilisation constituent l'intégralité de l'accord et de la compréhension relatifs à l'objet des présentes et remplacent toutes les communications, représentations, discussions et accords antérieurs et contemporains relatifs à cet objet.",
					"En cas d'incohérence ou de conflit entre la version anglaise des présentes Conditions d'utilisation et toute traduction, la version anglaise prévaudra et constituera le document de référence à toutes fins.",
				],
			},
		],
	},
	PRIOR_PRIVACY_POLICY_CONTENT: {
		linkText: 'Current Privacy Policy',
		title: 'Headout: Prior Privacy Policy',
		lastUpdated: '2nd April 2025',
		sections: [
			{
				title: 'Why this Privacy Policy?',
				content: [
					{
						type: 'list',
						items: [
							{
								text: 'Headout is vigilant and committed towards the protection and management of Your Personal Information. Thus, Headout has implemented this Privacy Policy that aims to safeguard Your Personal Information.',
							},
							{
								text: 'This Policy, describes inter alia Headout\'s procedures for the collection, processing, disclosure and protection of Your Personal Information when You i.) as a user access our website www.headout.com or its mobile application ("Platform"), or ii.) as Supply Partner access https://hub.headout.com/ ("Headout Hub") or iii.) as an Affiliate Partner access https://partner.headout.com/affiliate/ ("Headout Partner Platform") or iv.) as Creator Partner access our creator site ("Creator Platform") [Platform, Supply Partner Platform, Affiliate Partner Platform and Creator Platform shall together be referred as "Headout Platform"]. This Policy also intended to guide You about Your privacy rights. Under this Policy, we have also suggested how You can contact Us in case You have any issues/doubts.',
							},
							{
								text: 'Please note that we use Your Personal Information to inter alia provide You with the service(s) available on the Headout Platform in the best possible manner, improvise the overall usage of the Headout Platform and to carry out other processing activities outlined in this Policy.',
							},
							{
								text: "This Privacy Policy shall not be applicable to third-party websites/apps that may be linked to Headout Platform. Users are requested to refer to respective third-party websites/apps' privacy policies to understand how their Personal Information will be collected and processed by such websites/apps.",
							},
							{
								text: 'This Privacy Policy shall be read along with the Terms of Use, Supply Partner Agreement, Affiliate Partner Terms and Creator Terms and all capitalized terms used, but not defined herein, shall have the respective meanings as ascribed to them in the aforesaid different terms. In case of any overlap or non-alignment in terms of interpretation, final decision shall always be taken by Headout and You shall not interpret the terms as per your own convenience.',
							},
						],
					},
				],
			},
			{
				title: 'How are You bound by the terms of this Privacy Policy?',
				content: [
					{
						type: 'list',
						items: [
							{
								text: 'By using or accessing the Headout Platform, You agree to the collection and use/processing of Personal Information in accordance with this Privacy Policy. This collection of information is necessary to provide the services on Headout Platform. In case of any doubt, reach out to us on privacy@headout.com.',
							},
						],
					},
				],
			},
			{
				title: 'Terms referred to in Privacy Policy',
				content: [
					{
						type: 'paragraph',
						items: [
							{
								text: 'For the purposes of this Privacy Policy:',
							},
						],
					},
					{
						type: 'list',
						items: [
							{
								text: 'Account means a unique account created for You on the Headout Platform to access Our service or parts of Our service.',
							},
							{
								text: 'Company (referred to as either "Headout", "the Company", "We", "Us" or "Our" in this Agreement) refers to Headout. Inc., its affiliates, subsidiaries and/or any other body corporate related to Headout.',
							},
							{
								text: 'Cookies are small files that are placed on Your computer, mobile device, or any other device by Headout Platform, containing the details of Your browsing history among its many uses.',
							},
							{
								text: 'Device means any device that can be used to access the Headout Platform such as a computer, a cellphone, or a digital tablet.',
							},
							{
								text: 'Personal Information is any information that relates to You and helps in your identification. Personal Information is shared by You while availing services available on the Headout Platform. Headout collects this from You to provide You with services available on the Headout Platform and to fulfil its different legal obligations. Please refer to pointer 5 (What type of information is collected by Headout?) for detailed information.',
							},
							{
								text: 'Privacy Policy/Policy means and includes this document and amendments that may be made to this document in future. This shall also include any other document that Headout may come up with in future around this policy.',
							},
							{
								text: 'Social Media Platforms refer to platforms like Facebook, Instagram etc. that are used to communicate with the Company in different scenarios and/or to create a login account on the Headout Platform.',
							},
							{
								text: 'Service Providers refers to the sellers/supply partners listed on Headout Platform including affiliates and other business partners.',
							},
							{
								text: 'Third Party Vendors refers to third-party companies or individuals that may be engaged by the Company for the smooth and error-free performance of the Headout Platform. These third parties may also be engaged by the Company for better facilitation of services available on the Headout Platform which includes analysing Your usage of the Headout Platform.',
							},
							{
								text: 'User refers to any person who visits/shows interest/avails any Service available on Platform',
							},
							{
								text: 'Website refers to www.headout.com',
							},
							{
								text: 'You/Your shall mean the User, Service Provider and Creator Partner',
							},
						],
					},
				],
			},
			{
				title: 'Why does Headout collect Your Personal Information?',
				content: [
					{
						type: 'list',
						items: [
							{
								text: 'The Personal Information and other related information are collected by Us to inter alia help Us provide You the services available on the Headout Platform and also to carry out other processing activities outlined in this Policy.',
							},
						],
					},
				],
			},
			{
				title: 'What type of information is collected by Headout?',
				content: [
					{
						type: 'list',
						items: [
							{
								text: 'Personal Information:',
								subItems: [
									{
										text: 'The Personal Information that We collect about You depends on various variables including but not limited to the context of Your interactions with Us, the products, services, and features that You use, Your location, and the applicable laws. The Personal Information collected by us can be divided into two heads i.e. Non-Identifiable Personal Information and Personally Identifiable Information.',
									},
									{
										text: '"Non-Identifiable Personal Information" is information that cannot be used to identify You or a person in specific. This data could also be anonymous in nature. This data includes but is not limited to aggregated data around the use of services available on the Platform, masked IP addresses etc.\n"Personally Identifiable Information" is information that is personally identifiable to You and that can be used to distinguish or trace Your identity. This information is also collected by Us in order to provide You with access to certain features of Headout Platform. This information includes but is not limited to information such as name, social security number, date and place of birth, phone number, address, email ID, payment/card details etc.',
									},
								],
							},
							{
								text: 'Automated Information:',
								subItems: [
									{
										text: 'When You access Headout Platform, some of Your information gets automatically captured. This automated information that We capture falls under the Non-Identifiable Personal Information category. Following are the broad types of information that get automatically captured:',
										bulletPoints: [
											'Device information such as the browser used for accessing the Headout Platform, the device used for accessing the Headout Platform, operating system, application version number etc.',
											'IP information is also captured when You access the Headout Platform.',
											'Behavioural information i.e. how You are accessing Headout Platform, What different sections of the Headout Platform You access, duration of Your access etc.',
											'Date and time when You access Headout Platform.',
										],
									},
									{
										text: 'All the aforesaid information captured automatically is used for the following purposes:',
										bulletPoints: [
											'To ensure the security of Our IT systems, for example, to defend against specific attacks on Our systems and to recognize attack patterns;',
											'To load balance, i.e., to distribute access to Headout Platform across several devices and to be able to offer You the fastest loading times;',
											'To understand Your demographics, interests, and behaviour so that the best services can be provided to You;',
											'in the event of specific indications of criminal offences, to enable criminal prosecution, avoidance of harm, or legal punishment;',
										],
									},
								],
							},
							{
								text: 'Cookies:',
								subItems: [
									{
										text: 'Additionally, We also use different types of cookies to track Your usage of Headout Platform and store certain information that further helps us to provide You with more personalized services. There are certain cookies that may get placed on Your Device because of Your usage of any services available on Headout Platform.',
									},
									{
										text: 'Broadly, We use two different sets of technologies under this head i.e.:',
										bulletPoints: [
											'Cookies or Browser Cookies. it is a small file that automatically gets placed on Your Device when You access Headout Platform. You can instruct Your browser to refuse all Cookies or to indicate when a cookie should be saved. In case, if You do not accept Our Cookies, You may not be able to use some parts of Headout Platform.',
											'Web Beacons. Also referred to as clear gifs, pixel tags, and single-pixel gifs that are attached in various sections of Headout Platform and Our emails that permit us to monitor and understand the activity of Users.',
										],
									},
									{
										text: 'These Cookies stored on Your Device can be "Persistent" or "Session" Cookies. Persistent Cookies are the ones that remain on Your Device even when You go offline, whereas, Session Cookies are automatically deleted as soon as You close Your web browser.',
									},
									{
										text: 'We use both Session and Persistent Cookies for the purposes set out below:',
										bulletPoints: [
											'Necessary / Essential Cookies\nType: Session Cookies\nPurpose: These Cookies are essential for You to access different sections of the Headout Platform and if these are not allowed You may not be able to access the services available on the Headout Platform. These cookies further help us to authenticate Your identity and prevent any sort of fraudulent activity on the Headout Platform.',
											'Cookies Policy / Notice Acceptance Cookies\nType: Persistent Cookies\nPurpose: These Cookies identify if You have accepted the use of Cookies.',
											'Functionality Cookies\nType: Persistent Cookies\nPurpose: These Cookies allow us to remember choices You make when You use the Headout Platform, such as remembering Your login details or language preference. The larger purpose of these Cookies is to provide You with a more personalized experience every time You use the Headout Platform.',
										],
									},
								],
							},
						],
					},
				],
			},
			{
				title: 'For what do We use Your Personal Information and with whom do We share it?',
				content: [
					{
						type: 'list',
						items: [
							{
								text: 'Your Personal Information collected while You access Headout Platform is used only for lawful purposes and with an aim to provide You the services. We do not sell or rent this information to anyone nor do We share Your information with any third party, unless otherwise provided under the applicable law and specified in this Privacy Policy and/or other than as necessary to fulfill Your request. In case, any of Your information is shared with a third-party in compliance with this Privacy Policy and if they process any of such information, the same will be done in accordance to their respective privacy policies. We request You to refer to the privacy policies of such respective third parties on a pro-active basis.',
							},
							{
								text: 'The Personal Information collected from You is used in the following manner:',
								subItems: [
									{
										text: "For booking purposes: We use Your Personal Information, which may include Your and Your fellow travellers' name, email ID, payment details etc., to ensure that all bookings made on Headout Platform are concluded and enjoyed in satisfactory manner.",
									},
									{
										text: 'For marketing purposes: We do run marketing and promotional campaigns along with the Service Providers and/or any other third parties and We may use Personal Information, which may include name, email ID, contact details, etc., to ensure that requisite benefits are passed on to Users under such marketing and promotional campaigns. Additionally, Users may also receive emails/notifications regarding marketing campaigns, newsletters, reward programs, and exclusive promotions offering special deals. Under this section, we shall also use the content submitted by the Content Creator for running promotional activities for Headout.',
									},
									{
										text: 'Customer service: Headout also uses the information provided by the Service Providers (which may include personal data) to provide all sorts of support services. This may include but is not limited to, responding to requests, questions, or concerns from Service Providers or Users.',
									},
									{
										text: "Registration and administrative purposes: Headout also uses contact details, and financial data to effectively manage the commercial arrangement with the Service Provider. Any information, including a Service Provider's name and address, will be used in accordance with this Policy and the agreement entered into with the Service Provider.",
									},
									{
										text: 'For other reasons: We may also use Your Personal Information for several other reasons that include but are not limited to –',
										bulletPoints: [
											'Provide, maintain, and improvise Our services;',
											'Communicate with You for different purposes including but not limited to keeping You informed about any updates with regards to the services availed on the Headout Platform;',
											'Any changes made on the Headout Platform;',
											'For customer service purposes;',
											'For seeking reviews of services;',
											'For survey purposes;',
											'For banking purposes;',
											'For any other purpose to provide You with best of the services.',
										],
									},
								],
							},
							{
								text: 'We share Your information with various third parties, including parties in other countries outside the United States of America, for purposes as mentioned hereinbelow:',
								subItems: [
									{
										text: "With Service Providers: We may share Users' Personal Information with Service Providers to offer Users certain products, services, or promotions.",
									},
									{
										text: 'With Third Party Vendors: We may share Your Personal Information with Third Party Vendors to monitor and analyze the use of Our Service, contact You or initiate such appropriate action required to provide you Our services.',
									},
									{
										text: 'With affiliates: We may share Your Personal Information with Our affiliates, in which case We will require those affiliates to honour this Privacy Policy. Affiliates include Our parent company and any other subsidiaries, joint venture partners, or other companies that We control or that are under common control with Us. For reference, the list of our subsidiaries with which We may share Your Personal Information as a part of operations are:',
										bulletPoints: [
											'Tourlandish Online Ventures Private Limited',
											'Headout Europe GmbH',
											'Headout Events Tickets LLC',
											'Headout UK Limited',
										],
									},
									{
										text: 'With payment partners: for concluding the services provided through Headout Platform You will be required to make a payment or share your financial data with us like bank account/card details. We will process the relevant Personal Information required in each case depending on the services availed on Headout Platform. Similarly, some of Your Personal Information will be processed by parties who assist in the processing of the payment including but not limited to payment gateways, banking partners, or any other third party that may be engaged in such process.',
									},
									{
										text: 'With a corporate: We may share or transfer Your Personal Information with a corporate in connection with, or during negotiations of, any merger, sale of Company assets, financing, or acquisition of all or a portion of Our business to another company.',
									},
									{
										text: "With other users: when User shares Personal Information or otherwise interacts in public with other Users on the Platform or any other third-party/social media platforms, such information may be viewed by all users and may be publicly distributed outside. If User interacts with other Users or registers through third-party/social media platforms, User's contacts on the third-party/social media platforms may see User's name, profile, pictures, and description of its activity.",
									},
									{
										text: 'Apart from the scenarios enumerated hereinabove, Your Personal Information may further be disclosed, if required:',
										bulletPoints: [
											'By law, by court order, by any enforcement authority or in reference to any legal purposes;',
											'For audit and compliance purposes;',
											'For any other purpose that is in the larger interest of You as a User.',
										],
									},
								],
							},
							{
								text: 'Some of the third parties/vendors may choose to retain some of Your Personal Information. However, that is for limited purposes to provide You with services in compliance with this Policy or any other terms that may be applicable to You by way of separate arrangements arrived with You by Headout. Please note that these third parties/vendors have informed us that they are compliant with respective privacy laws and have a detailed privacy policy in place. If You want to know about these third parties/vendors you can raise a request by writing on privacy@headout.com and we will try to address such requests in best possible manner.',
							},
						],
					},
				],
			},
			{
				title: 'User generated content and social media platforms:',
				content: [
					{
						type: 'list',
						items: [
							{
								text: 'Any content that is uploaded, submitted and/or posted by Users including but not limited to reviews, ratings, chats or discussions on the Platform or any social media platform is collectively referred to as, "User Content". User shall be solely responsible for the authenticity and correctness of all the User Content.',
							},
							{
								text: 'User Content posted by any User is visible to the other Users accessing the Platform or the social media platform where such User Content is posted. User agrees to have no objection regarding the same.',
							},
							{
								text: 'We may allow Users to create an account on the Platform using their personal social media accounts such as Facebook, Google etc. In such a scenario, We may capture some of Your Personal Information from Your social media account like Your first name, last name, email address, phone number, etc.',
							},
							{
								text: 'Further, when You interact with us on social media or through Our posts, We may collect and process the information that You may provide us during such interactions. This may happen when You "Like," "Share," or "Retweet" a post, leave a comment, or submit other content on Our social media platform. The processing of data in this regard is done in compliance with relevant privacy laws and to provide You with the best of services. Please also note that upon such usage of social media platforms, the privacy policies of those social media platforms and the privacy settings You have made with those social media platforms will also apply.',
							},
						],
					},
				],
			},
			{
				title: 'Data collection from Children',
				content: [
					{
						type: 'list',
						items: [
							{
								text: 'As per Our Terms of Use, We suggest that only a person who has attained the age of majority shall make the booking on the Platform. However, there could be certain scenarios where a booking will be made for children by a person who has attained the age of majority. For such scenarios, We would like to state that at Headout We value the privacy of everyone including children. If We receive the Personal Information of a child/ minor, We ensure that such information is processed lawfully and to the extent that consent is received for processing such information from a person of majority. In the event Headout becomes aware that the User is a minor or below the legal age to consent in the jurisdiction concerned, Headout reserves its right to terminate all services to such User/ Account without any prior notice.',
							},
						],
					},
				],
			},
			{
				title: 'For how long do We keep Your Personal Information?',
				content: [
					{
						type: 'list',
						items: [
							{
								text: 'Your Personal Information is retained on Our servers for such a period as may be required to meet the purpose for which such information was collected. However, We may retain Your Personal Information for a longer period, if in case required by law. Here is data retention schedule that further explains the retention period for each category of information collected from You:',
								tableData: {
									headers: [
										'Information',
										'Retention Period',
									],
									rows: [
										[
											'Booking data, check-in data, special requests data',
											'For as long as the User remains a customer',
										],
										[
											'Contact information of User',
											'For as long as the User remains a customer',
										],
										[
											'Payment information',
											'For as long as it is necessary to process the transaction/booking, including any queries which may arise.',
										],
										[
											'System logs',
											'10 years or such longer period as may be required',
										],
										[
											'Information pertaining to Supply Partners or any other third party that commercially dealt with Us',
											'Expiry of contract or for a period of 7 years, whichever is later.',
										],
									],
								},
							},
							{
								text: 'The Retention Period may vary, in case You exercise your rights provided under clause 12 hereinbelow.',
							},
							{
								text: 'In case if You have any doubt or if You feel there is a category of information not covered in the retention schedule above, please feel to write to our DPO at dpo@headout.com.',
							},
							{
								text: 'Where Your personal data is no longer required We will ensure it is either securely deleted or stored in a format in which it will no longer be used by the business.',
							},
						],
					},
				],
			},
			{
				title: 'How do We protect Your Personal Information?',
				content: [
					{
						type: 'list',
						items: [
							{
								text: 'We have put in place reasonable security measures to keep Your Personal Information guarded against any form of unauthorized access. Under this process of keeping Your Personal Information guarded, We have deployed security protocols as well as technical and physical limitations on access. Please be assured that Your Personal Information can only be accessed by authorized personnel who are permitted to access Personal Information in the course of their work.',
							},
						],
					},
				],
			},
			{
				title: 'Where do We store Your Personal Information?',
				content: [
					{
						type: 'list',
						items: [
							{
								text: 'Your Personal Information is stored in personnel files or within the electronic records (on servers in the USA or other countries) of Headout.',
							},
						],
					},
				],
			},
			{
				title: 'Your rights towards Your Personal Information',
				content: [
					{
						type: 'list',
						items: [
							{
								text: 'If You have a data privacy request, such as accessing or deleting your data, please reach out to us at privacy@headout.com. We will address Your request and respond within the applicable legal timeframe. You can also request a copy of the information we hold about You by emailing the same address. For any complaints regarding the processing of Your Personal Information, feel free to contact Us at the same email id. If You have any inquiries or concerns that require the attention of Our Data Protection Officer (DPO), kindly direct Your request to dpo@headout.com, and Our DPO will assist You accordingly. When handling any of these requests described above, We have the right to check the identity of the requester to ensure that he/she is the person entitled to make the request. In case of any complaint/disputes, You have the right to contact the supervisory authority of Your choice.',
							},
							{
								text: 'Additionally, as per law, You have the below mentioned rights available with You. To exercise these rights, You may raise a request by writing us at privacy@headout.com:',
								subItems: [
									{
										text: 'Right to Access Information\nYou have the right to request, at any time, a complete summary of the Personal Information we hold about You.',
									},
									{
										text: 'Right to Correct Inaccurate Data\nIf You believe that any Personal Information We maintain about You is incorrect or incomplete, You may request its prompt correction.',
									},
									{
										text: 'Right to Erasure\nYou are entitled to ask Us to delete your personal data when it is no longer necessary for its original purpose, has been unlawfully processed, or where an applicable legal requirement for erasure exists.',
									},
									{
										text: 'Right to Restrict Processing\nYou may request that We limit how We process your personal data under the conditions specified under relevant law. This right can be invoked, for example, if You contest the accuracy of Your data or if You need it preserved solely for the purpose of establishing, exercising, or defending legal claims.',
									},
									{
										text: 'Right to Data Portability\nYou have the right to receive the Personal Information You have provided to Us in a structured, commonly used, machine-readable format, enabling You to transfer this data to another service provider.',
									},
									{
										text: 'Right to Object\nYou may object, at any time and on grounds specific to Your situation, to the processing of Your personal data. In such cases, We will halt the processing of Your data unless We can demonstrate compelling legitimate reasons for its continued use or that it is necessary for the exercise or defense of legal claims.',
									},
									{
										text: 'Right to Withdraw Consent\nYou have the right to revoke any consent you have previously given for the processing of your Personal Information at any time.',
									},
								],
							},
						],
					},
				],
			},
			{
				title: 'Interpretation of Privacy Policy and Changes in it',
				content: [
					{
						type: 'list',
						items: [
							{
								text: 'Since this Privacy Policy is commonly applicable on all of our Users, Supply Partners, Affiliate Partners, Creator Partners etc., it shall always be interpreted with either the [Terms of Use], [Supply Partner Agreement], [Affiliate Partner Terms] and [Creator Partner Terms] for better understanding and interpretation. In the event of any discrepancy, inconsistency, or conflict between the English version of this Policy and any translation, the English version shall prevail and govern the interpretation and enforcement.',
							},
							{
								text: 'We may update Our Privacy Policy from time to time. We will notify You of any changes by posting the new Privacy Policy on this page. We will also put a "Last updated" date tag at the top of this Policy, whenever it stands updated. You are advised to review this Privacy Policy periodically for any changes. Changes to this Privacy Policy are effective when they are posted on this page.',
							},
						],
					},
				],
			},
		],
	},
	PRIVACY_POLICY_CONTENT: {
		linkText: 'Politique de confidentialité antérieure',
		title: 'Headout : Politique de Confidentialité',
		lastUpdated: '20 janvier 2026',
		sections: [
			{
				title: 'Pourquoi cette Politique de Confidentialité ?',
				content: [
					{
						type: 'list',
						items: [
							{
								text: "Headout est vigilant et engagé dans la protection et la gestion de Vos Données Personnelles. C'est pourquoi Headout a mis en place cette Politique de Confidentialité qui vise à protéger Vos Données Personnelles.",
							},
							{
								text: "Cette Politique décrit entre autres les procédures de Headout relatives à la collecte, au traitement, à la divulgation et à la protection de Vos Données Personnelles lorsque Vous i.) accédez en tant qu'utilisateur à notre site web www.headout.com ou à l'application mobile ou l'application mobile Headout Dex (« Plateforme »), ou ii.) accédez en tant que Partenaire fournisseur à https://hub.headout.com/ (« Headout Hub ») ou iii.) accédez en tant que partenaire affilié à https://partner.headout.com/affiliate/ (« Plateforme Partenaire Headout ») ou iv.) accédez en tant que Partenaire créateur à notre site créateur (« Plateforme Créateur ») [La Plateforme, la Plateforme Fournisseur, la Plateforme Partenaire et la Plateforme Créateur sont collectivement désignées comme « la Plateforme Headout »]. La présente Politique vise également à Vous informer de Vos droits en matière de protection de la vie privée. Dans le cadre de la présente Politique, nous avons également indiqué comment Vous pouvez Nous contacter en cas de problème ou de doute.",
							},
							{
								text: 'Veuillez noter que Nous utilisons Vos Données Personnelles notamment pour Vous fournir le(s) service(s) disponible(s) sur notre Plateforme de la meilleure manière possible, améliorer l’utilisation globale de la Plateforme et effectuer d’autres activités de traitement décrites dans la présente Politique.',
							},
							{
								text: "La présente Politique de Confidentialité ne s'applique pas aux sites web/applications tiers qui peuvent être liés à la Plateforme Headout. Les Utilisateurs sont priés de se référer aux politiques de confidentialité des sites web/applications tiers respectifs pour comprendre comment leurs Données Personnelles seront collectées et traitées par ces sites web/applications.",
							},
							{
								text: "Cette Politique de Confidentialité doit être lue conjointement avec les Conditions d'utilisation, l'Accord de Partenaire Fournisseur, les Conditions du Partenaire Affilié et les Conditions du Créateur. Tous les termes en majuscules utilisés mais non définis dans le présent document auront les significations qui leur sont attribuées dans lesdits accords et conditions. En cas de chevauchement ou de divergence dans l'interprétation, la décision finale reviendra toujours à Headout, et Vous ne pourrez pas interpréter les termes à votre propre convenance.",
							},
						],
					},
				],
			},
			{
				title: 'Comment êtes-Vous lié par les termes de la présente Politique de Confidentialité ?',
				content: [
					{
						type: 'list',
						items: [
							{
								text: "En utilisant ou en accédant à notre Plateforme, Vous acceptez la collecte et l'utilisation/le traitement des Données Personnelles conformément à la présente Politique de Confidentialité. Cette collecte d'informations est nécessaire pour fournir les services sur la Plateforme Headout. En cas de doute, contactez-nous à l'adresse privacy@headout.com.",
							},
						],
					},
				],
			},
			{
				title: 'Termes utilisés dans la Politique de Confidentialité',
				content: [
					{
						type: 'paragraph',
						items: [
							{
								text: 'Conformément à la présente Politique de Confidentialité :',
							},
						],
					},
					{
						type: 'list',
						items: [
							{
								text: "Le Compte désigne un compte unique créé pour Vous sur la Plateforme Headout afin d'accéder à notre service ou à des parties de notre service.",
							},
							{
								text: 'La Société (désignée par « Headout », « la Société », « Nous », « Notre » ou « Nos » dans le présent Contrat) fait référence à Headout Inc., ses affiliés, ses filiales et/ou toute autre personne morale liée à Headout.',
							},
							{
								text: 'Les Cookies sont de petits fichiers qui sont placés sur Votre ordinateur, votre appareil mobile ou tout autre appareil par le Site Web/la Plateforme Headout et qui contiennent, entre autres, les détails de Votre historique de navigation.',
							},
							{
								text: "Appareil désigne tout appareil pouvant être utilisé pour accéder à la Plateforme Headout, tel qu'un ordinateur, un téléphone portable ou une tablette numérique.",
							},
							{
								text: 'Les Données Personnelles désignent toutes les informations qui Vous concernent et qui permettent de vous identifier. Les Données Personnelles sont partagées par Vous lorsque vous utilisez les services disponibles sur la plateforme Headout. Headout recueille ces informations auprès de Vous afin de Vous fournir les services disponibles sur la plateforme Headout et de remplir ses différentes obligations légales. Veuillez vous reporter au point 5 (Quel type de DonnéesPersonnelles est collecté par Headout ?) pour obtenir des informations détaillées.',
							},
							{
								text: "Politique de Confidentialité/Politique désigne et inclut le présent document et les modifications qui pourraient y être apportées à l'avenir. Cela inclut également tout autre document que Headout pourrait élaborer à l'avenir autour de cette politique.",
							},
							{
								text: 'Les Plateformes de Réseaux Sociaux font référence à des plateformes telles que Facebook, Instagram, etc. qui sont utilisées pour communiquer avec la Société dans différents scénarios et/ou pour créer un compte de connexion sur la Plateforme Headout.',
							},
							{
								text: 'Les Prestataires de Services désignent les vendeurs/ partenaires fournisseurs répertoriés sur la Plateforme Headout, y compris les affiliés et autres partenaires commerciaux.',
							},
							{
								text: "Les Fournisseurs Tiers désignent des sociétés ou des personnes tierces qui peuvent être engagées par la Société pour assurer le bon fonctionnement et l'absence d'erreurs de la Plateforme Headout. Ces tiers peuvent également être engagés par la Société afin d'améliorer la prestation des services disponibles sur la Plateforme Headout, notamment en analysant Votre utilisation de celle-ci.",
							},
							{
								text: "Utilisateur désigne toute personne qui visite, montre de l'intérêt ou utilise un service disponible sur la Plateforme.",
							},
							{
								text: 'Site Web fait référence à www.headout.com.',
							},
							{
								text: 'Vous/Votre : désigne l’utilisateur, le Prestataire de Services et le Partenaire créateur',
							},
						],
					},
				],
			},
			{
				title: 'Pourquoi la Société Headout recueille-t-elle vos Données Personnelles ?',
				content: [
					{
						type: 'list',
						items: [
							{
								text: 'Les Données Personnelles et autres informations connexes sont collectées par Nous notamment pour Nous aider à Vous fournir les services disponibles sur la Plateforme Headout et également pour mener d’autres activités de traitement décrites dans la présente Politique.',
							},
						],
					},
				],
			},
			{
				title: 'Quel type de Données Personnelles collecte Headout ?',
				content: [
					{
						type: 'list',
						items: [
							{
								text: 'Données Personnelles :',
								subItems: [
									{
										text: 'Les Données Personnelles que Nous recueillons à Votre sujet dépendent de diverses variables, y compris, mais sans s’y limiter, le contexte de vos interactions avec Nous, les produits, services et fonctionnalités que Vous utilisez, Votre localisation et les lois applicables. Les Données Personnelles que nous collectons peuvent être divisées en deux catégories, à savoir les Informations Personnelles Non Identifiables et les Données Personnelles Identifiables.',
									},
									{
										text: 'Les « Informations Personnelles Non Identifiables » sont des informations qui ne peuvent pas être utilisées pour Vous identifier ou identifier une personne en particulier. Ces données peuvent également être anonymes. Ces données comprennent, sans s’y limiter, des données agrégées autour de l’utilisation des services disponibles sur la Plateforme, des adresses IP masquées, etc. Les « Données Personnelles Identifiables » sont des informations qui permettent de Vous identifier personnellement et qui peuvent être utilisées pour distinguer ou retracer Votre identité. Ces informations sont également collectées par Nous afin de Vous permettre d’accéder à certaines fonctionnalités de la Plateforme Headout. Ces informations incluent notamment le nom, le numéro de sécurité sociale, la date et le lieu de naissance, le numéro de téléphone, l’adresse, l’adresse e-mail, les détails du paiement/de la carte, etc.',
									},
								],
							},
							{
								text: 'Informations automatisées :',
								subItems: [
									{
										text: 'Lorsque Vous accédez à la Plateforme Headout, certaines de Vos informations sont saisies automatiquement. Ces informations automatisées que Nous recueillons entrent dans la catégorie des Informations Non Personnelles Identifiables. Vous trouverez ci-dessous les principaux types d’informations qui sont automatiquement saisies :',
										bulletPoints: [
											"Informations relatives à l'Appareil, telles que le navigateur utilisé pour accéder à la Plateforme Headout, l'appareil utilisé pour accéder à la Plateforme, le système d'exploitation, le numéro de version de l'application, etc.",
											'Les informations IP sont également saisies lorsque Vous accédez à la Plateforme Headout.',
											'Les informations comportementales, c’est-à-dire la manière dont Vous accédez à la Plateforme Headout, les différentes sections de la Plateforme auxquelles Vous accédez, la durée de Votre accès, etc.',
											'Date et heure auxquelles Vous accédez à la Plateforme Headout.',
										],
									},
									{
										text: 'Toutes les informations susmentionnées, saisies automatiquement, sont utilisées aux fins suivantes :',
										bulletPoints: [
											'Pour assurer la sécurité de Nos systèmes informatiques, par exemple, pour se défendre contre des attaques spécifiques sur Nos systèmes et pour reconnaître des schémas d’attaque ;',
											'Pour équilibrer la charge, c’est-à-dire pour répartir l’accès à la Plateforme Headout sur plusieurs appareils et pouvoir Vous offrir les temps de chargement les plus rapides ;',
											'Comprendre Vos données démographiques, Vos intérêts et Votre comportement afin de Vous fournir les meilleurs services ;',
											"en cas d'indications spécifiques d'infractions pénales, afin de permettre des poursuites pénales, d'éviter des préjudices ou des sanctions légales.",
										],
									},
								],
							},
							{
								text: "Autorisations de l'appareil :",
								subItems: [
									{
										text: "En plus des informations décrites ci-dessus, certaines fonctionnalités de la Plateforme Headout peuvent nécessiter l'accès à des fonctionnalités spécifiques de Votre Appareil. Ces autorisations sont facultatives et ne sont accessibles qu'avec Votre consentement explicite. Vous pouvez gérer ou révoquer ces autorisations à tout moment via les paramètres de Votre appareil.",
									},
									{
										text: "Microphone (y compris l'enregistrement audio) : l'accès au microphone (y compris la fonctionnalité d'enregistrement audio) est nécessaire uniquement pour activer les expériences interactives avec audioguide, fournir une navigation ou une assistance vocale ; et enregistrer des données audio lorsqu'un tel enregistrement est nécessaire pour fournir ou améliorer le service concerné. En cas d'enregistrement audio, ces enregistrements seront stockés et traités afin de fournir le service demandé.",
									},
									{
										text: "Appareil photo, Galerie de photos/Média : l'accès à votre appareil photo est nécessaire uniquement pour Vous permettre de partager du contenu lié à une expérience, lorsque cette fonctionnalité est proposée sur la Plateforme Headout ou pour prendre en charge la réalité augmentée ou d'autres fonctionnalités de contenu visuel, afin d'améliorer Votre expérience ou d'exécuter le service demandé. Ces images ou vidéos ne seront traitées que pour fournir les fonctionnalités demandées et/ou pour améliorer les Services de Headout.",
									},
									{
										text: "Localisation : nous pouvons collecter des données de localisation précises ou approximatives afin de : (a) Vous montrer des expériences, des services ou des événements disponibles pertinents à proximité de Votre emplacement actuel ; (b) permettre des fonctions audio et d'information basées sur la localisation ; (c) améliorer Votre expérience globale et (d) améliorer les Services de Headout.",
									},
								],
							},
							{
								text: 'Cookies :',
								subItems: [
									{
										text: 'En outre, Nous utilisons également différents types de Cookies pour suivre Votre utilisation de la Plateforme Headout et stocker certaines informations qui Nous aident à Vous fournir des services plus personnalisés. Certains Cookies peuvent être placés sur Votre Appareil en raison de Votre utilisation de tout service disponible sur la Plateforme Headout.',
									},
									{
										text: 'De manière générale, Nous utilisons deux ensembles différents de technologies dans ce cadre, à savoir :',
										bulletPoints: [
											"Cookies ou Témoins de Navigation. Il s'agit d'un petit fichier automatiquement placé sur Votre Appareil lorsque Vous accédez à la Plateforme Headout. Vous pouvez configurer Votre navigateur pour qu'il refuse tous les Cookies ou pour qu'il indique quand un Cookie doit être sauvegardé. Si Vous n'acceptez pas Nos Cookies, il se peut que Vous ne puissiez pas utiliser certaines parties de la Plateforme Headout.",
											"Balises Web. Également appelés « GIFs clairs », « balises pixel » et « GIF à pixel unique », elles sont jointes à diverses sections de la Plateforme Headout et de Nos e-mails qui nous permettent de surveiller et de comprendre l'activité des Utilisateurs.",
										],
									},
									{
										text: 'Ces Cookies stockés sur Votre Appareil peuvent être des cookies « persistants » ou des cookies « de Session ». Les Cookies persistants sont ceux qui restent sur Votre Appareil même lorsque Vous êtes hors ligne, tandis que les Cookies de Session sont automatiquement supprimés dès que Vous fermez Votre navigateur web.',
									},
									{
										text: 'Nous utilisons des Cookies de Session et des Cookies persistants aux fins décrites ci-dessous :',
										bulletPoints: [
											"Type de Cookies Nécessaires/Essentiels : ces Cookies sont essentiels pour Vous permettre d'accéder aux différentes sections de notre Plateforme et, s'ils ne sont pas autorisés, Vous risquez de ne pas pouvoir accéder aux services disponibles sur la Plateforme. Ces Cookies nous aident en outre à authentifier les Utilisateurs et à prévenir toute sorte d'activité frauduleuse sur la Plateforme Headout.",
											"Politique en matière de cookies / Avis d'acceptation du Type de Cookies : Objectif des Cookies Persistants : ces cookies identifient si Vous avez accepté l'utilisation de Cookies.",
											"Type de Cookies Fonctionnels : Objectif des Cookies Persistants : ces Cookies nous permettent de nous souvenir des choix que Vous faites lorsque Vous utilisez la Plateforme, par exemple concernant Vos données de connexion ou Vos préférences linguistiques. L'objectif principal de ces Cookies est de Vous offrir une expérience plus personnalisée à chaque fois que Vous utilisez la Plateforme Headout.",
										],
									},
								],
							},
						],
					},
				],
			},
			{
				title: 'À quelles fins utilisons-Nous vos Données Personnelles et avec qui les partageons-Nous ?',
				content: [
					{
						type: 'list',
						items: [
							{
								text: "Vos Données Personnelles collectées lorsque Vous accédez à la Plateforme Headout sont utilisées uniquement à des fins légales et dans le but de Vous fournir les services. Nous ne vendons ni ne louons ces informations à qui que ce soit et Nous ne les partageons pas non plus avec des tiers, sauf disposition contraire de la loi applicable et spécifiée dans la présente Politique de Confidentialité et/ou si cela s'avère nécessaire pour répondre à Votre demande. Dans le cas où Vos informations sont partagées avec un tiers conformément à la présente Politique de Confidentialité et si ce tiers traite ces informations, cela se fera conformément à leurs propres Politiques de Confidentialité. Nous Vous demandons de vous référer aux politiques de confidentialité de ces tiers respectifs de manière proactive.",
							},
							{
								text: 'Les Données Personnelles recueillies auprès de Vous sont utilisées de la manière suivante :',
								subItems: [
									{
										text: 'À des fins de réservation : nous utilisons vos Données personnelles, qui peuvent inclure votre nom et celui de vos compagnons de voyage, votre adresse électronique, vos informations bancaires, etc. pour nous assurer que toutes les réservations effectuées sur la plateforme Headout sont conclues et appréciées de manière satisfaisante.',
									},
									{
										text: "À des fins de marketing : nous menons des campagnes de marketing et de promotion avec les Prestataires de Services et/ou tout autre tiers et Nous pouvons utiliser les Données Personnelles, lesquelles peuvent inclure le nom, l'e-mail, les coordonnées, etc. pour Nous assurer que les avantages requis sont transmis aux Utilisateurs dans le cadre de ces campagnes de marketing et de promotion. En outre, les Utilisateurs peuvent également recevoir des e-mails/notifications concernant des campagnes de marketing, des newsletters, des programmes de récompense et des promotions exclusives permettant de profiter d'offres spéciales. Dans cette section, nous utiliserons également le contenu soumis par le Créateur de Contenu visant à organiser des activités promotionnelles pour Headout. Vous pouvez vous désabonner à tout moment des communications marketing en utilisant le lien « se désabonner » figurant dans l'e-mail.",
									},
									{
										text: "Service clientèle : Headout utilise également les informations fournies par les Prestataires de Services (qui peuvent inclure des données personnelles) pour fournir toutes sortes de services d'assistance. Il peut s'agir, entre autres, de répondre aux demandes, questions ou préoccupations des Prestataires de Services ou des Utilisateurs.",
									},
									{
										text: "Enregistrement et objectifs administratifs : Headout utilise également les coordonnées et les données financières pour gérer efficacement l'accord commercial avec le Prestataire de Services. Toute information, y compris le nom et l'adresse d'un Prestataire de Services, sera utilisée conformément à la présente Politique et à l'accord conclu avec le Prestataire de Services.",
									},
									{
										text: 'Pour d’autres raisons : nous pouvons également utiliser Vos Données Personnelles pour plusieurs autres raisons qui incluent, mais ne sont pas limitées à :',
										bulletPoints: [
											'Fournir, maintenir et améliorer Nos services ;',
											'Pour personnaliser ou améliorer Votre expérience ;',
											"Communiquer avec Vous à différentes fins, y compris, mais sans s'y limiter, pour Vous tenir informé·e de toute mise à jour concernant les services proposés sur la Plateforme Headout ;",
											'Toute modification apportée à la Plateforme Headout  ;',
											'À des fins de service à la clientèle ;',
											'Pour obtenir des évaluations de services ;',
											"À des fins d'enquête ;",
											'À des fins bancaires ;',
											'Pour toute autre raison permettant de Vous fournir les meilleurs services.',
										],
									},
								],
							},
							{
								text: 'Nous partageons Vos informations avec divers tiers, y compris des parties situées dans des pays situés en dehors des États-Unis d’Amérique, aux fins mentionnées ci-dessous :',
								subItems: [
									{
										text: 'Avec les Prestataires de Services : nous pouvons partager les Données personnelles des Utilisateurs avec des Prestataires de Services afin d’offrir aux Utilisateurs certains produits, services ou promotions.',
									},
									{
										text: 'Avec des Fournisseurs tiers : nous pouvons partager Vos Données personnelles avec des Fournisseurs tiers afin de contrôler et d’analyser l’utilisation de Notre Service, de Vous contacter ou d’entreprendre toute action appropriée nécessaire pour vous fournir Nos services.',
									},
									{
										text: 'Avec les sociétés affiliées : Nous pouvons partager Vos Données Personnelles avec Nos sociétés affiliées, auquel cas Nous demanderons à ces sociétés affiliées de respecter la présente Politique de Confidentialité. Les sociétés affiliées comprennent Notre maison mère et toute autre filiale, partenaire de co-entreprise ou autre société que Nous contrôlons ou qui se trouvent sous contrôle commun avec Nous. Pour référence, la liste de nos filiales avec lesquelles nous pouvons partager vos Données personnelles dans le cadre de nos activités est la suivante :',
										bulletPoints: [
											'Tourlandish Online Ventures Private Limited',
											'Headout Europe GmbH',
											'Headout Events Tickets LLC',
											'Headout UK Limited',
										],
									},
									{
										text: 'Avec des partenaires de paiement : pour finaliser les services fournis via la Plateforme Headout, Vous devrez effectuer un paiement ou partager vos données financières avec nous, telles que les coordonnées de votre compte bancaire/numéro de carte.  Nous traiterons les Données Personnelles pertinentes requises dans chaque cas en fonction des services proposés sur la Plateforme Headout. De la même manière, certaines de Vos Données Personnelles seront traitées par des parties qui aident au traitement du paiement, y compris, mais sans s’y limiter, les passerelles de paiement, les partenaires bancaires ou toute autre tierce partie pouvant être engagée dans ce processus.',
									},
									{
										text: "Avec une société : Nous pouvons partager ou transférer Vos Données Personnelles avec une société dans le cadre de, ou pendant les négociations de, toute fusion, vente d'actifs de la Société, financement, ou acquisition de tout ou partie de Notre entreprise à une autre société.",
									},
									{
										text: "Avec d'autres utilisateurs : lorsque Vous partagez des Données Personnelles ou interagissez autrement en public avec d'autres Utilisateurs sur Notre Plateforme ou tout autre tiers/plateforme de réseaux sociaux, ces informations peuvent être vues par tous les utilisateurs et peuvent être diffusées publiquement. Si Vous interagissez avec d'autres Utilisateurs ou si Vous vous inscrivez par l'intermédiaire de tiers/plateforme de réseaux sociaux, Vos contacts sur les tiers/plateformes de réseaux sociaux peuvent voir Votre nom, Votre profil, Vos photos et la description de Vos activités.",
									},
									{
										text: 'Outre les scénarios énumérés ci-dessus, vos Données Personnelles peuvent également être divulguées, si nécessaire :',
										bulletPoints: [
											"En vertu de la loi, d'une ordonnance d'un tribunal, d'une autorité chargée de l'application de la loi ou à des fins juridiques ;",
											"À des fins d'audit et de conformité ;",
											"À toute autre fin qui est dans l'intérêt supérieur de Vous en tant qu'Utilisateur.",
										],
									},
									{
										text: "Certains des tiers/vendeurs peuvent choisir de conserver certaines de vos Données Personnelles. Cependant, cela est limité à des fins spécifiques pour Vous fournir des services conformément à cette Politique ou à toute autre condition qui pourrait Vous être applicable en vertu d'arrangements distincts conclus avec Vous par Headout. Veuillez noter que ces tiers/vendeurs nous ont informés qu'ils respectent les lois respectives en matière de protection de la vie privée et qu'ils ont mis en place une politique de confidentialité détaillée. Si Vous souhaitez en savoir plus sur ces tiers/fournisseurs, vous pouvez en faire la demande par écrit à l'adresse privacy@headout.com. Nous nous efforcerons de répondre à ces demandes de la meilleure manière possible.",
									},
								],
							},
						],
					},
				],
			},
			{
				title: "Contenu généré par l'Utilisateur et les plateformes de réseaux sociaux :",
				content: [
					{
						type: 'list',
						items: [
							{
								text: "Tout contenu téléchargé, soumis et/ou publié par les Utilisateurs, y compris, mais sans s'y limiter, les commentaires, les évaluations, les chats ou les discussions sur la Plateforme ou toute plateforme de réseaux sociaux, est collectivement désigné comme, « Contenu de l'Utilisateur ». L'Utilisateur est seul responsable de l'authenticité et de l'exactitude de l'ensemble du Contenu de l'Utilisateur.",
							},
							{
								text: "Le Contenu de l'Utilisateur publié par un Utilisateur est visible par les autres Utilisateurs qui accèdent à la Plateforme ou à la plateforme de réseaux sociaux où ce Contenu de l'Utilisateur est publié. L'Utilisateur accepte de ne pas avoir d'objection à ce sujet.",
							},
							{
								text: 'Nous pouvons permettre aux Utilisateurs de créer un compte sur la Plateforme en utilisant leurs comptes personnels de réseaux sociaux tels que Facebook, Google, etc. Dans un tel scénario, Nous pouvons capturer certaines de Vos Données Personnelles à partir de Votre compte de réseaux sociaux, comme Votre prénom, Votre nom, Votre adresse e-mail, Votre numéro de téléphone, etc.',
							},
							{
								text: "En outre, lorsque vous interagissez avec nous sur les réseaux sociaux ou par le biais de Nos publications, nous pouvons collecter et traiter les informations que Vous pouvez nous fournir au cours de ces interactions. Cela peut se produire lorsque Vous « aimez », « partagez » ou « retweetez » un article, laissez un commentaire ou soumettez un autre contenu sur Notre Plateforme de réseaux sociaux. Le traitement des données à cet égard est effectué en conformité avec les lois sur la protection de la vie privée et pour Vous fournir les meilleurs services. Veuillez également noter que lors d'une telle utilisation des plateformes de réseaux sociaux, les politiques de confidentialité de ces plateformes de réseaux sociaux et les paramètres de confidentialité que Vous avez définis avec ces plateformes de réseaux sociaux s'appliqueront également.",
							},
						],
					},
				],
			},
			{
				title: 'Collecte de Données auprès des Enfants',
				content: [
					{
						type: 'list',
						items: [
							{
								text: "Conformément à nos Conditions d'Utilisation, Nous suggérons que seule une personne ayant atteint l'âge de la majorité effectue la réservation sur la Plateforme. Toutefois, dans certains cas, une réservation peut être effectuée pour des enfants par une personne majeure. Dans de tels cas, Nous tenons à préciser que chez Headout, Nous respectons la vie privée de chacun, y compris des enfants. Si Nous recevons les Données Personnelles d'un enfant ou d'un mineur, Nous veillons à ce que ces informations soient traitées de manière licite et dans la mesure où le consentement au traitement de ces informations a été reçu de la part d'une personne majeure. Dans le cas où Headout apprendrait que l'Utilisateur est mineur ou n'a pas l'âge légal pour consentir dans la juridiction concernée, Headout se réserve le droit de mettre fin à tous les services à cet Utilisateur/Compte sans aucun préavis.",
							},
						],
					},
				],
			},
			{
				title: 'Pendant combien de temps conservons-Nous Vos Données Personnelles ?',
				content: [
					{
						type: 'list',
						items: [
							{
								text: "Vos Données Personnelles sont conservées sur Nos serveurs pendant la période nécessaire à la réalisation de l'objectif pour lequel ces informations ont été collectées. Toutefois, nous pouvons conserver Vos Données Personnelles pendant une période plus longue, si la loi l'exige. Voici le calendrier de conservation des données qui explique plus en détail la période de conservation pour chaque catégorie d'informations collectées auprès de Vous :",
								tableData: {
									headers: [
										'Informations',
										'Période de conservation',
									],
									rows: [
										[
											"Données de réservation, données d'enregistrement, données relatives aux demandes spéciales",
											"Tant que l'utilisateur reste client",
										],
										[
											'Coordonnées de l’Utilisateur',
											"Tant que l'utilisateur reste client",
										],
										[
											'Informations bancaires',
											'Pendant la durée nécessaire au traitement de la transaction/réservation, y compris toute question éventuelle.',
										],
										[
											'Journaux du système',
											'10 ans ou toute autre période plus longue requise',
										],
										[
											'Informations relatives aux Partenaires fournisseurs ou à toute autre tierce partie ayant traité commercialement avec Nous',
											'Expiration du contrat ou pour une période de 7 ans, la date la plus tardive étant retenue.',
										],
									],
								},
							},
							{
								text: 'La Période de Conservation peut varier si vous exercez les droits prévus à la clause 12 ci-dessous.',
							},
							{
								text: "En cas de doute ou si Vous estimez qu'une catégorie d'informations n'est pas couverte par le calendrier ci-dessus, n'hésitez pas à écrire à notre délégué à la protection des données (DPD) à l'adresse suivante : dpo@headout.com.",
							},
							{
								text: "Lorsque Vos données personnelles ne sont plus nécessaires, Nous veillons à ce qu'elles soient supprimées en toute sécurité ou stockées de manière à ce qu'elles ne soient plus utilisées par l'entreprise.",
							},
						],
					},
				],
			},
			{
				title: 'Comment protégeons-Nous Vos Données Personnelles ?',
				content: [
					{
						type: 'list',
						items: [
							{
								text: "Nous avons mis en place des mesures de sécurité raisonnables pour protéger Vos Données Personnelles contre toute forme d'accès non autorisé. Dans le cadre de ce processus de protection de Vos Données Personnelles, nous avons déployé des protocoles de sécurité ainsi que des limitations techniques et physiques d'accès. Soyez assuré que Vos Données Personnelles ne peuvent être consultées que par le personnel autorisé à accéder aux Données Personnelles dans le cadre de son travail.",
							},
						],
					},
				],
			},
			{
				title: 'Où stockons-nous Vos Données Personnelles ?',
				content: [
					{
						type: 'list',
						items: [
							{
								text: 'Vos Données Personnelles sont stockées dans les dossiers du personnel ou dans les dossiers électroniques (sur des serveurs situés aux États-Unis ou dans d’autres pays) de Headout.',
							},
						],
					},
				],
			},
			{
				title: "Vos droits à l'égard de Vos Données Personnelles",
				content: [
					{
						type: 'list',
						items: [
							{
								text: "Si Vous avez une demande relative à la confidentialité des données, comme l'accès ou la suppression de vos données, veuillez nous contacter à l'adresse privacy@headout.com. Nous traiterons Votre demande et y répondrons dans les délais légaux applicables. Vous pouvez également demander une copie des données que nous détenons sur Vous en envoyant un courriel à la même adresse. Pour toute plainte concernant le traitement de vos données personnelles, n'hésitez pas à Nous contacter à la même adresse électronique. Si vous avez des questions ou des préoccupations nécessitant de consulter notre Délégué à la Protection des Données (DPD), veuillez adresser votre demande à dpo@headout.com ; notre DPD vous aidera en conséquence. Lors du traitement de l'une des demandes décrites ci-dessus, Nous avons le droit de vérifier l'identité du demandeur afin de nous assurer qu'il/elle est bien la personne habilitée à formuler la demande. En cas de plainte ou de litige, Vous avez le droit de contacter l'autorité de contrôle de Votre choix.",
							},
							{
								text: 'En outre, conformément à la loi, Vous disposez des droits mentionnés ci-dessous. Pour exercer ces droits, Vous pouvez en faire la demande en nous écrivant à privacy@headout.com :',
								subItems: [
									{
										text: "Droit d'Accès aux Données : Vous avez le droit de demander, à tout moment, un résumé complet des Données Personnelles que nous détenons à votre sujet.",
									},
									{
										text: 'Droit de Corriger les Données Inexactes : si vous estimez que les Données Personnelles que Nous conservons à Votre sujet sont incorrectes ou incomplètes, Vous pouvez demander qu’elles soient rapidement corrigées.',
									},
									{
										text: "Droit à l'Effacement : Vous avez le droit de Nous demander d'effacer vos données à caractère personnel lorsqu'elles ne sont plus nécessaires à leur finalité initiale, lorsqu'elles ont été traitées de manière illicite ou lorsqu'il existe une obligation légale d'effacement.",
									},
									{
										text: "Droit de Limiter le Traitement : Vous pouvez Nous demander de limiter le traitement de vos Données Personnelles dans les conditions spécifiées par la législation en vigueur. Ce droit peut être invoqué, par exemple, si Vous contestez l'exactitude de Vos données ou si Vous avez besoin qu'elles soient conservées uniquement pour la constatation, l'exercice ou la défense de droits en justice.",
									},
									{
										text: 'Droit à la portabilité des données : Vous avez le droit de recevoir les données personnelles que Vous Nous avez fournies dans un format structuré, couramment utilisé et lisible par machine, Vous permettant de transférer ces données à un autre Prestataire de Services.',
									},
									{
										text: "Droit d'Opposition : Vous pouvez Vous opposer, à tout moment et pour des raisons spécifiques à Votre situation, au traitement de Vos données personnelles. Dans ce cas, nous cesserons le traitement de Vos données, à moins que nous ne puissions démontrer des raisons légitimes impérieuses de continuer à les utiliser ou qu'elles soient nécessaires à l'exercice ou à la défense de droits en justice.",
									},
									{
										text: 'Droit de Retrait du Consentement : Vous avez le droit de retirer à tout moment le consentement que vous avez précédemment donné pour le traitement de vos Données Personnelles.',
									},
								],
							},
						],
					},
				],
			},
			{
				title: 'Interprétation de la Politique de Confidentialité et de ses Modifications',
				content: [
					{
						type: 'list',
						items: [
							{
								text: "Étant donné que la présente Politique de Confidentialité s'applique à l'ensemble de nos Utilisateurs, Partenaires fournisseurs, Partenaires affiliés, Partenaires créateurs, etc., elle doit toujours être interprétée conjointement avec les [Conditions d'utilisation], [Accord de partenariat fournisseur], [Conditions partenaires affiliés] et [Conditions partenaires créateurs] pour une meilleure compréhension et une meilleure interprétation. En cas de divergence, d'incohérence ou de conflit entre la version anglaise de la présente politique et toute traduction, la version anglaise prévaudra et régira l'interprétation et l'application.",
							},
							{
								text: "Nous pouvons mettre à jour Notre Politique de Confidentialité de temps à autre. Nous Vous informerons de toute modification en publiant la nouvelle Politique de Confidentialité sur cette page. Nous placerons également une date de « dernière mise à jour » en haut de la présente Politique, chaque fois qu'elle sera mise à jour. Il Vous est conseillé de consulter régulièrement la présente Politique de Confidentialité pour prendre connaissance des éventuelles modifications. Les modifications apportées à la présente Politique de Confidentialité entrent en vigueur au moment où elles sont publiées sur cette page.",
							},
						],
					},
				],
			},
		],
	},
	LAST_UPDATED: 'Dernière mise à jour',
	ENTERTAINMENT_COLLECTIONS: {
		OPENING_ON: 'Ouverture le',
		TOP_SHOWS: 'Meilleurs spectacles',
		NEW: 'Nouveautés',
		MUSICALS: 'Comédies musicales',
		PLAYS: 'Pièces de théâtre',
		KIDS: 'Enfants',
		IMMERSIVE_THEATRE: 'Théâtre immersif',
		MORE_SHOWS: 'Autres spectacles',
		SEE_MORE_CTA_LABEL: 'Voir {0} autres spectacles',
	},
	UNKNOWN_ERROR: 'Une erreur inconnue est survenue',

	REVIEW_CARDS: {
		LOVED_BY: 'Apprécié par',
		GUESTS_WORLDWIDE: 'personnes dans le monde entier',
		READ_MORE: 'Voir tous les avis',
		HEAR_FROM_OUR_GUESTS: 'Ce qu’ils ont dit',
		GUEST_SNAPSHOTS: 'Photos qu’ils ont partagées',
		VERIFIED_BOOKING: 'Réservation vérifiée',
	},

	RETRY_PAYMENT: {
		HEADER_TITLE: 'NUMÉRO DE RÉSERVATION : {0}',
		PAYMENT_FAILED: 'Échec du paiement',
		PAYMENT_FAILED_DESC:
			"Le paiement a échoué à caus d'un problème technique. Veuillez réessayer ou sélectionner un autre mode de paiement.",
		SECURED: 'Pas problème, votre place est réservée !',
		SPOT_RESERVED: 'Votre place est réservée pendant',
		RETRY_PAYMENT_CTA: 'Réessayer',
		CANCEL_BOOKING_CTA: 'Annuler',
		KEEP_CTA: 'Conserver',
		BOOKING_DETAILS: 'Détails de la réservation',
		CANCEL_HEADING:
			'"Êtes-vous sûr·e de vouloir annuler votre réservation ?',
		CANCEL_DESC:
			"Cette opération libérera votre place actuelle et la rendra disponible pour d'autres. Vous devrez réserver à nouveau le créneau souhaité, et nous ne pouvons pas garantir la disponibilité.",
		RETRY_PAYEMENT_WITH: 'Réessayez votre paiement avec',
	},

	SAVED_CARDS: {
		TITLE: 'Cartes sauvegardées',
		CHECKBOX: {
			LABEL: 'Sauvegardez les détails de votre carte pour vos futurs paiements.',
			KNOW_MORE: 'En savoir plus.',
		},
		INFO: {
			TEXT: 'Sauvegardez les détails de votre carte',
			SUBTEXT1:
				'Les détails de votre carte sont cryptés et stockés en toute sécurité selon les normes de protection des données.',
			SUBTEXT2:
				'Vous pouvez supprimer les cartes sauvegardées à tout moment dans les paramètres de votre compte Headout.',
			SAFE_AND_TRUSTED: 'Fiable et sécurisé',
			FASTER_CHECKOUT: 'Paiement plus rapide',
		},
		CVV_TOOLTIP: {
			HEADER: 'Code de sécurité de la carte',
			CONTENT:
				'Code à 3 chiffres au verso en général (Sauf Amex : 4 chiffres au recto)',
		},
		DELETE_SAVED_CARD: {
			SUCCESS_TOAST_MESSAGE: 'Carte sauvegardée retirée',
			FAILED_TOAST_MESSAGE:
				'Vous pouvez enregistrer en toute sécurité les détails de votre carte au moment du paiement.',
			MODAL_TITLE: 'Voulez-vous retirer cette carte sauvegardée ?',
			MODAL_SUBTITLE:
				'Cela supprimera votre carte (se terminant par {0}) des modes de paiement enregistrés. Vous devrez saisir à nouveau les détails de votre carte pour les paiements futurs.',
			REMOVE: 'Retirer',
			CANCEL: 'Annuler',
		},
		NO_SAVED_CARD: {
			TITLE: 'Vos cartes sauvegardées apparaîtront ici',
			SUBTITLE:
				'Vous pouvez enregistrer en toute sécurité les détails de votre carte au moment du paiement.',
		},
		LOGIN_MODAL: {
			TITLE: "S'identifier pour sauvegarder la carte",
			SUBTITLE: 'Pour un paiement sécurisé et plus rapide.',
		},
	},

	SUCCESSFULLY_SIGNED_IN: 'Vous vous êtes connecté·e avec succès !',
	SIGN_IN_FAILED: 'La connexion a échoué. Veuillez réessayer.',
	COMBOS_EQUAL_PAX_ERROR:
		'Veuillez sélectionner le même nombre de personnes pour les deux expériences.',
	DROPDOWN_EMPTY_STATE_ERROR_MESSAGE:
		'Veuillez choisir une option ci-dessous',
	SELECT_PREFERENCE_TO_CONTINUE: 'Sélectionnez une option pour continuer',
	SIGN_IN_BANNER: {
		HEADING: 'Avez-vous une réservation existante ?',
		SUBTEXT:
			'Connectez-vous pour voir vos billets, modifier votre réservation ou obtenir de l’aide de notre équipe.',
		BUTTON: 'Se connecter',
		MY_BOOKINGS_SUBTEXT:
			'Voir Mes billets pour voir vos billets, modifier votre réservation ou obtenir de l’aide de notre équipe.',
		MY_BOOKINGS: 'Mes billets',
	},
	COUNTRIES: {
		AUSTRALIA: 'Australie',
		UAE: 'Émirats arabes unis',
		SPAIN: 'Espagne',
		SINGAPORE: 'Singapour',
		MALAYSIA: 'Malaisie',
		POLAND: 'Pologne',
		FRANCE: 'France',
		UNITED_KINGDOM: 'Royaume-Uni',
		ITALY: 'Italie',
		PORTUGAL: 'Portugal',
		UNITED_STATES: 'États-Unis',
		GERMANY: 'Allemagne',
	},
	DROPS: {
		TITLE: 'Prix à {0} seulement. Tous les jours.',
		SUBTITLE:
			"Le meilleur de {0} s'offre à vous jusqu'à 80% de réduction. De nouvelles offres chaque jour, uniquement sur l'appli Headout.",
		NUDGE_CTA: 'Télécharger',
		CTA_BUTTON_MOBILE: "Télécharger l'appli",
		ON: 'sur',
		EXIT_INTENT: {
			DOWNLOAD_APP: "Télécharger l'appli",
			NOT_NOW: `Je profite de la prochaine offre`,
		},
		RIVE: {
			ROME: {
				MWEB_ExperienceName: [
					'Colisée',
					'Cours de préparation de pizzas',
					'Basilique Saint-Pierre',
				],
				DWEB_ExperienceName: [
					"Plongez dans l'histoire du Colisée",
					'Préparez une pizza fraîche comme un·e local·e',
					'Admirez la Basilique Saint-Pierre',
				],
			},
			PARIS: {
				MWEB_ExperienceName: [
					'Tour Eiffel',
					'Croisière sur la Seine',
					'Notre-Dame',
				],
				DWEB_ExperienceName: [
					'Vues imprenables depuis la Tour Eiffel',
					'Croisière sur la Seine',
					'Découvrez la majestueuse Notre-Dame',
				],
			},
		},
	},
	MIN_PAX_ERROR:
		'Veuillez sélectionner un minimum de {0} personnes pour cette expérience.',
	SEATS_INFO: 'Informations sur les places assises',
	PAYMENT_FAILURE_MODAL: {
		INVENTORY_FAILURE_HEADING: 'Votre horaire est épuisé',
		SELECT_CTA_TYPE: 'Trouver un autre créneau horaire',
	},

	PICKUP_FIELD_CHECKOUT: {
		HEADER_TITLE: 'Détails de la prise en charge',
		HEADER_SUBTITLE:
			'Vous pouvez rechercher un hôtel, un lieu ou une adresse.',
		MODAL_POPUP_TITLE: 'Sélectionnez votre lieu de prise en charge',
		PICKUP_AVAILABLE: 'Prise en charge possible',
		PICKUP_NOT_AVAILABLE:
			"La prise en charge n'est pas disponible ici. Choisissez parmi les lieux situés à proximité.",
		PICKUP_AVAILABLE_ANYWHERE:
			'La prise en charge est disponible partout dans la zone indiquée.',
		INPUT_LABEL: 'Point de prise en charge',
		INPUT_LABEL_COMBO: 'Point de prise en charge | {0}',
		INPUT_PLACEHOLDER: 'Chercher un hôtel, un lieu ou une adresse',
		SEARCH_CONTAINER: {
			SEARCH_PLACEHOLDER_PREDEFINED:
				'Entrez votre adresse pour trouver un point de prise en charge à proximité.',
			SEARCH_PLACEHOLDER_AREA:
				'Chercher un hôtel, un lieu ou une adresse',
			SEARCH_CLEAR_TEXT: 'Annuler',
			PREDEFINED_LOCATIONS: '{0} lieu(x)',
		},
		PICKUP_CONFIRM_LOCATION_POPUP: {
			TITLE: 'Votre sélection',
			SELECT_ANOTHER_LOCATION: 'Sélectionner un autre lieu',
			CONFIRM: 'Confirmer',
			INVALID_LOCATION: "La prise en charge n'est pas disponible ici.",
			BANNER_TEXT: {
				INVALID_LOCATION:
					"La prise en charge n'est pas disponible ici. Sélectionnez un autre lieu.",
				INVALID_LOCATION_AREA:
					"La prise en charge n'est pas disponible ici. Sélectionnez une zone surlignée.",
			},
		},
		LOCATE_ON_MAP: 'Localiser sur la carte',
		VIEW_ON_MAP: 'Voir sur la carte',
		VIEW_LIST: 'Voir la liste',
		TIMING_CONTENT: {
			EXACT_TIME: 'Vous serez pris·e en charge à {0}.',
			ABSOLUTE_TIME_RANGE:
				'Vous serez pris·e en charge entre {0} et {1}.',
			RELATIVE_TIME_RANGE:
				'Vous serez pris·e en charge {0} à {1} minutes avant le début de votre expérience',
		},
		GLOBAL_NOTES: {
			READ_MORE: 'En savoir plus',
			READ_LESS: 'Lire moins',
		},
		PICKUP_SEARCH_RESULT: {
			DISTANCE_TEXT: '{0} away',
		},
	},

	BETWEEN: 'Entre',
	CANCEL_FREE_TILL_START:
		'Vous pouvez annuler gratuitement jusqu’à l’approche du début de l’expérience.',
	CANCEL_FREE_UNTIL: "Annulez gratuitement jusqu'au",
	CANCEL_FREE: 'Annuler gratuitement',
	UNTIL: "jusqu'au",
	BNPL_DESCRIPTION:
		"Réservez aujourd'hui gratuitement. Annulez gratuitement jusqu'à {0} heures avant le début de votre expérience. Vous pouvez sélectionner cette option lors du paiement.",
	MEETING_POINT_DETAILS:
		'Votre point de rencontre exact sera affiché sur la page suivante, en fonction de vos sélections.',
	PICKUP_AVAILABLE: 'Prise en charge possible',
	STAY_UNTIL_CLOSING: "Restez et explorez jusqu'à la fermeture à",
	PICKUP_DESCRIPTION:
		'Vous pouvez sélectionner votre point de prise en charge préféré sur la page suivante.',
	DEX_AUDIOGUIDE: {
		TITLE: 'Immersive AI audio guide for {0}',
		SUBTITLE: 'Included with your ticket',
		CTA_BUTTON_MOBILE: 'Download the app',
		ON: 'on',
		EXIT_INTENT: {
			DOWNLOAD_APP: 'Download the app',
			NOT_NOW: `I'll grab the next deal`,
		},
		DOWNLOAD_DEX: 'Download Dex and explore with stories, maps, & audio.',
		COPIED: 'Copied!',
		INVITE_CODE: 'Invite code: {0}',
		ENTER_CODE:
			'Enter the code in Dex to unlock audio guide. Share with your friends too!',
		AI_GUIDE_BOOSTER_TEXT: 'Audioguide IA inclus',
		IMMERSIVE_AI_GUIDE_BOOSTER_TEXT: 'Comprend un audioguide IA immersif',
		DESCRIPTOR: {
			TITLE: 'Comprend un audioguide IA immersif',
			DESCRIPTION:
				'Téléchargez Dex pour une expérience interactive avec des histoires, des cartes et audio.',
		},
		WITH: 'avec',
	},
	VIEW_FROM_SEATS: {
		MWEB_BANNER: "Cliquez sur n'importe quel siège pour vérifier sa vue",
		DWEB_BANNER: "Survolez n'importe quel siège pour vérifier sa vue",
		SEAT_NAVIGATION: 'Siège {0} sur {1}',
		VIEW_FROM_SEAT: 'Vue depuis le siège',
		VIEW_FROM_SEATS_AI_GENERATED_IMAGE:
			'Vues générées par IA offrant un aperçu précis.',
	},
	CURRENCY_TOOLTIP:
		'Les prix sont affichés en dollars américains ($). Changez la devise ici.',
	GUIDE_PROFILES: {
		BADGE_TITLE: 'Expert guides',
		BANNER_TITLE: 'Tap to meet our guides',
		KNOW_MORE: 'Know more',
		MODAL_TITLE: 'Meet the experts behind the tour',
		MODAL_SUBTITLE:
			'You’ll be matched with the best available guide. Meet some of them here.',
		REVIEWS_SECTION_TITLE: 'Hear from our guests',
	},
	PRODUCT_BOOSTERS: {
		MONTHLY_BOOSTER: '{0} booked last month',
		LIFETIME_BOOSTER: '{0} booked this',
	},
	PAY_NOW: {
		HEADING: 'Payer maintenant avec',
		BNPL_SAVED_CARD_TITLE:
			'La carte utilisée pour confirmer votre réservation',
		OTHER_PAYMENT_METHOD_TITLE: 'Une autre méthode de paiement',
		EXPIRES_ON: 'Expire le ',
	},
	MAP_INTERACTION_BLOCKING_OVERLAY_TEXT:
		'Utilisez deux doigts pour déplacer la carte',
	PAYMENT_DUE: 'Paiement en attente',
	VOUCHER_BNPL_PAY_NOW:
		'Votre carte sera débitée de <span class="emphasis">{0}, {1}</span> le <span class="emphasis">{1}, {2}</span> heure locale. Pour régler immédiatement, cliquez sur <span class="emphasis">Payer maintenant</span>.',
	SCHEDULE_PAYMENT_FAILED: 'Le paiement prévu a échoué',
	SCHEDULE_PAYMENT_FAILED_DESCRIPTION:
		'Pas d\'inquiétude : votre réservation ne sera pas annulée si vous réglez avant le <span class="emphasis">{0}, {1}</span>, heure locale.',
	GUARANTEE_PAGE: {
		HERO: {
			PRIMARY_HEADING: 'Headout',
			SECONDARY_HEADING: 'la protection de vos réservations',
			DESCRIPTION:
				"Nous faisons le maximum pour que votre expérience soit inoubliable. C'est normal, vous le méritez.",
		},
		CARDS: [
			{
				TITLE: 'Billets garantis à 100 %',
				DETAILS:
					"Nous vous enverrons toujours des billets valides correspondant exactement à votre réservation et à temps pour votre visite. Si jamais nous ne parvenons pas à vous envoyer les bons billets, nous corrigerons le tir rapidement et bien avant votre visite. Si le problème n'est pas résolu, vous serez immédiatement remboursé·e.",
			},
			{
				TITLE: 'Expérience garantie 100 %',
				DETAILS:
					"Votre expérience se déroulera comme indiqué. Si une attraction est fermée ou si notre partenaire local annule, vous serez immédiatement redirigé·e vers une expérience similaire ou meilleure. Si vous n'êtes pas satisfait·e, vous serez immédiatement remboursé·e.",
			},
			{
				TITLE: 'Assistance garantie à 100 %',
				DETAILS:
					"Vous n'êtes jamais seul·e. Nous sommes disponibles 24h/24 et 7j/7 en plusieurs langues par e-mail, téléphone ou chat, et nous nous efforçons de répondre à toutes les demandes dans les 48 heures. En cas de retard prévisible dû à des contraintes liées à nos partenaires sur place, nous vous informerons toujours clairement dans les 24 heures après nous avoir contactés.",
			},
		],
		FAQ: {
			TITLE: 'Foire aux questions :',
			ITEMS: [
				{
					ID: 'promise-include',
					QUESTION:
						'Toutes les réservations sont-elles couvertes par Headout Promise ?',
					SECTIONS: [
						{
							DESCRIPTION:
								"Oui. Chaque réservation effectuée sur notre site web et notre appli est automatiquement couverte par Headout Promise. Il n'y a rien de plus à acheter ou à choisir",
							LinkText:
								"Veuillez vous référer aux conditions d'utilisation pour plus de détails.",
						},
					],
					DEFAULT_EXPANDED: true,
				},
				{
					ID: 'protected-against',
					QUESTION:
						"Qu'est-ce qui est garanti dans le cadre de Headout Promise ?",
					SECTIONS: [
						{
							TITLE: 'Garantie des billets',
							DESCRIPTION:
								'Couvre les billets incorrects, retardés ou non fonctionnels causés par une erreur de Headout. Ne couvre pas les mauvaises options sélectionnées par vous ou les défaillances du système du site.',
						},
						{
							TITLE: "Garantie d'expérience",
							DESCRIPTION:
								"Couvre les fermetures imprévues de sites, les annulations dues à des partenaires, les absences de guides ou l'absence d'éléments clés de votre réservation. Ne couvre pas les annulations d'utilisateurs, les arrivées tardives, les problèmes liés aux conditions météorologiques ou à l'affluence, ou les attentes subjectives.",
						},
						{
							TITLE: "Garantie d'assistance",
							DESCRIPTION:
								"Accès 24 h/24 et 7 j/7 à notre équipe pour obtenir de l'aide avant, pendant et après votre expérience. Nous offrons une assistance dans plusieurs langues. Veuillez vous référer aux conditions d'utilisation dont le lien figure ci-dessous pour plus de détails.",
						},
					],
					DEFAULT_EXPANDED: false,
				},
				{
					ID: 'not-covered',
					QUESTION:
						'Que se passe-t-il si les garanties ne sont pas respectées ?',
					ANSWER: "Si la garantie du billet ou de l'expérience n'est pas respectée, nous essaierons d'abord de résoudre le problème. Si nous ne sommes pas en mesure de le faire, nous vous rembourserons. Tout au long du processus, nous vous tiendrons informé·e de manière claire et proactive dans le cadre de notre garantie d'assistance 24 h/24 et 7 j/7.",
					DEFAULT_EXPANDED: false,
				},
				{
					ID: 'claim-benefits',
					QUESTION:
						'Comment puis-je faire valoir les avantages de la promesse Headout  ?',
					ANSWER: "Il vous suffit de contacter l'assistance 24 h/24 et 7 j/7 de Headout, de partager les détails de votre réservation et nous nous occupons du reste.",
					DEFAULT_EXPANDED: false,
				},
			],
		},
	},
	PROCESSING_YOUR_PAYMENT: 'Paiement en cours',
	CONFIRMATION_PAGE_ANIMATION: {
		THIS_EXPERIENCE_IS: 'Cette expérience proposée',
		POWERED_BY: 'par',
		CURATED_EXPERIENCE_MESSAGE:
			"Headout propose <gradient>des milliers d'expériences</gradient> dans le monde entier",
		TRUST_METRICS_MESSAGE:
			"<gradient>{0} millions de visiteurs</gradient> ravis et <gradient>5 millions</gradient> d'avis vérifiés",
		PAYMENT_SUCCESSFUL: 'Paiement réussi',
		WORLD_WIDE_EXPERIENCES_MESSAGE:
			'<gradient>{0} millions de visiteurs</gradient> font confiance à Headout pour <gradient>plus de 10 000 expériences</gradient>',
		FOR_YOUR_NEXT_EXPERIENCE: 'Votre prochaine expérience vous attend !',
	},
	RAFFLE_TERMS: {
		TITLE: 'Tirage au sort de Noël – Conditions générales',
		LAST_UPDATED: '15 décembre 2025',
		DISCLAIMER: 'Avertissement :',
		DISCLAIMER_NOTE:
			'Cette traduction a été générée à l’aide d’une traduction automatique. Elle est fournie uniquement à titre informatif. En cas de divergence ou d’ambiguïté, la version originale anglaise prévaudra. Seule la version anglaise est juridiquement contraignante.',
		INTRODUCTION:
			'En participant au Tirage au sort de Noël (« Promotion »), vous acceptez d’être lié par les présentes Conditions générales.',
		SECTIONS: [
			{
				title: 'Éligibilité et participation',
				items: [
					{
						text: 'La Promotion est ouverte aux personnes qui :',
						subItems: [
							'ont dix-huit (18) ans ou plus au moment de la participation.',
							'se connectent à l’application mobile Headout pendant la période de la Promotion.',
						],
					},
					'Aucun achat ni paiement n’est requis.',
					'Les employés de Headout, de ses sociétés affiliées, agences et leurs proches ne sont pas éligibles.',
					'La Promotion n’est pas ouverte aux personnes dont la participation est interdite par la loi.',
				],
			},
			{
				title: 'Période de la Promotion',
				items: [
					'La Promotion commence le 15 décembre 2025 et se termine le 7 janvier 2026 (« Période de la Promotion »).',
				],
			},
			{
				title: 'Critères de sélection',
				items: [
					'Headout se réserve le droit exclusif de sélectionner les utilisateurs éligibles.',
					'Headout est l’autorité finale pour toute décision liée à la Promotion.',
					'Toutes les décisions sont définitives et contraignantes.',
				],
			},
			{
				title: 'Récompense',
				items: [
					'Trois (3) utilisateurs recevront chacun 500 € en crédits Headout.',
					'Les gagnants seront informés le 10 janvier 2026.',
					'Les crédits sont valables pendant 3 mois à compter de leur attribution.',
					'Les crédits ne sont ni transférables, ni remboursables, ni échangeables contre de l’argent.',
				],
			},
			{
				title: 'Disqualification',
				items: [
					'Headout peut disqualifier tout utilisateur en cas de fraude ou de manipulation.',
				],
			},
			{
				title: 'Limitation de responsabilité',
				items: [
					'Headout décline toute responsabilité dans la mesure permise par la loi.',
					'La participation est volontaire.',
					'Aucune relation contractuelle supplémentaire n’est créée.',
					'Headout peut modifier ou annuler la Promotion à tout moment.',
					'Il s’agit d’une promotion gratuite et non d’un jeu de hasard.',
				],
			},
			{
				title: 'Divers',
				items: [
					'Les données personnelles sont traitées conformément au RGPD.',
					'Ces Conditions sont régies par le droit de l’État de New York, États-Unis.',
				],
			},
		],
	},
};
