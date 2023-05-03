import React from 'react';
import { connect } from 'react-redux';
import Link from 'next/link';
import Router, { withRouter } from 'next/router';
import styled from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { getFontDetailsByLabel, Image } from '@headout/aer';

import withCookies from 'HOC/withCookies';

import { BookNowTravelLaterBanner } from 'Components/common/bookNowTravelLaterBanner';
import CashbackComponent from 'Components/common/cashbackComponent';
import Conditional from 'Components/common/conditional';
import LP from 'Components/common/localizedTags/localizedParagraph';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import LoginWrapper from 'Components/common/loginWrapper';
import BreakupItemTooltip from 'Components/common/priceBreakupItemWithTooltip';
import PromoCode from 'Components/common/promoCode';
import BookingPriceBreakup from 'Components/mobile/priceSummary/bookingPriceBreakup';

import { CashWings } from 'Assets/commonSvgs';
import { TimerSvg } from 'Assets/svg/boosters';
import {
	CalendarIconMin,
	GreenCheck,
	RatingStarMin,
	SavedMoneySvg,
} from 'Assets/svg/checkout';
import { TicketSvg } from 'Assets/svg/checkout/TicketSvg';
import { TicketClockSvg } from 'Assets/svg/confirmationPageCta';

import { trackEvent } from 'Utils/analytics';
import {
	checkIfArabianGrandPrixProduct,
	getBookingFlowRoute,
	getBookingFlowRoutes,
	getBookingFlowUrl,
	getFlowType,
	isSeatmap,
	isTourGroupOpenDated,
} from 'Utils/bookingFlowUtils';
import {
	getConstructedDateTimeData,
	getPeopleDescription,
	getPeopleSelections,
	getPriceProfile,
	getTicketDescription as getTicketDescriptionfromBookingUtils,
	getTourSelectionState,
	isBroadwayShow,
	shouldShowValidity,
} from 'Utils/bookingUtils';
import {
	getBillableCurrency,
	getBillablePrice,
	getBookingPriceBreakupByPaxType,
	getBookingPriceBreakupList,
	getBreakupObject,
	getCashbackAmount,
	getConversionString,
	getCurrency,
	getDiscount,
	getExtraChargesList,
	getFinalPrice,
	getOriginalPrice,
	getPriceBreakup,
	getPricePayable,
	getProductCashbackAmount,
	getWalletCreditsUsedForBooking,
} from 'Utils/breakupUtils';
import {
	getCancellationPolicyByTourId,
	getTicketValidityByTourId,
} from 'Utils/checkoutMetadata';
import {
	formatTime,
	getCurrentDateInTimezone,
	getDayName,
	getLocalTimezoneSuffix,
} from 'Utils/dateUtils';
import dayjs from 'Utils/dayjsUtil';
import { isCashbackExperimentValid } from 'Utils/experiments/experimentUtils';
import { formatPrice, truncateWithEllipsis } from 'Utils/gen';
import { getImgixUrl } from 'Utils/imageUtils';
import PlatformUtils from 'Utils/platformUtils';
import { getAvailableInventory, getTour } from 'Utils/pricingUtils';
import {
	getCancellationPolicyString,
	getFormattedValidUntilDate,
	isDigitalExperienceProduct as isDigitalExperienceProductfromProductUtils,
} from 'Utils/productUtils';
import { getAppliedPromoCode } from 'Utils/promoUtils';
import { isReservationFlow } from 'Utils/reserveUtils';
import {
	getPricesWithSelections,
	getTicketDescription as getTicketDescriptionfromSeatmapUtils,
} from 'Utils/seatmapUtils';
import {
	getBooking,
	getBreakup,
	getCheckoutMetadataById,
	getCurrentCityTimeZone,
	getDomainConfig,
	getHost,
	getPricing,
	getProduct,
	getProductTags,
	getUser,
} from 'Utils/stateUtils';
import { getPrefixedTourName } from 'Utils/tourUtils';
import { getQueryObjectFromUrl } from 'Utils/urlUtils';
import { isNormalUser } from 'Utils/userUtils';

import { fetchBreakup, fetchSeatmapBreakup } from 'Thunks/breakup';
import {
	setBookingTourId,
	setBookingVariantId,
	setPromoCode,
} from 'Actions/booking';

import {
	AVAILABILITY_TYPE,
	BOOKING_FLOW_STAGE,
	BOOKING_FLOW_TYPE,
	FLEXIBLE_START_TIME,
	PROFILE_TYPE,
	QUERY_PARAM,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

import 'Utils/envUtils';

import {
	BreakupLabel,
	BreakupRow,
	BreakupValue,
	SavedBooster,
	Separator,
} from './priceSummary/styles';
import AvailabilityText from './availabilityText';

const TourBreakupSection = styled.div`
	display: flex;
	flex-direction: column;
	margin-top: 2.4rem;
`;

const TourDetails = styled.div`
	display: flex;
	flex-direction: column;
	padding: 1.2rem 2rem;
	background-color: ${colors.GREY.F8};
`;

const TourTitle = styled.div`
	display: grid;
	grid-template-areas: 'tour-number tour-name edit';
	grid-template-columns: min-content auto min-content;
	align-items: center;
	padding-bottom: 1.2rem;
	border-bottom: 1px dashed ${colors.GREY.E2};
`;

const TourNumber = styled.div`
	grid-area: tour-number;
	border-radius: 50%;
	margin-right: 0.8rem;
	height: 2.4rem;
	width: 2.4rem;
	display: flex;
	align-items: center;
	justify-content: center;
	border: ${props =>
		(props as any).isOnSelectPage
			? 'none'
			: `1px solid ${colors.GREY['88']}`};
	background-color: ${props =>
		(props as any).isOnSelectPage ? colors.GREY['44'] : 'none'};

	.tour-number-text {
		${getFontDetailsByLabel(TYPE_LABELS.TABLE_SMALL_HEAVY)};
		color: ${props =>
			(props as any).isOnSelectPage ? colors.WHITE : colors.GREY['88']};
	}
`;

const TourName = styled.div`
	grid-area: tour-name;
	margin-right: 0.8rem;

	.tour-name-text {
		color: ${colors.GREY['44']};
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_LARGE_HEAVY)};
	}
`;

const EditButton = styled.div`
	grid-area: edit;
	cursor: pointer;

	.edit-text {
		color: ${colors.BEACH};
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL_HEAVY)};
	}
`;

const SlotDetails = styled.div`
	margin-top: 0.8rem;

	.slot-details {
		color: ${colors.GREY['66']};
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
	}
`;

const TourPaxBreakupSection = styled.div`
	margin-top: 1.6rem;
	padding: 0 2rem;
`;

const PaxDetails = styled.div`
	display: flex;
	justify-content: space-between;
	margin-bottom: 1.2rem;

	&:last-child {
		margin-bottom: 0;
	}
`;

const PaxSelection = styled.div`
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)};
	color: ${colors.GREY['44']};
`;

const PaxPrice = styled.div`
	${getFontDetailsByLabel(TYPE_LABELS.TABLE_MEDIUM)};
	color: ${colors.GREY['44']};
`;

const ProductSummary = styled.div<{
	isStickyVariant?: boolean;
	pageHasScrolled?: boolean;
	isOnSelectPage?: boolean;
}>`
	display: flex;
	justify-content: space-between;
	width: 100vw;
	padding: ${({ isStickyVariant }) =>
		isStickyVariant ? '0.5rem 0 0' : '2.4rem 2rem 0'};

	.review {
		margin-top: -0.8rem;
	}

	.title-container {
		padding-left: ${({ isStickyVariant }) => isStickyVariant && '2.4rem'};
		transition: width 250ms ease-in;
		width: ${({ isStickyVariant }) => (isStickyVariant ? '100%' : '70%')};

		.name {
			margin-bottom: ${props =>
				(props as any).isOnSelectPage ? '0' : '0.8rem'};
			${({ isStickyVariant, pageHasScrolled }) =>
				isStickyVariant && pageHasScrolled
					? getFontDetailsByLabel(TYPE_LABELS.HEADING_XS)
					: getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
			transition: font-size 150ms ease-in;
		}
	}

	.image-container {
		img {
			aspect-ratio: 16 / 10;
			border-radius: 0.4rem;
			object-fit: cover;
			width: ${({ isStickyVariant, pageHasScrolled }) =>
				isStickyVariant && pageHasScrolled ? '85%' : '100%'};
		}

		transition: width 100ms ease-in;
		${({ isStickyVariant, pageHasScrolled }) =>
			isStickyVariant && pageHasScrolled
				? `
					width: 0;
				`
				: `
					width: 30%;
					margin-right: 1rem
				`};
	}
`;

const BookingSummaryWrapper = styled.div<{
	isStickyVariant?: boolean;
	marginTop: number;
	pageHasScrolled?: boolean;
}>`
	margin-top: ${({ isStickyVariant, marginTop, pageHasScrolled }) =>
		isStickyVariant && pageHasScrolled ? `${marginTop}px` : '0'};
`;

const BookingDetails = styled.div<{
	isStickyVariant?: boolean;
	isReservationFlowType?: boolean;
	pageHasScrolled?: boolean;
}>`
	${({ isStickyVariant, pageHasScrolled, isReservationFlowType }) =>
		isStickyVariant &&
		`
		position: ${pageHasScrolled ? 'fixed' : 'static'};
		top: ${isReservationFlowType ? `9rem` : `5.6rem`};
		background-color: ${colors.WHITE};
		z-index: 101;
		padding: 1rem 0;
		border-bottom: ${pageHasScrolled ? `1px solid ${colors.GREY['E2']}` : 'none'};
	`};
`;

const BookingSummaryContainer = styled.div`
	padding: 0 2.4rem;

	.info-item-wrapper {
		:not(.service-fee-tooltip, .noMargin) {
			margin-top: 1.6rem;
		}

		.info-item {
			display: grid;
			grid-template-columns: auto auto auto;
			justify-content: left;
			grid-gap: 0.4rem;
			align-items: center;
		}
	}

	.promo-code-call {
		margin-top: 3.2rem;
	}

	.tooltip-svg {
		height: 1.4rem;
		width: 1.4rem;
	}

	.booking-summary-promo-code-wrapper {
		border-bottom: 1px solid ${colors.GREY['E2']};
		padding-bottom: 0.6rem;
	}

	.promo-code-applied {
		display: grid;
		grid-template-columns: auto auto;
		justify-content: space-between;
		padding: 0;
		margin-bottom: 2rem;

		.item-name {
			display: grid;
			grid-auto-flow: column;
			align-items: center;
			grid-gap: 0.4rem;
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)};
		}

		.value {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)};
		}
	}

	@media (max-width: 768px) {
		.availability-wrapper {
			margin-bottom: 2rem;
		}
	}
`;

const DateTicketTypeContainer = styled.div<{ isStickyVariant?: boolean }>`
	margin: ${({ isStickyVariant }) =>
		isStickyVariant ? '1rem 2.4rem' : '2.4rem'};
	display: grid;
	grid-row-gap: 1.2rem;

	&:empty {
		display: none;
	}
`;

const IconTextWrapper = styled.div<{ threeColumn?: boolean }>`
	display: grid;
	grid-template-columns: auto auto ${({ threeColumn }) =>
			threeColumn ? '1fr' : ''};
	justify-content: left;
	column-gap: 0.6rem;
	align-items: center;

	span {
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)};
	}

	svg {
		height: 1.4rem;
		width: 1.4rem;
	}
`;

const BoosterContainer = styled.div<{ hasCVRBooster?: boolean }>`
	display: grid;
	grid-row-gap: 1.6rem;
	padding: 2.4rem 0 0;
	margin: 0rem 2.4rem 2.4rem;
	border-top: 1px solid ${colors.GREY['E2']};

	${({ hasCVRBooster }) =>
		!hasCVRBooster ? `border-bottom: none; padding: 0;` : ''};

	&:last-child {
		border-bottom: none;
	}
`;

const Booster = styled.div`
	display: grid;
	grid-template-columns: 1.4rem auto;
	grid-column-gap: 0.8rem;
	align-items: center;

	svg {
		height: 1.4rem;
		width: 1.4rem;
	}

	span {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)};
	}
`;

const EditLink = styled.a`
	align-self: start;
	text-align: right;
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL_HEAVY)};
	line-height: 2rem; // overriden to center the element with IconTextWrapper's first line.

	&& {
		color: ${colors.BEACH};
	}
`;

type BookingSummaryCardElementsProps = {
	product?: any;
	booking?: any;
	pricing?: any;
	paxSelections?: any[];
	profileType?: string;
	priceProfile?: any;
	currency?: any;
	onSetPromoCode?: (...args: any[]) => any;
	breakup?: any;
	onFetchBreakup?: (...args: any[]) => any;
	onFetchSeatmapBreakup?: (...args: any[]) => any;
	user?: any;
	onPromoCodeApply?: (...args: any[]) => any;
	onPromoCodeInputChange?: (...args: any[]) => any;
	cookies?: any;
	productTags?: any[];
	host: string;
	showCashbackInfo: boolean;
	isDigitalExperienceProduct: boolean;
	isCombo?: boolean;
	isStickyVariant?: boolean;
	seatNumbers?: string;
	id?: any;
};

type BookingSummaryCardElementsState = any;

class BookingSummaryCardElements extends React.PureComponent<
	BookingSummaryCardElementsProps,
	BookingSummaryCardElementsState
> {
	bookingDetailsRef = React.createRef();

	state = {
		bookingDetailsHeight: (this.bookingDetailsRef?.current as any)
			?.clientHeight,
		pageHasScrolled:
			typeof window === 'undefined' ? false : window.scrollY > 10,
	};

	setPageScrollStatus = () => {
		this.setState(() => ({
			pageHasScrolled: window.scrollY > 10,
		}));
	};

	componentDidMount() {
		const { booking, pricing } = this.props;
		(this as any).isSeatmapProduct = isSeatmap(pricing);
		this.fetchBreakup({ booking, pricing });
		window.addEventListener('scroll', this.setPageScrollStatus);
	}

	componentDidUpdate(prevProps: BookingSummaryCardElementsProps) {
		const { user: prevUser, booking: prevBooking } = prevProps;
		const { user, booking } = this.props;
		const hasCustomerCountChanged =
			booking?.selectionMap !== prevBooking?.selectionMap ||
			booking?.groupSize !== prevBooking?.groupSize;
		const shallApplyPromoCode =
			prevBooking?.promoObject?.shallApplyPromoCode;
		if (
			user !== prevUser ||
			hasCustomerCountChanged ||
			shallApplyPromoCode ||
			this.haveComboSelectionsChanged(prevProps)
		) {
			this.fetchBreakup(prevProps);
		}

		this.setState(() => ({
			bookingDetailsHeight: (this.bookingDetailsRef?.current as any)
				?.clientHeight,
		}));
	}

	sendAnalyticsEvent = (type: any) => {
		const {
			product: { id },
		} = this.props;

		trackEvent({
			'Tour Group ID': Number(id),
			eventName: 'Itinerary Card Edit Button Clicked',
			Type: type,
		});
	};

	haveComboSelectionsChanged = (prevProps: any) => {
		if (!this.props.isCombo) return false;

		return (
			this.hasTourDateChanged(prevProps) ||
			this.hasTourTimeChanged(prevProps) ||
			this.haveTourPeoplePaxChanged(prevProps) ||
			this.haveTourGroupPaxChanged(prevProps)
		);
	};

	hasTourDateChanged = (prevProps: any) => {
		const {
			pricing: { tourIds },
			booking,
		} = this.props;
		const { booking: prevBooking } = prevProps;

		return tourIds.some(
			(tourId: any) =>
				getTourSelectionState(booking, tourId)?.selectedTourDate !==
				getTourSelectionState(prevBooking, tourId)?.selectedTourDate,
		);
	};

	hasTourTimeChanged = (prevProps: any) => {
		const {
			pricing: { tourIds },
			booking,
		} = this.props;
		const { booking: prevBooking } = prevProps;

		return tourIds.some(
			(tourId: any) =>
				getTourSelectionState(booking, tourId)?.selectedTourTime !==
				getTourSelectionState(prevBooking, tourId)?.selectedTourTime,
		);
	};

	haveTourPeoplePaxChanged = (prevProps: any) => {
		const {
			pricing: { tourIds },
			booking,
		} = this.props;
		const { booking: prevBooking } = prevProps;

		return tourIds.some(
			(tourId: any) =>
				getTourSelectionState(booking, tourId)?.['tourSelectionMap'] !==
				getTourSelectionState(prevBooking, tourId)?.[
					'tourSelectionMap'
				],
		);
	};

	haveTourGroupPaxChanged = (prevProps: any) => {
		const {
			pricing: { tourIds },
			booking,
		} = this.props;
		const { booking: prevBooking } = prevProps;

		return tourIds.some(
			(tourId: any) =>
				getTourSelectionState(booking, tourId)?.tourGroupSize !==
				getTourSelectionState(prevBooking, tourId)?.tourGroupSize,
		);
	};

	getDateTime = () => {
		const { booking, pricing, isDigitalExperienceProduct, isCombo } =
			this.props;
		if (isCombo) return '';
		const constructedDateTimeData = getConstructedDateTimeData(
			booking,
			pricing,
		);
		const timezone = isDigitalExperienceProduct
			? getLocalTimezoneSuffix()
			: '';

		return constructedDateTimeData.timeWithoutSeconds
			? `${constructedDateTimeData.timeWithoutSeconds}${timezone}, ${constructedDateTimeData.expandedDate}`
			: `${constructedDateTimeData.expandedDate}`;
	};

	getTicketDescription = () =>
		(this as any).isSeatmapProduct
			? getTicketDescriptionfromSeatmapUtils(this.props.booking)
			: getTicketDescriptionfromBookingUtils(
					this.props.booking,
					this.props.pricing,
			  );

	getBreakupInfo = () => {
		const { breakup, booking, user } = this.props;
		const currency = getCurrency(breakup);
		if (!currency || !breakup) return;
		const walletCreditsUsed = getWalletCreditsUsedForBooking(breakup);
		const pricePayable = getPricePayable(breakup);
		const billableCurrency = getBillableCurrency(breakup);
		const billablePrice = getBillablePrice(breakup);
		const billablePriceAsString = formatPrice(
			billablePrice,
			billableCurrency,
		);
		const conversionString = getConversionString(breakup);
		const promoCodeDiscount = getDiscount(breakup);

		const appliedPromoCode = getAppliedPromoCode(booking);
		const cashbackAmount = getCashbackAmount(breakup);
		const cashbackAsString = formatPrice(cashbackAmount, currency);
		const cashbackText = strings.formatString(
			user ? strings.CP_RECEIVE_CASHBACK : strings.CNF_CASHBACK_ELIGIBLE,
			cashbackAsString,
		);
		const productCashback = getProductCashbackAmount(breakup);
		const productCashbackAsString = formatPrice(productCashback, currency);
		const walletCreditsAsString = formatPrice(walletCreditsUsed, currency);
		const selectionText = getPeopleDescription(booking);
		const pricesWithSelections = (this as any).isSeatmapProduct
			? getPricesWithSelections(booking)
			: null;
		const originalPrice = getOriginalPrice(breakup);
		const originalPriceAsString = formatPrice(originalPrice, currency);
		const finalPrice = getFinalPrice(breakup);
		const finalPriceAsString = formatPrice(finalPrice, currency);

		const creditAndPurchaseDiscount = formatPrice(
			cashbackAmount - pricePayable,
			currency,
		);
		return {
			currency,
			billableCurrency,
			billablePriceAsString,
			conversionString,
			promoCodeDiscount,
			appliedPromoCode,
			cashbackAmount,
			cashbackText,
			cashbackAsString,
			productCashback,
			productCashbackAsString,
			walletCreditsUsed,
			walletCreditsAsString,
			selectionText,
			pricesWithSelections,
			originalPriceAsString,
			finalPriceAsString,
			creditAndPurchaseDiscount,
		};
	};

	getPaxSelectionPrices = () => {
		const {
			booking,
			paxSelections,
			currency,
			product,
			seatNumbers,
			breakup,
		} = this.props;
		const { selectedTourId: tourId } = booking;
		const priceBreakupByPaxType = getBookingPriceBreakupByPaxType(
			breakup,
			tourId,
		);

		// @ts-expect-error TS(2532): Object is possibly 'undefined'.
		return paxSelections.map(({ type, number }, index) => {
			const totalPrice = priceBreakupByPaxType?.[type]?.retailPrice;

			return (
				<BreakupRow className='breakup-item-wrapper' key={index}>
					<BreakupLabel className='block bolder item-name'>
						{isBroadwayShow(product) && seatNumbers
							? seatNumbers
							: `${number} ${
									strings.CP_PERSON_TYPES[type][
										`${number > 1 ? 'plural' : 'singular'}`
									]
							  }`}
					</BreakupLabel>
					<BreakupValue className='block-inline-flex'>
						<span className='block bold value'>
							{formatPrice(totalPrice, currency)}
						</span>
					</BreakupValue>
				</BreakupRow>
			);
		});
	};

	getPaxBreakup = () => {
		const { profileType, breakup, currency } = this.props;
		// @ts-expect-error TS(2339): Property 'selectionText' does not exist on type '{... Remove this comment to see the full error message
		const { selectionText } = this.getBreakupInfo();
		const bookingPriceBreakup = getBookingPriceBreakupList(breakup)?.[0];
		const finalPrice = bookingPriceBreakup?.finalPrice;

		switch (profileType) {
			case PROFILE_TYPE.PER_PERSON:
				return this.getPaxSelectionPrices();
			case PROFILE_TYPE.PER_GROUP:
				return (
					<Conditional
						if={
							selectionText &&
							finalPrice &&
							!(this as any).isSeatmapProduct
						}
					>
						<BreakupRow>
							<BreakupLabel className='block bolder item-name'>
								{selectionText}
							</BreakupLabel>
							<BreakupValue className='block bold value'>
								{formatPrice(finalPrice, currency)}
							</BreakupValue>
						</BreakupRow>
					</Conditional>
				);
			default:
				return null;
		}
	};

	fetchBreakup = ({ booking, pricing }: any) => {
		const { onFetchBreakup, onFetchSeatmapBreakup } = this.props;
		const { id } = booking;
		if ((this as any).isSeatmapProduct) {
			// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
			onFetchSeatmapBreakup({
				id,
				booking,
				pricing,
			});
		} else {
			// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
			onFetchBreakup({
				id,
				booking,
				pricing,
			});
		}
	};

	editSelection = (tourId: any, index: any) => {
		const {
			product: { id },
			booking: { selectedVariantId },
		} = this.props;
		const url = window?.location.href || Router.asPath;
		const query = getQueryObjectFromUrl(url);
		const modifiedQuery = {
			...query,
			[QUERY_PARAM.EDIT_VARIANT_ID]: tourId,
		};
		// @ts-expect-error TS(2345): Argument of type '{ id: any; query: { [x: string]:... Remove this comment to see the full error message
		const { calculatedRoute, calculatedPagesRoute } = getBookingFlowRoutes({
			id,
			query: modifiedQuery,
			stage: BOOKING_FLOW_STAGE.SELECT,
		});
		trackEvent({
			eventName: 'Itinerary Card Edit Clicked',
			Ranking: index + 1,
			'Tour Group ID': id,
			'Variant ID': selectedVariantId,
			'Tour ID': tourId,
		});
		Router.push(calculatedPagesRoute, calculatedRoute);
	};

	getTourSlotDetails = (selectionState: any) => {
		let editSectionText = '';
		if (selectionState) {
			const { selectedTourDate, selectedTourTime } = selectionState;
			const dayJSDate = dayjs(selectedTourDate);
			const day = getDayName(dayJSDate);
			const formattedDate = dayJSDate.format('D MMMM, YYYY');
			if (selectedTourTime === FLEXIBLE_START_TIME || !selectedTourTime) {
				editSectionText = `${day}, ${formattedDate}`;
			} else {
				const formattedTime = formatTime(selectedTourTime);
				editSectionText = `${day}, ${formattedDate}, ${formattedTime}`;
			}
		}
		return editSectionText;
	};

	getTourBreakupSection = (tourId: any, index: any) => {
		// @ts-expect-error TS(2339): Property 'isOnSelectPage' does not exist on type '... Remove this comment to see the full error message
		const { pricing, booking, isOnSelectPage } = this.props;
		const tour = getTour(pricing, tourId);
		const selectionState = getTourSelectionState(booking, tourId);
		if (!tour || !selectionState) return null;

		return (
			<TourBreakupSection key={tourId}>
				<TourDetails>
					<TourTitle>
						{/* @ts-expect-error TS(2769): No overload matches this call. */}
						<TourNumber isOnSelectPage={isOnSelectPage}>
							<span className='tour-number-text'>
								{index + 1}
							</span>
						</TourNumber>
						<TourName>
							<LSpan className='tour-name-text'>
								{truncateWithEllipsis({
									text: getPrefixedTourName(tour),
									limit: 32,
								})}
							</LSpan>
						</TourName>
						<EditButton
							onClick={() => this.editSelection(tourId, index)}
						>
							<div className='edit-text'>{strings.CMN_EDIT}</div>
						</EditButton>
					</TourTitle>
					<SlotDetails>
						<span className='slot-details'>
							{this.getTourSlotDetails(selectionState)}
						</span>
					</SlotDetails>
				</TourDetails>
				<TourPaxBreakupSection>
					{this.getPaxBreakupSection(tourId, selectionState)}
				</TourPaxBreakupSection>
			</TourBreakupSection>
		);
	};

	getPaxBreakupSection = (tourId: any, selectionState: any) => {
		const {
			pricing,
			booking,
			product: { currency },
		} = this.props;
		const {
			selectedTourDate,
			selectedTourTime,
			tourSelectionMap,
			tourGroupSize,
		} = selectionState;
		const breakup = getBreakupObject(booking);
		const priceBreakupByPaxType = getBookingPriceBreakupByPaxType(
			breakup,
			tourId,
		);
		const inventory = getAvailableInventory(
			{
				date: selectedTourDate,
				time: selectedTourTime,
				tourId,
			},
			pricing,
		);
		const priceProfile = inventory?.priceProfile;
		if (!priceProfile) return null;
		const { priceProfileType, persons } = priceProfile;

		if (priceProfileType === PROFILE_TYPE.PER_PERSON) {
			return Object.entries(tourSelectionMap || {}).map(
				([paxType, paxNum]) => {
					const { displayName } =
						persons.find(
							(person: any) => person?.type === paxType,
						) || {};
					const name =
						(Number(paxNum) > 1
							? strings.CP_PERSON_TYPES[paxType]?.plural
							: strings.CP_PERSON_TYPES[paxType]?.singular) ||
						displayName;
					const price = priceBreakupByPaxType?.[paxType]?.retailPrice;
					if (!price || !name) return null;
					const paxSelectionText = `${paxNum} ${name}`;
					const priceText = formatPrice(price, currency);
					return (
						<Conditional key={paxType} if={Number(paxNum) > 0}>
							<PaxDetails>
								<PaxSelection>{paxSelectionText}</PaxSelection>
								<PaxPrice>{priceText}</PaxPrice>
							</PaxDetails>
						</Conditional>
					);
				},
			);
		}

		const groupPrice = priceBreakupByPaxType?.GROUP?.listingPrice;
		return (
			<Conditional if={Number(tourGroupSize) > 0 && groupPrice}>
				<PaxDetails>
					<PaxSelection>
						{strings.formatString(
							strings.PPD_GROUP_SIZE,
							tourGroupSize || 0,
						)}
					</PaxSelection>
					<PaxPrice>{formatPrice(groupPrice, currency)}</PaxPrice>
				</PaxDetails>
			</Conditional>
		);
	};

	getComboBreakupSection = () => {
		const { pricing } = this.props;
		const { tourIds } = pricing;
		return tourIds.map((tourId: any, index: any) =>
			this.getTourBreakupSection(tourId, index),
		);
	};

	renderPriceSummary = () => {
		const {
			id,
			product,
			pricing,
			host,
			booking,
			user,
			onPromoCodeApply,
			onPromoCodeInputChange,
			onSetPromoCode,
			cookies,
			productTags,
			showCashbackInfo,
			isCombo,
			// @ts-expect-error TS(2339): Property 'isOnSelectPage' does not exist on type '... Remove this comment to see the full error message
			isOnSelectPage,
			isStickyVariant,
			breakup,
		} = this.props;
		const {
			// @ts-expect-error TS(2339): Property 'billableCurrency' does not exist on type... Remove this comment to see the full error message
			billableCurrency,
			// @ts-expect-error TS(2339): Property 'currency' does not exist on type '{ curr... Remove this comment to see the full error message
			currency,
			// @ts-expect-error TS(2339): Property 'cashbackAmount' does not exist on type '... Remove this comment to see the full error message
			cashbackAmount,
			// @ts-expect-error TS(2339): Property 'cashbackAsString' does not exist on type... Remove this comment to see the full error message
			cashbackAsString,
			// @ts-expect-error TS(2339): Property 'cashbackText' does not exist on type '{ ... Remove this comment to see the full error message
			cashbackText,
			// @ts-expect-error TS(2339): Property 'pricesWithSelections' does not exist on ... Remove this comment to see the full error message
			pricesWithSelections,
		} = this.getBreakupInfo();

		const isMobile = !PlatformUtils.isDesktop();
		const tooltipText = user ? (
			<div className='product-page-tooltip'>
				<LSpan className='block'>
					{strings.formatString(
						strings.BBC_CASHBACK_INFO,
						cashbackAsString || '',
					)}
				</LSpan>
			</div>
		) : (
			<div className='content-wrapper'>
				<LSpan className='block'>
					{strings.formatString(
						strings.BBC_LOGIN_INFO,
						cashbackAsString || '',
					)}
				</LSpan>
				<LoginWrapper user={user} />
			</div>
		);

		return (
			<BookingSummaryContainer className='price-summary'>
				<div className='price-summary-container'>
					{!isCombo && this.getPaxBreakup()}
					{(this as any).isSeatmapProduct
						? pricesWithSelections.map(
								// @ts-expect-error TS(7031): Binding element 'type' implicitly has an 'any' typ... Remove this comment to see the full error message
								({ type, number, price }, i) => (
									<BreakupRow key={i}>
										<BreakupLabel className='block bolder item-name'>
											{number} {type.toLowerCase()}
										</BreakupLabel>
										<BreakupValue className='block bold value'>
											{formatPrice(
												number * price,
												currency,
											)}
										</BreakupValue>
									</BreakupRow>
								),
						  )
						: null}

					<BookingPriceBreakup
						breakup={breakup}
						pricing={pricing}
						isStickyVariant={isStickyVariant}
						host={host}
						isCombo={isCombo}
						booking={booking}
					/>

					<Conditional if={billableCurrency?.code !== currency?.code}>
						<BreakupItemTooltip
							text={
								billableCurrency
									? strings.formatString(
											strings.CP_BILLABLE.CURRENCY,
											billableCurrency?.code,
									  )
									: null
							}
							tooltipHTML={
								<LP className='block'>
									{billableCurrency
										? strings.formatString(
												strings.CP_BILLABLE.DESCRIPTION,
												<b>{currency?.code}</b>,
												<b>{billableCurrency?.code}</b>,
										  )
										: null}
								</LP>
							}
							tooltipType='billable currency'
						/>
					</Conditional>

					<Conditional
						if={
							!isCashbackExperimentValid({ host, tgid: id }) &&
							cashbackAmount &&
							isNormalUser(cookies) &&
							showCashbackInfo
						}
					>
						<BreakupItemTooltip
							text={cashbackText}
							tooltipHTML={tooltipText}
							heading={strings.CMN_SIGN_IN}
							tooltipType='cashback'
							// @ts-expect-error TS(2322): Type 'Element | null' is not assignable to type 'n... Remove this comment to see the full error message
							icon={
								isMobile ? (
									<CashWings height={3} width={3} />
								) : null
							}
						/>
					</Conditional>
					<Conditional
						if={isCashbackExperimentValid({ host, tgid: id })}
					>
						<CashbackComponent
							type='block'
							$margin='2.4rem 0'
							tooltip={tooltipText}
							heading={
								cashbackAsString &&
								strings.formatString(
									user
										? strings.CP_RECEIVE_CASHBACK
										: strings.CNF_CASHBACK_ELIGIBLE,
									cashbackAsString,
								)
							}
						/>
					</Conditional>
					<Conditional if={!isOnSelectPage}>
						<PromoCode
							// @ts-expect-error TS(2769): No overload matches this call.
							booking={booking}
							product={product}
							pricing={pricing}
							onSetPromoCode={onSetPromoCode}
							onPromoCodeApply={onPromoCodeApply}
							onPromoCodeInputChange={onPromoCodeInputChange}
							user={user}
						/>
					</Conditional>
					<Separator className='my-2' noMargin />
				</div>
			</BookingSummaryContainer>
		);
	};

	trackEditTour = () => {
		this.sendAnalyticsEvent('Tour');
	};

	renderDateTimeSelection = () => {
		// @ts-expect-error TS(2339): Property 'lang' does not exist on type 'Readonly<B... Remove this comment to see the full error message
		const { lang, id } = this.props;
		// @ts-expect-error TS(2339): Property 'flowType' does not exist on type 'Readon... Remove this comment to see the full error message
		const { flowType } = this.props;
		let stage;
		switch (flowType) {
			case BOOKING_FLOW_TYPE.SEATMAP:
				stage = BOOKING_FLOW_STAGE.SEATMAP_SELECT;
				break;
			case BOOKING_FLOW_TYPE.SVG:
				stage = BOOKING_FLOW_STAGE.SVG_SELECT;
				break;
			default:
				stage = BOOKING_FLOW_STAGE.SELECT;
		}

		const dateEditRoute = getBookingFlowRoute({
			lang,
			stage,
		});
		const dateEditURL = getBookingFlowUrl({
			id,
			lang,
			stage,
		});

		return (
			<IconTextWrapper threeColumn>
				<CalendarIconMin />
				<LSpan className='block'>{this.getDateTime()}</LSpan>

				<Conditional if={!checkIfArabianGrandPrixProduct(id)}>
					<Link href={dateEditRoute} as={dateEditURL} passHref>
						<EditLink
							onClick={() => this.sendAnalyticsEvent('Datetime')}
							className='block'
						>
							{strings.CMN_EDIT}
						</EditLink>
					</Link>
				</Conditional>
			</IconTextWrapper>
		);
	};

	renderTicketSelection = () => {
		// @ts-expect-error TS(2339): Property 'flowType' does not exist on type 'Readon... Remove this comment to see the full error message
		const { booking, productTags, flowType, lang, id } = this.props;
		const { selectedDate, selectedTime } = booking;
		let stage;
		switch (flowType) {
			case BOOKING_FLOW_TYPE.SEATMAP:
				stage = BOOKING_FLOW_STAGE.SEATMAP_VARIANT;
				break;
			case BOOKING_FLOW_TYPE.SVG:
				stage = BOOKING_FLOW_STAGE.SVG_VARIANT;
				break;
			default:
				stage = BOOKING_FLOW_STAGE.SELECT;
		}

		const lastStageRoute = getBookingFlowRoute({
			lang,
			stage,
			date: selectedDate,
			time: selectedTime,
		});
		const lastStageUrl = getBookingFlowUrl({
			id,
			lang,
			stage,
			date: selectedDate,
			time: selectedTime,
		});
		const ticketDescription = this.getTicketDescription();

		if (!ticketDescription) return;

		return (
			<IconTextWrapper threeColumn>
				<TicketSvg />
				<LSpan className='block'>{this.getTicketDescription()}</LSpan>
				<Link href={lastStageRoute} as={lastStageUrl}>
					<EditLink onClick={this.trackEditTour} className='block'>
						{strings.CMN_EDIT}
					</EditLink>
				</Link>
			</IconTextWrapper>
		);
	};

	render() {
		const {
			product,
			breakup,
			booking,
			pricing,
			productTags,
			isCombo,
			// @ts-expect-error TS(2339): Property 'isOnSelectPage' does not exist on type '... Remove this comment to see the full error message
			isOnSelectPage,
			// @ts-expect-error TS(2339): Property 'priceSavedAmount' does not exist on type... Remove this comment to see the full error message
			priceSavedAmount,
			// @ts-expect-error TS(2339): Property 'priceSavedAsString' does not exist on ty... Remove this comment to see the full error message
			priceSavedAsString,
			isStickyVariant,
			// @ts-expect-error TS(2339): Property 'checkoutMetadata' does not exist on type... Remove this comment to see the full error message
			checkoutMetadata,
			// @ts-expect-error TS(2339): Property 'experienceTimezone' does not exist on ty... Remove this comment to see the full error message
			experienceTimezone,
		} = this.props;
		const isLimitedSeats = false;
		const isOpenDated = isTourGroupOpenDated(product);
		const priceBreakup = getPriceBreakup(breakup);
		const { name, reviewsDetails, averageRating, media = {} } = product;
		const { ratingsCount } = reviewsDetails ?? {};
		const { productImages = [] } = media;
		const [productImage] = productImages;
		const { inventoryMapByDateTime } = pricing;
		const { selectedDate, selectedTime, selectedTourId, instantCheckout } =
			booking;
		const cancellationPolicy = getCancellationPolicyByTourId({
			checkoutMetadata,
			tourId: selectedTourId,
		});
		const getTourInformation = inventoryMapByDateTime?.[selectedDate]?.[
			selectedTime
		]
			? inventoryMapByDateTime?.[selectedDate]?.[selectedTime]
			: undefined;
		const tourInformation =
			getTourInformation?.find(
				(item: any) => item?.tourId === selectedTourId,
			) || {};
		const { paxAvailability } = tourInformation ?? {};
		const remaining = paxAvailability?.reduce(
			(accSum: any, paxGroup: any) => paxGroup?.remaining + accSum,
			0,
		);
		const availability = paxAvailability?.[0]?.availability;
		const ticketValidity = getTicketValidityByTourId({
			checkoutMetadata,
			tourId: selectedTourId,
		});
		const { cancellable } = cancellationPolicy ?? {};
		// @ts-expect-error TS(2345): Argument of type '{ cancellationPolicy: any; ticke... Remove this comment to see the full error message
		const cancellationPolicyString = getCancellationPolicyString({
			cancellationPolicy,
			ticketValidity,
			isBookingFlow: true,
			booking,
		});
		const { ticketValidityType: validityType } = ticketValidity;
		const validUntilDate = getFormattedValidUntilDate({
			ticketValidity,
			creationDateTime: getCurrentDateInTimezone(experienceTimezone),
		});
		const extraChargesList = getExtraChargesList(breakup);
		const shouldShowValidityBooster = shouldShowValidity(validityType);
		const hasCVRBooster =
			ratingsCount > 20 ||
			cancellable ||
			shouldShowValidityBooster ||
			!(extraChargesList && extraChargesList.length > 0) ||
			(availability === AVAILABILITY_TYPE.LIMITED &&
				remaining < 10 &&
				remaining > 0);
		const isReservationFlowType = isReservationFlow(product);
		const openDatedValidity = getFormattedValidUntilDate({
			ticketValidity,
			creationDateTime: getCurrentDateInTimezone(experienceTimezone),
		});

		return (
			<BookingSummaryWrapper
				isStickyVariant={isStickyVariant}
				marginTop={this.state.bookingDetailsHeight}
				pageHasScrolled={this.state.pageHasScrolled}
			>
				<BookingDetails
					isStickyVariant={isStickyVariant}
					pageHasScrolled={this.state.pageHasScrolled}
					isReservationFlowType={isReservationFlowType}
					// @ts-expect-error TS(2769): No overload matches this call.
					ref={this.bookingDetailsRef}
				>
					<ProductSummary
						isStickyVariant={isStickyVariant}
						pageHasScrolled={this.state.pageHasScrolled}
						isOnSelectPage={isOnSelectPage}
					>
						<div className='title-container'>
							<p className='name'>{name}</p>

							<Conditional
								if={!isStickyVariant && priceSavedAmount > 0}
							>
								{/* @ts-expect-error TS(2769): No overload matches this call. */}
								<SavedBooster isStickyVariant={isStickyVariant}>
									<SavedMoneySvg className='saved-money' />
									<span className='block'>
										{strings.YOU_SAVED} {priceSavedAsString}
									</span>
								</SavedBooster>
							</Conditional>
						</div>

						<Conditional if={productImage}>
							<div className='image-container'>
								<Image
									src={getImgixUrl({
										url: productImage?.url,
										width: 100,
										quality: 25,
									})}
									style={{ maxHeight: 62 }}
									fit='cover'
									tailwind='rounded '
									alt='product-image'
								/>
							</div>
						</Conditional>
					</ProductSummary>

					<Conditional
						if={isOpenDated && !this.state.pageHasScrolled}
					>
						<BookNowTravelLaterBanner
							validity={openDatedValidity}
							isCheckoutPage
						/>
					</Conditional>

					<Conditional if={!instantCheckout && !isCombo}>
						<DateTicketTypeContainer
							isStickyVariant={isStickyVariant}
						>
							<Conditional if={!isOpenDated}>
								{this.renderDateTimeSelection()}
							</Conditional>
							{this.renderTicketSelection()}
						</DateTicketTypeContainer>
					</Conditional>
				</BookingDetails>
				<div
					className={`booking-summary ${
						isCombo ? 'combo-summary' : ''
					}`}
				>
					<Conditional if={!isOnSelectPage}>
						<BoosterContainer
							// @ts-expect-error TS(2769): No overload matches this call.
							isStickyVariant={isStickyVariant}
							hasCVRBooster={hasCVRBooster}
							isOpenDated={isOpenDated}
						>
							<Conditional if={ratingsCount > 20}>
								<Booster>
									<RatingStarMin />
									<LSpan className='block'>
										{strings.formatString(
											strings.PMPCMN_RATING,
											averageRating,
											ratingsCount,
										)}
									</LSpan>
								</Booster>
							</Conditional>

							<Conditional if={cancellable}>
								<Booster>
									<GreenCheck />
									<LSpan className='block'>
										{cancellationPolicyString}
									</LSpan>
								</Booster>
							</Conditional>

							<Conditional
								if={shouldShowValidityBooster && !isOpenDated}
							>
								<Booster>
									<TicketClockSvg />
									<LSpan className='block'>
										{strings.formatString(
											strings.VALIDITY.VALID_UNTIL,
											validUntilDate,
										)}
									</LSpan>
								</Booster>
							</Conditional>
							{!(
								extraChargesList && extraChargesList.length > 0
							) && !isOnSelectPage ? (
								<Booster className='no-additional-fee'>
									<SavedMoneySvg className='saved-money' />{' '}
									<LSpan className='block'>
										{strings.CVRB.NO_ADDITIONAL_FEE}
									</LSpan>
								</Booster>
							) : null}

							<Conditional if={availability && !isOnSelectPage}>
								<AvailabilityText
									availability={availability}
									remaining={remaining}
									isSeatmapFlow={false}
								/>
							</Conditional>
						</BoosterContainer>
					</Conditional>

					<Conditional if={isCombo}>
						{this.getComboBreakupSection()}
					</Conditional>

					<Conditional if={isLimitedSeats && !isOnSelectPage}>
						{/* @ts-expect-error TS(2769): No overload matches this call. */}
						<Separator dashed />
						<BookingSummaryContainer>
							<IconTextWrapper className='cvr-boosters timer'>
								<TimerSvg />
								{strings.CVRB.SELL_OUT_SOON}
							</IconTextWrapper>
						</BookingSummaryContainer>
					</Conditional>
				</div>
				{/* @ts-expect-error TS(2769): No overload matches this call. */}
				{priceBreakup && <Separator />}
				{priceBreakup ? this.renderPriceSummary() : null}
			</BookingSummaryWrapper>
		);
	}
}

const mapStateToProps = (state: any, ownProps: any) => {
	const { id, lang = 'en' } = ownProps.router.query;
	const product = getProduct(state, id);
	const pricing = getPricing(state, id);
	const booking = getBooking(state, id);
	const isDigitalExperienceProduct =
		isDigitalExperienceProductfromProductUtils(product);
	const breakup = getBreakup(state, id);
	const user = getUser(state);
	const priceProfile = getPriceProfile(pricing, booking);
	const profileType = priceProfile && priceProfile?.priceProfileType;
	const paxSelections = getPeopleSelections(booking);
	const currency = product?.currency;
	const host = getHost(state);
	const productTags = getProductTags(state, id, booking);
	const flowType = getFlowType(pricing, product);
	const checkoutMetadata = getCheckoutMetadataById({ state, id });
	const experienceTimezone = getCurrentCityTimeZone(state);
	const { showCashbackInfo } = getDomainConfig(state);
	return {
		id,
		product,
		pricing,
		booking,
		profileType,
		paxSelections,
		breakup,
		user,
		priceProfile,
		currency,
		host,
		productTags,
		showCashbackInfo,
		isDigitalExperienceProduct,
		flowType,
		lang,
		checkoutMetadata,
		experienceTimezone,
	};
};

export const mapDispatchToProps = (dispatch: any, ownProps: any) => ({
	// @ts-expect-error TS(7031): Binding element 'id' implicitly has an 'any' type.
	onFetchBreakup({ id, booking, pricing }) {
		dispatch(fetchBreakup({ id, booking, pricing }));
	},
	// @ts-expect-error TS(7031): Binding element 'id' implicitly has an 'any' type.
	onFetchSeatmapBreakup({ id, booking, pricing }) {
		dispatch(fetchSeatmapBreakup({ id, booking, pricing }));
	},
	onSetPromoCode(promoCode: any) {
		dispatch(setPromoCode({ id: ownProps.router.query.id, promoCode }));
	},
	// @ts-expect-error TS(7031): Binding element 'id' implicitly has an 'any' type.
	changeTourId({ id, tourId }) {
		// @ts-expect-error TS(2345): Argument of type '{ id: any; tourId: any; }' is no... Remove this comment to see the full error message
		dispatch(setBookingTourId({ id, tourId }));
	},
	// @ts-expect-error TS(7031): Binding element 'id' implicitly has an 'any' type.
	changeVariantId({ id, variantId }) {
		// @ts-expect-error TS(2345): Argument of type '{ id: any; variantId: any; }' is... Remove this comment to see the full error message
		dispatch(setBookingVariantId({ id, variantId }));
	},
});

const BookingSummaryCard = withCookies(
	withRouter(
		connect(
			mapStateToProps,
			mapDispatchToProps,
		)(BookingSummaryCardElements),
	),
);

export default BookingSummaryCard;
