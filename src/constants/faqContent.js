import { openChat } from 'Utils/chatUtils';
import { FAQ_POI_IDS, FAQS_CONFIRMATION_TYPE } from 'Constants/constants';

const QIDS = {
	COMMON: {
		CANCELLATION: 'CMN_CANCELLATION',
		CONFIRMATION_WHEN: 'CMN_CONFIRM_WHEN',
		BOOKING_POLICY: 'CMN_BOOKING_POLICY',
		BOOKING_FEE: 'CMN_BOOKING_FEE',
		TICKETS_CHILDREN: 'CMN_TICKETS_CHILDREN',
		EXPERIENCE_DURATION: 'CMN_EXPERIENCE_DURATION',
		CAN_BE_USED_BY_ANOTHER: 'CMN_CAN_USED_BY_ANOTHER',
		UNABLE_TO_SELECT_MORE: 'CMN_UNABLE_TO_SELECT_MORE',
		BOOKING_FOR_MULTIPLE: 'CMN_MULTIPLE_BOOKING',
		PAYMENT_MODES: 'CMN_PAYMENT_MODES',
	},

	DEFAULT: {
		OPERATIONAL_HOURS: 'DFLT_OPERATIONAL_HRS',
		UNABLE_TO_SELECT_DATE: 'DFLT_UNABLE_TO_SELECT_DATE',
	},

	DUBAI_SAFARI_PARK: {
		CANCELLATION: 'DSF_CANCELLATION',
		TICKETS_DIFFERENCE: 'DSF_TICKETS_DIFFERENCE',
		PERSONAL_CARS: 'DSF_PERSONAL_CAR',
		FOOD_STALS: 'DSF_FOOD_STALS',
		DATE_UNAVAILABLE: 'DSF_DATE_UNAVALBL',
		TICKETS_KIDS: 'DSF_TICKETS_KIDS',
	},

	VATICAN_AND_CISTINE: {
		DISABLED: 'VNC_DISABLED',
		SAINT_PETERS_BASILICA: 'VNC_SAINT_PETERS_BASILICA',
	},

	DUBAI_FRAME: {
		VALIDITY: 'DF_VALIDITY',
		DATE_UNAVAILABLE: 'DF_DATE_UNAVAILABLE',
	},

	BURJ: {
		RESCHEDULE: 'BURJ_RESCHEDULE',
		PASSPORT: 'BURJ_PASSPORT',
	},

	IMG: {
		TOURISTS_OR_RESIDENTS: 'IMG_TOURISTS_OR_RESIDENTS',
		RIDES: 'IMG_RIDES',
		FAST_TRACK_ACCESS: 'IMG_FAST_TRACK_ACCESS',
		REDUCED_PRICE: 'IMG_REDUCED_PRICE',
		ENTRY_CHILDREN: 'IMG_ENTRY_CHILDREN',
	},

	GARDENS_BY_THE_BAY: {
		TIME_SLOTS: 'GBTB_TIME_SLOTS',
		WHAT_IF_RAIN: 'GBTB_WHAT_IF_RAIN',
	},

	GARDEN_GLOW: {
		AGE_LIMIT: 'GG_AGE_LIMIT',
		VALIDITY: 'GG_VALIDITY',
		CARRY_FOOD: 'GG_CARRY_FOOD',
	},

	FLORAL_FANTASY: {
		AGE_LIMIT: 'FF_AGE_LIMIT',
		TIME_SLOTS: 'FF_TIME_SLOTS',
		WHAT_IF_RAIN: 'FF_WHAT_IF_RAIN',
	},
	PHILLIP_ISLAND_NATURE_PARK: {
		ARRIVAL_BEFORE_EXP: 'PHILLIP_ISLAND_ARRIVAL_BEFORE_EXP',
	},
	INTERLAKEN_TANDEM_PARAGLIDING: {
		BUYING_RESTRICTIONS: 'INTERLAKEN_TANDEM_PARAGLIDING_RESTRICTIONS',
	},
};

const getHrefs = (lang = 'en') => {
	const HREFS = {
		ST_PETERS_BASILICA_CAT: '/st-peters-basilica-tickets-c-592/?filters=1',
	};
	Object.keys(HREFS).forEach(function (key) {
		HREFS[key] = lang + HREFS[key];
	});
	return HREFS;
};

const PENGUIN_CALENDAR_URL =
	'https://cdn-imgix-open.headout.com/Meeting+Points/Penguin-Calendar.pdf';

const getQNAs = (lang, strings) => {
	const {
		PLACEHOLDERS,
		COMMON,
		DEFAULT,
		DUBAI_SAFARI_PARK,
		VATICAN_AND_CISTINE,
		DUBAI_FRAME,
		BURJ,
		IMG,
		GARDENS_BY_THE_BAY,
		GARDEN_GLOW,
		FLORAL_FANTASY,
		PHILLIP_ISLAND_NATURE_PARK,
		INTERLAKEN_TANDEM_PARAGLIDING,
	} = strings.FAQS;

	const Hrefs = getHrefs(lang);

	const commonQuestions = {
		cancellation: cancellationPolicy => {
			if (!cancellationPolicy) {
				return null;
			}
			const question = COMMON.CANCELLATION.QUESTION;
			const qid = QIDS.COMMON.CANCELLATION;

			if (/<(p|li)>/.test(cancellationPolicy)) {
				let answer = cancellationPolicy.match(
					/<(p|li)>(.*)<\/(p|li)>/,
				)[2];
				answer = answer.endsWith('.') ? answer : answer.concat('.');
				return { qid, question, answer };
			}
			return { qid, question, answer: cancellationPolicy };
		},

		confirmationWhen: confirmationType => {
			const {
				INSTANT,
				NON_INSTANT,
				HOURS_24_TO_48,
			} = FAQS_CONFIRMATION_TYPE;

			const qid = QIDS.COMMON.CONFIRMATION_WHEN;
			const question = COMMON.CONFIRMATION_WHEN.QUESTION;
			let answer;
			switch (confirmationType) {
				case INSTANT:
					answer = COMMON.CONFIRMATION_WHEN.ANSWER.INSTANT;
					break;
				case NON_INSTANT:
					answer = COMMON.CONFIRMATION_WHEN.ANSWER.NON_INSTANT;
					break;
				case HOURS_24_TO_48:
					answer = COMMON.CONFIRMATION_WHEN.ANSWER.HOURS_24_TO_48;
					break;
				default:
					break;
			}
			return { qid, question, answer };
		},

		changesPolicy: (isStrictBookingPolicy, amendableUntil) => {
			if (isStrictBookingPolicy === null) {
				return null;
			}

			const question = COMMON.BOOKING_POLICY.QUESTION;
			const qid = QIDS.COMMON.BOOKING_POLICY;
			let answer;

			if (isStrictBookingPolicy) {
				answer = strings.formatString(
					COMMON.BOOKING_POLICY.ANSWER.STRICT,
					<button onClick={() => openChat()}>
						{PLACEHOLDERS.HERE}
					</button>,
				);
			} else {
				const shortenedAmendableUntil =
					amendableUntil > 72
						? Math.floor(amendableUntil / 24)
						: amendableUntil;
				const daysOrHours =
					amendableUntil > 72
						? PLACEHOLDERS.DAYS
						: PLACEHOLDERS.HOURS;
				answer = strings.formatString(
					COMMON.BOOKING_POLICY.ANSWER.FLEXI,
					shortenedAmendableUntil,
					daysOrHours,
				);
			}
			return { qid, question, answer };
		},

		bookingFee: bookingFee =>
			bookingFee
				? {
						qid: QIDS.COMMON.BOOKING_FEE,
						question: COMMON.BOOKING_FEE.QUESTION,
						answer: COMMON.BOOKING_FEE.ANSWER,
				  }
				: null,

		ticketsForChildren: (minAge, isTicketRequiredForMinAge = false) => {
			if (!minAge) return null;

			const qid = QIDS.COMMON.TICKETS_CHILDREN;
			const question = COMMON.TICKETS_CHILDREN.QUESTION;
			const answer = isTicketRequiredForMinAge
				? strings.formatString(
						COMMON.TICKETS_CHILDREN.ANSWER.WITH_TICKET,
						minAge,
				  )
				: strings.formatString(
						COMMON.TICKETS_CHILDREN.ANSWER.NO_TICKET,
						minAge,
				  );

			return { qid, question, answer };
		},

		durationOfExperience: (isFixedDuration, experienceDuration) => ({
			qid: QIDS.COMMON.EXPERIENCE_DURATION,
			question: COMMON.EXPERIENCE_DURATION.QUESTION,
			answer: isFixedDuration
				? strings.formatString(
						COMMON.EXPERIENCE_DURATION.ANSWER.FIXED,
						experienceDuration,
				  )
				: COMMON.EXPERIENCE_DURATION.ANSWER.FLEXI,
		}),

		canTicketBeUsedByAnotherPerson: (certain = false, experienceName) => ({
			qid: QIDS.COMMON.CAN_BE_USED_BY_ANOTHER,
			question: COMMON.CAN_BE_USED_BY_ANOTHER.QUESTION,
			answer: certain
				? strings.formatString(
						COMMON.CAN_BE_USED_BY_ANOTHER.ANSWER.YES,
						experienceName,
				  )
				: COMMON.CAN_BE_USED_BY_ANOTHER.ANSWER.MAYBE,
		}),

		unableToSelectMoreTickets: {
			qid: QIDS.COMMON.UNABLE_TO_SELECT_MORE,
			question: COMMON.UNABLE_TO_SELECT_MORE.QUESTION,
			answer: strings.formatString(
				COMMON.UNABLE_TO_SELECT_MORE.ANSWER,
				<button onClick={() => openChat()}>{PLACEHOLDERS.HERE}</button>,
			),
		},

		bookingForMultiple: (isInfoRequiredForAllPax = false) =>
			isInfoRequiredForAllPax
				? null
				: {
						qid: QIDS.COMMON.BOOKING_FOR_MULTIPLE,
						question: COMMON.BOOKING_FOR_MULTIPLE.QUESTION,
						answer: COMMON.BOOKING_FOR_MULTIPLE.ANSWER,
				  },
		modesOfPayment: {
			qid: QIDS.COMMON.PAYMENT_MODES,
			question: COMMON.PAYMENT_MODES.QUESTION,
			answer: COMMON.PAYMENT_MODES.ANSWER,
		},
	};

	const defaultQuestions = {
		selectionPage: ({
			cancellationPolicy,
			confirmationType,
			isStrictBookingPolicy,
			amendableUntil = null,
			operationalHours,
		}) => [
			commonQuestions.cancellation(cancellationPolicy),

			commonQuestions.confirmationWhen(confirmationType),

			commonQuestions.changesPolicy(
				isStrictBookingPolicy,
				amendableUntil,
			),

			operationalHours
				? {
						qid: QIDS.DEFAULT.OPERATIONAL_HOURS,
						question: DEFAULT.OPERATIONAL_HOURS.QUESTION,
						answer: `${operationalHours}`,
				  }
				: null,

			{
				qid: QIDS.DEFAULT.UNABLE_TO_SELECT_DATE,
				question: DEFAULT.UNABLE_TO_SELECT_DATE.QUESTION,
				answer: DEFAULT.UNABLE_TO_SELECT_DATE.ANSWER,
			},
		],

		checkoutPage: ({
			cancellationPolicy,
			bookingFee,
			minAge,
			isTicketRequiredForMinAge,
			isFixedDuration,
			experienceDuration,
			isInfoRequiredForAllPax,
		}) => [
			commonQuestions.cancellation(cancellationPolicy),

			commonQuestions.bookingFee(bookingFee),

			commonQuestions.ticketsForChildren(
				minAge,
				isTicketRequiredForMinAge,
			),

			commonQuestions.durationOfExperience(
				isFixedDuration,
				experienceDuration,
			),

			commonQuestions.canTicketBeUsedByAnotherPerson(),
			commonQuestions.unableToSelectMoreTickets,

			commonQuestions.bookingForMultiple(isInfoRequiredForAllPax),

			commonQuestions.modesOfPayment,
		],
	};

	const dubaiSafariParkQuestions = {
		selectionPage: [
			{
				qid: QIDS.DUBAI_SAFARI_PARK.CANCELLATION,
				question: DUBAI_SAFARI_PARK.CANCELLATION.QUESTION,
				answer: DUBAI_SAFARI_PARK.CANCELLATION.ANSWER,
			},
			{
				qid: QIDS.DUBAI_SAFARI_PARK.TICKETS_DIFFERENCE,
				question: DUBAI_SAFARI_PARK.TICKETS_DIFFERENCE.QUESTION,
				answer: DUBAI_SAFARI_PARK.TICKETS_DIFFERENCE.ANSWER,
			},
			{
				qid: QIDS.DUBAI_SAFARI_PARK.PERSONAL_CARS,
				question: DUBAI_SAFARI_PARK.PERSONAL_CARS.QUESTION,
				answer: DUBAI_SAFARI_PARK.PERSONAL_CARS.ANSWER,
			},
			{
				qid: QIDS.DUBAI_SAFARI_PARK.FOOD_STALS,
				question: DUBAI_SAFARI_PARK.FOOD_STALS.QUESTION,
				answer: DUBAI_SAFARI_PARK.FOOD_STALS.ANSWER,
			},
			{
				qid: QIDS.DUBAI_SAFARI_PARK.DATE_UNAVAILABLE,
				question: DUBAI_SAFARI_PARK.DATE_UNAVAILABLE.QUESTION,
				answer: DUBAI_SAFARI_PARK.DATE_UNAVAILABLE.ANSWER,
			},
		],

		checkoutPage: (
			cancellationPolicy,
			bookingFee,
			isFixedDuration,
			experienceDuration,
			isInfoRequiredForAllPax,
		) => [
			commonQuestions.cancellation(cancellationPolicy),

			commonQuestions.bookingFee(bookingFee),

			{
				qid: QIDS.DUBAI_SAFARI_PARK.TICKETS_KIDS,
				question: DUBAI_SAFARI_PARK.TICKETS_KIDS.QUESTION,
				answer: DUBAI_SAFARI_PARK.TICKETS_KIDS.ANSWER,
			},

			commonQuestions.durationOfExperience(
				isFixedDuration,
				experienceDuration,
			),
			commonQuestions.unableToSelectMoreTickets,
			commonQuestions.bookingForMultiple(isInfoRequiredForAllPax),
			commonQuestions.modesOfPayment,
		],
	};

	const vaticanAndSistineQuestions = {
		selectionPage: (cancellationPolicy, confirmationType) => [
			commonQuestions.cancellation(cancellationPolicy),
			commonQuestions.confirmationWhen(confirmationType),
			{
				qid: QIDS.VATICAN_AND_CISTINE.DISABLED,
				question: VATICAN_AND_CISTINE.DISABLED.QUESTION,
				answer: VATICAN_AND_CISTINE.DISABLED.ANSWER,
			},
			{
				qid: QIDS.VATICAN_AND_CISTINE.SAINT_PETERS_BASILICA,
				question: VATICAN_AND_CISTINE.SAINT_PETERS_BASILICA.QUESTION,

				answer: strings.formatString(
					VATICAN_AND_CISTINE.SAINT_PETERS_BASILICA.ANSWER,
					<a
						href={Hrefs.ST_PETERS_BASILICA_CAT}
						target='_blank'
						rel='noreferrer noopener'
					>
						{PLACEHOLDERS.HERE}
					</a>,
				),
			},
		],
		checkoutPage: (
			cancellationPolicy,
			minAge,
			isFixedDuration,
			experienceDuration,
			isInfoRequiredForAllPax,
		) => [
			commonQuestions.cancellation(cancellationPolicy),

			commonQuestions.ticketsForChildren(minAge),
			commonQuestions.durationOfExperience(
				isFixedDuration,
				experienceDuration,
			),
			commonQuestions.canTicketBeUsedByAnotherPerson(),
			commonQuestions.unableToSelectMoreTickets,
			commonQuestions.bookingForMultiple(isInfoRequiredForAllPax),
			commonQuestions.modesOfPayment,
		],
	};

	const dubaiFrameQuestions = {
		selectionPage: (cancellationPolicy, confirmationType) => [
			commonQuestions.cancellation(cancellationPolicy),
			commonQuestions.confirmationWhen(confirmationType),
			{
				qid: QIDS.DUBAI_FRAME.VALIDITY,
				question: DUBAI_FRAME.VALIDITY.QUESTION,
				answer: strings.formatString(
					DUBAI_FRAME.VALIDITY.ANSWER,
					PLACEHOLDERS.DUBAI_FRAME_TCKTS,
				),
			},
			{
				qid: QIDS.DUBAI_FRAME.DATE_UNAVAILABLE,
				question: DUBAI_FRAME.DATE_UNAVAILABLE.QUESTION,
				answer: strings.formatString(
					DUBAI_FRAME.DATE_UNAVAILABLE.ANSWER,
					<button onClick={() => openChat()}>
						{PLACEHOLDERS.HERE}
					</button>,
				),
			},
		],
		checkoutPage: (
			cancellationPolicy,
			bookingFee,
			isFixedDuration,
			experienceDuration,
			isInfoRequiredForAllPax,
		) => [
			commonQuestions.cancellation(cancellationPolicy),

			commonQuestions.bookingFee(bookingFee),
			commonQuestions.ticketsForChildren(3),
			commonQuestions.durationOfExperience(
				isFixedDuration,
				experienceDuration,
			),
			commonQuestions.canTicketBeUsedByAnotherPerson(),
			commonQuestions.bookingForMultiple(isInfoRequiredForAllPax),
			commonQuestions.modesOfPayment,
		],
	};

	const burjQuestions = {
		selectionPage: (
			cancellationPolicy,
			isStrictBookingPolicy,
			amendableUntil,
		) => [
			commonQuestions.cancellation(cancellationPolicy),

			commonQuestions.changesPolicy(
				isStrictBookingPolicy,
				amendableUntil,
			),
			{
				qid: QIDS.BURJ.RESCHEDULE,
				question: BURJ.RESCHEDULE.QUESTION,
				answer: BURJ.RESCHEDULE.ANSWER,
			},
			{
				qid: QIDS.BURJ.PASSPORT,
				question: BURJ.PASSPORT.QUESTION,
				answer: BURJ.PASSPORT.ANSWER,
			},
		],

		checkoutPage: (
			cancellationPolicy,
			bookingFee,
			isFixedDuration,
			experienceDuration,
			isInfoRequiredForAllPax,
		) => [
			commonQuestions.cancellation(cancellationPolicy),

			commonQuestions.bookingFee(bookingFee),
			commonQuestions.ticketsForChildren(3),
			commonQuestions.durationOfExperience(
				isFixedDuration,
				experienceDuration,
			),
			commonQuestions.canTicketBeUsedByAnotherPerson(),
			commonQuestions.bookingForMultiple(isInfoRequiredForAllPax),
			commonQuestions.modesOfPayment,
		],
	};

	const imgQuestions = {
		selectionPage: cancellationPolicy => [
			commonQuestions.cancellation(cancellationPolicy),
			{
				qid: QIDS.IMG.TOURISTS_OR_RESIDENTS,
				question: IMG.TOURISTS_OR_RESIDENTS.QUESTION,
				answer: IMG.TOURISTS_OR_RESIDENTS.ANSWER,
			},
			{
				qid: QIDS.IMG.RIDES,
				question: IMG.RIDES.QUESTION,
				answer: (
					<>
						{IMG.RIDES.ANSWER[0]}
						<span className='mb-1 block' />
						{strings.formatString(
							IMG.RIDES.ANSWER[1],
							PLACEHOLDERS.IMG_FAST_TRACK,
						)}
						<span className='mb-1 block' />

						{strings.formatString(
							IMG.RIDES.ANSWER[2],
							PLACEHOLDERS.IMG_UNLIMITED,
						)}
					</>
				),
			},
			{
				qid: QIDS.IMG.FAST_TRACK_ACCESS,
				question: IMG.FAST_TRACK_ACCESS.QUESTION,
				answer: strings.formatString(
					IMG.FAST_TRACK_ACCESS.ANSWER,
					PLACEHOLDERS.FAST_TRACK_ACCESS,
				),
			},
			{
				qid: QIDS.IMG.REDUCED_PRICE,
				question: IMG.REDUCED_PRICE.QUESTION,
				answer: IMG.REDUCED_PRICE.ANSWER,
			},
		],
		checkoutPage: (
			cancellationPolicy,
			isFixedDuration,
			experienceDuration,
			isInfoRequiredForAllPax,
		) => [
			commonQuestions.cancellation(cancellationPolicy),
			{
				qid: QIDS.IMG.ENTRY_CHILDREN,
				question: IMG.ENTRY_CHILDREN.QUESTION,
				answer: IMG.ENTRY_CHILDREN.ANSWER,
			},
			commonQuestions.durationOfExperience(
				isFixedDuration,
				experienceDuration,
			),
			commonQuestions.unableToSelectMoreTickets,
			commonQuestions.bookingForMultiple(isInfoRequiredForAllPax),
			commonQuestions.modesOfPayment,
		],
	};

	const gardensByTheBayQuestions = {
		selectionPage: (
			cancellationPolicy,
			isStrictBookingPolicy,
			amendableUntil,
		) => [
			commonQuestions.cancellation(cancellationPolicy),
			{
				qid: QIDS.GARDENS_BY_THE_BAY.TIME_SLOTS,
				question: GARDENS_BY_THE_BAY.TIME_SLOTS.QUESTION,
				answer: GARDENS_BY_THE_BAY.TIME_SLOTS.ANSWER,
			},
			commonQuestions.changesPolicy(
				isStrictBookingPolicy,
				amendableUntil,
			),
			{
				qid: QIDS.GARDENS_BY_THE_BAY.WHAT_IF_RAIN,
				question: GARDENS_BY_THE_BAY.WHAT_IF_RAIN.QUESTION,
				answer: GARDENS_BY_THE_BAY.WHAT_IF_RAIN.ANSWER,
			},
		],
		checkoutPage: (
			cancellationPolicy,
			isFixedDuration,
			experienceDuration,
			isInfoRequiredForAllPax,
		) => [
			commonQuestions.cancellation(cancellationPolicy),

			commonQuestions.ticketsForChildren(3),
			commonQuestions.durationOfExperience(
				isFixedDuration,
				experienceDuration,
			),
			commonQuestions.canTicketBeUsedByAnotherPerson(
				true,
				'Gardens by the Bay',
			),
			commonQuestions.unableToSelectMoreTickets,
			commonQuestions.bookingForMultiple(isInfoRequiredForAllPax),
			commonQuestions.modesOfPayment,
		],
	};

	const gardenGlowQuestions = {
		selectionPage: (
			cancellationPolicy,
			confirmationType,
			isStrictBookingPolicy,
			amendableUntil = null,
		) => [
			commonQuestions.cancellation(cancellationPolicy),
			commonQuestions.confirmationWhen(confirmationType),
			{
				qid: QIDS.GARDEN_GLOW.VALIDITY,
				question: GARDEN_GLOW.VALIDITY.QUESTION,
				answer: GARDEN_GLOW.VALIDITY.ANSWER,
			},
			commonQuestions.changesPolicy(
				isStrictBookingPolicy,
				amendableUntil,
			),
			{
				qid: QIDS.GARDEN_GLOW.CARRY_FOOD,
				question: GARDEN_GLOW.CARRY_FOOD.QUESTION,
				answer: GARDEN_GLOW.CARRY_FOOD.ANSWER,
			},
		],

		checkoutPage: (
			cancellationPolicy,
			isFixedDuration,
			experienceDuration,
			isInfoRequiredForAllPax,
		) => [
			commonQuestions.cancellation(cancellationPolicy),

			{
				qid: QIDS.GARDEN_GLOW.AGE_LIMIT,
				question: GARDEN_GLOW.AGE_LIMIT.QUESTION,
				answer: GARDEN_GLOW.AGE_LIMIT.ANSWER,
			},
			commonQuestions.durationOfExperience(
				isFixedDuration,
				experienceDuration,
			),
			commonQuestions.canTicketBeUsedByAnotherPerson(true, 'Garden Glow'),
			commonQuestions.bookingForMultiple(isInfoRequiredForAllPax),
			commonQuestions.modesOfPayment,
		],
	};

	const floralFantasyQuestions = {
		selectionPage: (
			cancellationPolicy,
			isStrictBookingPolicy,
			amendableUntil = null,
		) => [
			commonQuestions.cancellation(cancellationPolicy),
			{
				qid: QIDS.FLORAL_FANTASY.TIME_SLOTS,
				question: FLORAL_FANTASY.TIME_SLOTS.QUESTION,
				answer: FLORAL_FANTASY.TIME_SLOTS.ANSWER,
			},
			commonQuestions.changesPolicy(
				isStrictBookingPolicy,
				amendableUntil,
			),
			{
				qid: QIDS.FLORAL_FANTASY.WHAT_IF_RAIN,
				question: FLORAL_FANTASY.WHAT_IF_RAIN.QUESTION,
				answer: FLORAL_FANTASY.WHAT_IF_RAIN.ANSWER,
			},
		],
		checkoutPage: (
			cancellationPolicy,
			isFixedDuration,
			experienceDuration,
			isInfoRequiredForAllPax,
		) => [
			commonQuestions.cancellation(cancellationPolicy),

			{
				qid: QIDS.FLORAL_FANTASY.AGE_LIMIT,
				question: FLORAL_FANTASY.AGE_LIMIT.QUESTION,
				answer: FLORAL_FANTASY.AGE_LIMIT.ANSWER,
			},
			commonQuestions.durationOfExperience(
				isFixedDuration,
				experienceDuration,
			),
			commonQuestions.canTicketBeUsedByAnotherPerson(
				true,
				'Floral Fantasy',
			),
			commonQuestions.bookingForMultiple(isInfoRequiredForAllPax),
			commonQuestions.modesOfPayment,
		],
	};

	const phillipIslandNatureParkQuestions = {
		selectionPage: ({
			cancellationPolicy,
			confirmationType,
			isStrictBookingPolicy,
			amendableUntil = null,
		}) => [
			commonQuestions.cancellation(cancellationPolicy),

			commonQuestions.confirmationWhen(confirmationType),

			commonQuestions.changesPolicy(
				isStrictBookingPolicy,
				amendableUntil,
			),

			{
				qid: QIDS.DEFAULT.OPERATIONAL_HOURS,
				question: PHILLIP_ISLAND_NATURE_PARK.OPERATIONAL_HOURS.QUESTION,
				answer: strings.formatString(
					PHILLIP_ISLAND_NATURE_PARK.OPERATIONAL_HOURS.ANSWER,
					<a
						href={PENGUIN_CALENDAR_URL}
						target='_blank'
						rel='noreferrer noopener'
					>
						{PLACEHOLDERS.HERE}
					</a>,
				),
			},

			{
				qid: QIDS.DEFAULT.UNABLE_TO_SELECT_DATE,
				question: DEFAULT.UNABLE_TO_SELECT_DATE.QUESTION,
				answer: DEFAULT.UNABLE_TO_SELECT_DATE.ANSWER,
			},
			{
				qid: QIDS.PHILLIP_ISLAND_NATURE_PARK.ARRIVAL_BEFORE_EXP,
				question:
					PHILLIP_ISLAND_NATURE_PARK.ARRIVAL_BEFORE_EXP.QUESTION,
				answer: PHILLIP_ISLAND_NATURE_PARK.ARRIVAL_BEFORE_EXP.ANSWER.map(
					a => (
						<>
							{a}
							<span className='mb-1 block' />
						</>
					),
				),
			},
		],
		checkoutPage: ({
			cancellationPolicy,
			bookingFee,
			isInfoRequiredForAllPax,
			showTicketsForChildrenQuestion = true,
		}) => [
			commonQuestions.cancellation(cancellationPolicy),
			commonQuestions.bookingFee(bookingFee),

			showTicketsForChildrenQuestion
				? {
						qid: QIDS.COMMON.TICKETS_CHILDREN,
						question:
							PHILLIP_ISLAND_NATURE_PARK.TICKETS_CHILDREN
								.QUESTION,
						answer:
							PHILLIP_ISLAND_NATURE_PARK.TICKETS_CHILDREN.ANSWER,
				  }
				: null,

			{
				qid: QIDS.COMMON.EXPERIENCE_DURATION,
				question:
					PHILLIP_ISLAND_NATURE_PARK.EXPERIENCE_DURATION.QUESTION,
				answer: PHILLIP_ISLAND_NATURE_PARK.EXPERIENCE_DURATION.ANSWER,
			},
			{
				qid: QIDS.COMMON.CAN_BE_USED_BY_ANOTHER,
				question:
					PHILLIP_ISLAND_NATURE_PARK.CAN_BE_USED_BY_ANOTHER.QUESTION,
				answer:
					PHILLIP_ISLAND_NATURE_PARK.CAN_BE_USED_BY_ANOTHER.ANSWER,
			},
			commonQuestions.unableToSelectMoreTickets,

			commonQuestions.bookingForMultiple(isInfoRequiredForAllPax),
			commonQuestions.modesOfPayment,
		],
	};

	const interlakenTandemParaglidingQuestions = {
		checkoutPage: ({ ...checkoutPageData }) =>
			defaultQuestions.checkoutPage({ ...checkoutPageData }).concat({
				qid: QIDS.INTERLAKEN_TANDEM_PARAGLIDING.BUYING_RESTRICTIONS,
				question:
					INTERLAKEN_TANDEM_PARAGLIDING.BUYING_RESTRICTIONS.QUESTION,
				answer:
					INTERLAKEN_TANDEM_PARAGLIDING.BUYING_RESTRICTIONS.ANSWER,
			}),
	};

	return {
		defaultQuestions,
		dubaiSafariParkQuestions,
		vaticanAndSistineQuestions,
		dubaiFrameQuestions,
		burjQuestions,
		imgQuestions,
		gardenGlowQuestions,
		gardensByTheBayQuestions,
		floralFantasyQuestions,
		phillipIslandNatureParkQuestions,
		interlakenTandemParaglidingQuestions,
	};
};

const getFaqsById = (
	lang,
	strings,
	id,
	selectionPageData = null,
	checkoutPageData = null,
) => {
	const {
		defaultQuestions,
		dubaiSafariParkQuestions,
		vaticanAndSistineQuestions,
		dubaiFrameQuestions,
		burjQuestions,
		imgQuestions,
		gardenGlowQuestions,
		gardensByTheBayQuestions,
		floralFantasyQuestions,
		phillipIslandNatureParkQuestions,
		interlakenTandemParaglidingQuestions,
	} = getQNAs(lang, strings);

	const {
		dubaiSafariPark,
		vaticanAndSistine,
		dubaiFrame,
		burj,
		img,
		gardensByTheBay,
		gardenGlow,
		floralFantasy,
		phillipIslandNaturePark,
		interlakenTandemParagliding,
	} = FAQ_POI_IDS;

	if (selectionPageData) {
		const {
			cancellationPolicy,
			confirmationType,
			isStrictBookingPolicy,
			amendableUntil,
		} = selectionPageData;

		if (dubaiSafariPark.includes(id)) {
			return dubaiSafariParkQuestions.selectionPage;
		}
		if (vaticanAndSistine.includes(id)) {
			return vaticanAndSistineQuestions.selectionPage(
				cancellationPolicy,
				confirmationType,
			);
		}
		if (dubaiFrame.includes(id)) {
			return dubaiFrameQuestions.selectionPage(
				cancellationPolicy,
				confirmationType,
			);
		}
		if (burj.includes(id)) {
			return burjQuestions.selectionPage(
				cancellationPolicy,
				isStrictBookingPolicy,
				amendableUntil,
			);
		}
		if (img.includes(id)) {
			return imgQuestions.selectionPage(cancellationPolicy);
		}
		if (gardensByTheBay.includes(id)) {
			return gardensByTheBayQuestions.selectionPage(
				cancellationPolicy,
				isStrictBookingPolicy,
				amendableUntil,
			);
		}
		if (gardenGlow.includes(id)) {
			return gardenGlowQuestions.selectionPage(
				cancellationPolicy,
				confirmationType,
				isStrictBookingPolicy,
				amendableUntil,
			);
		}
		if (floralFantasy.includes(id)) {
			return floralFantasyQuestions.selectionPage(
				cancellationPolicy,
				isStrictBookingPolicy,
				amendableUntil,
			);
		}
		if (phillipIslandNaturePark.includes(id)) {
			return phillipIslandNatureParkQuestions.selectionPage({
				cancellationPolicy,
				confirmationType,
				isStrictBookingPolicy,
				amendableUntil,
			});
		}
		return defaultQuestions.selectionPage({ ...selectionPageData });
	}

	if (checkoutPageData) {
		const {
			cancellationPolicy,
			bookingFee,
			minAge,
			isFixedDuration,
			experienceDuration,
			isInfoRequiredForAllPax,
		} = checkoutPageData;

		if (dubaiSafariPark.includes(id)) {
			return dubaiSafariParkQuestions.checkoutPage(
				cancellationPolicy,
				bookingFee,
				isFixedDuration,
				experienceDuration,
				isInfoRequiredForAllPax,
			);
		}
		if (vaticanAndSistine.includes(id)) {
			return vaticanAndSistineQuestions.checkoutPage(
				cancellationPolicy,
				minAge,
				isFixedDuration,
				experienceDuration,
				isInfoRequiredForAllPax,
			);
		}
		if (dubaiFrame.includes(id)) {
			return dubaiFrameQuestions.checkoutPage(
				cancellationPolicy,
				bookingFee,
				isFixedDuration,
				experienceDuration,
				isInfoRequiredForAllPax,
			);
		}
		if (burj.includes(id)) {
			return burjQuestions.checkoutPage(
				cancellationPolicy,
				bookingFee,
				isFixedDuration,
				experienceDuration,
				isInfoRequiredForAllPax,
			);
		}
		if (img.includes(id)) {
			return imgQuestions.checkoutPage(
				cancellationPolicy,
				isFixedDuration,
				experienceDuration,
				isInfoRequiredForAllPax,
			);
		}
		if (gardensByTheBay.includes(id)) {
			return gardensByTheBayQuestions.checkoutPage(
				cancellationPolicy,
				isFixedDuration,
				experienceDuration,
				isInfoRequiredForAllPax,
			);
		}
		if (gardenGlow.includes(id)) {
			return gardenGlowQuestions.checkoutPage(
				cancellationPolicy,
				isFixedDuration,
				experienceDuration,
				isInfoRequiredForAllPax,
			);
		}
		if (floralFantasy.includes(id)) {
			return floralFantasyQuestions.checkoutPage(
				cancellationPolicy,
				isFixedDuration,
				experienceDuration,
				isInfoRequiredForAllPax,
			);
		}
		if (phillipIslandNaturePark.includes(id)) {
			return phillipIslandNatureParkQuestions.checkoutPage({
				cancellationPolicy,
				bookingFee,
				isInfoRequiredForAllPax,
				showTicketsForChildrenQuestion: id !== '13942',
			});
		}
		if (interlakenTandemParagliding.includes(id)) {
			return interlakenTandemParaglidingQuestions.checkoutPage({
				...checkoutPageData,
			});
		}
		return defaultQuestions.checkoutPage({ ...checkoutPageData });
	}
};

export default getFaqsById;
