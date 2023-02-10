import React from 'react';
import { connect } from 'react-redux';
import withCookies from 'HOC/withCookies';
import Router, { withRouter } from 'next/router';
import Link from 'next/link';
import moment from 'moment';
import PropTypes from 'prop-types';
import styled from 'styled-components';
import 'Utils/envUtils';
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
import { formatPrice, truncateWithEllipsis } from 'Utils/gen';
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
	getPricesWithSelections,
	getTicketDescription as getTicketDescriptionfromSeatmapUtils,
} from 'Utils/seatmapUtils';
import {
	getBookingFlowRoute,
	getBookingFlowRoutes,
	getBookingFlowUrl,
	getFlowType,
	isSeatmap,
	isTourGroupOpenDated,
} from 'Utils/bookingFlowUtils';
import { getAppliedPromoCode } from 'Utils/promoUtils';
import {
	getBillableCurrency,
	getBillablePrice,
	getBookingPriceBreakupByPaxType,
	getBookingPriceBreakupList,
	getBreakupObject,
	getCashbackAmount,
	getConversionString,
	getCouponCashbackAmount,
	getCurrency,
	getDiscount,
	getExtraChargesList,
	getFinalPrice,
	getInventoryDiscount,
	getOriginalPrice,
	getPriceBreakup,
	getPricePayable,
	getPriceSaved,
	getProductCashbackAmount,
	getWalletCreditsUsedForBooking,
} from 'Utils/breakupUtils';
import { fetchBreakup, fetchSeatmapBreakup } from 'Thunks/breakup';
import PromoCode from 'Components/common/promoCode';
import BreakupItemTooltip from 'Components/common/priceBreakupItemWithTooltip';
import {
	AVAILABILITY_TYPE,
	BOOKING_FLOW_STAGE,
	BOOKING_FLOW_TYPE,
	FLEXIBLE_START_TIME,
	PROFILE_TYPE,
	QUERY_PARAM,
	VALIDITY_TYPES,
} from 'Constants/constants';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import LP from 'Components/common/localizedTags/localizedParagraph';
import BookingFeeSection from 'Containers/common/bookingFeeSection';
import AvailabilityText from './availabilityText';
import LoginWrapper from 'Components/common/loginWrapper';
import Conditional from 'Components/common/conditional';
import { strings } from 'Constants/strings';
import {
	setBookingTourId,
	setBookingVariantId,
	setPromoCode,
} from 'Actions/booking';
import {
	showCashbackOnBookingSummary,
	showDateTimeOnBookingSummary,
	showPaxInfoOnBookingSummary,
	showPromoCodeSection,
	showTourInfoOnBookingSummary,
} from 'Utils/checkoutScreenUtils';
import {
	getCancellationPolicyString,
	getFormattedValidUntilDate,
	isDigitalExperienceProduct as isDigitalExperienceProductfromProductUtils,
	getOpenDatedValidity,
} from 'Utils/productUtils';
import { isNormalUser } from 'Utils/userUtils';
import {
	formatTime,
	getCurrentDateInTimezone,
	getDayName,
	getLocalTimezoneSuffix,
} from 'Utils/dateUtils';
import {
	CalendarIconMin,
	GreenCheck,
	RatingStarMin,
	SavedMoneySvg,
	TicketSvg,
} from 'Assets/svg/checkout';
import { TimerSvg } from 'Assets/svg/boosters';
import { getAvailableInventory, getTour } from 'Utils/pricingUtils';
import colors from 'Static/typography/colors';
import { getQueryObjectFromUrl } from 'Utils/urlUtils';
import { getFontDetailsByLabel, Image } from '@headout/aer';
import PlatformUtils from 'Utils/platformUtils';
import TYPE_LABELS from 'Static/typography/labels';
import { getPrefixedTourName } from 'Utils/tourUtils';
import { getImgixUrl } from 'Utils/imageUtils';
import { CashWings } from 'Assets/commonSvgs';
import { TicketClockSvg } from 'Assets/svg/confirmationPageCta';
import { isNonHeadoutWhitelabel } from 'Utils/hostUtils';
import { trackEvent } from 'Utils/analytics';
import { isReservationFlow } from 'Utils/reserveUtils';
import {
	getCancellationPolicyByTourId,
	getTicketValidityByTourId,
} from 'Utils/checkoutMetadata';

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
		props.isOnSelectPage ? 'none' : `1px solid ${colors.GREY['88']}`};
	background-color: ${props =>
		props.isOnSelectPage ? colors.GREY['44'] : 'none'};

	.tour-number-text {
		${getFontDetailsByLabel(TYPE_LABELS.TABLE_SMALL_HEAVY)};
		color: ${props =>
			props.isOnSelectPage ? colors.WHITE : colors.GREY['88']};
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

const ProductSummary = styled.div`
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
			margin-bottom: ${props => (props.isOnSelectPage ? '0' : '0.8rem')};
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

const SavedBooster = styled.div`
	display: grid;
	grid-column-gap: 0.4rem;
	padding: 0.4rem 0.6rem;
	margin-top: 0.5rem;
	border-radius: 0.2rem;
	background: ${colors.SOOTHING_GREEN};
	width: max-content;
	grid-template-columns: auto auto;
	align-items: center;

	svg {
		height: 1.3rem;
		width: 1.3rem;
	}

	span {
		color: ${colors.GREEN_3};
		${getFontDetailsByLabel(TYPE_LABELS.MISC_TAG_REGULAR)};
	}
`;

const BookingSummaryWrapper = styled.div`
	margin-top: ${({ isStickyVariant, marginTop, pageHasScrolled }) =>
		isStickyVariant && pageHasScrolled ? `${marginTop}px` : '0'};
`;

const BookingDetails = styled.div`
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
		:not(.service-fee-tooltip) {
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

const DateTicketTypeContainer = styled.div`
	margin: ${({ isStickyVariant }) =>
		isStickyVariant ? '1rem 2.4rem' : '2.4rem'};
	display: grid;
	grid-row-gap: 1.2rem;

	&:empty {
		display: none;
	}
`;

const TotalPayableWrapper = styled.div`
	display: grid;
	grid-template-columns: auto auto;
	justify-content: space-between;

	.payable-value,
	.payable-title {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
	}
`;

const Separator = styled.div`
	border-top: 1px ${({ dashed }) => (dashed ? 'dashed' : 'solid')}
		${colors.GREY['E2']};
	margin: ${({ noMargin }) => (noMargin ? `2.4rem 0` : `2.4rem 2rem`)};
`;

const BreakupRow = styled.div`
	display: flex;
	justify-content: space-between;
	margin-bottom: 1rem;
	cursor: pointer;

	@media (max-width: 768px) {
		margin-bottom: 1.2rem;
	}
`;

const BreakupLabel = styled.div`
	display: grid;
	grid-template-columns: auto 1rem;
	grid-gap: 0.8rem;
	align-items: center;
	color: ${colors.GREY['44']};
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)};

	&.tea-green {
		color: ${colors.GREEN_3};
		path {
			fill: ${colors.GREEN_3};
		}
	}

	${({ hasIcon }) =>
		hasIcon
			? `
		display: flex;
		svg {
			height: 1.6rem;
			width: 1.6rem;
		}
	`
			: ``};
`;

const IconTextWrapper = styled.div`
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

const BreakupValue = styled.div`
	color: ${colors.GREY['44']};
	${getFontDetailsByLabel(TYPE_LABELS.TABLE_MEDIUM)};

	&.tea-green {
		color: ${colors.GREEN_3};
	}
`;

const BoosterContainer = styled.div`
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

class BookingSummaryCardElements extends React.PureComponent {
	static propTypes = {
		product: PropTypes.object,
		booking: PropTypes.object,
		pricing: PropTypes.object,
		paxSelections: PropTypes.array,
		profileType: PropTypes.string,
		priceProfile: PropTypes.object,
		currency: PropTypes.object,
		onSetPromoCode: PropTypes.func,
		breakup: PropTypes.object,
		onFetchBreakup: PropTypes.func,
		onFetchSeatmapBreakup: PropTypes.func,
		user: PropTypes.object,
		onPromoCodeApply: PropTypes.func,
		onPromoCodeInputChange: PropTypes.func,
		cookies: PropTypes.object,
		productTags: PropTypes.array,
		host: PropTypes.string.isRequired,
		showCashbackInfo: PropTypes.bool.isRequired,
		isDigitalExperienceProduct: PropTypes.bool.isRequired,
		isCombo: PropTypes.bool,
		isStickyVariant: PropTypes.bool,
		seatNumbers: PropTypes.string,
	};

	bookingDetailsRef = React.createRef();

	state = {
		bookingDetailsHeight: this.bookingDetailsRef?.current?.clientHeight,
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
		this.isSeatmapProduct = isSeatmap(pricing);
		this.fetchBreakup({ booking, pricing });
		window.addEventListener('scroll', this.setPageScrollStatus);
	}

	componentDidUpdate(prevProps) {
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
			bookingDetailsHeight: this.bookingDetailsRef?.current?.clientHeight,
		}));
	}

	sendAnalyticsEvent = type => {
		const {
			product: { id },
		} = this.props;

		trackEvent({
			'Tour Group ID': Number(id),
			eventName: 'Itinerary Card Edit Button Clicked',
			Type: type,
		});
	};

	haveComboSelectionsChanged = prevProps => {
		if (!this.props.isCombo) return false;

		return (
			this.hasTourDateChanged(prevProps) ||
			this.hasTourTimeChanged(prevProps) ||
			this.haveTourPeoplePaxChanged(prevProps) ||
			this.haveTourGroupPaxChanged(prevProps)
		);
	};

	hasTourDateChanged = prevProps => {
		const {
			pricing: { tourIds },
			booking,
		} = this.props;
		const { booking: prevBooking } = prevProps;

		return tourIds.some(
			tourId =>
				getTourSelectionState(booking, tourId)?.selectedTourDate !==
				getTourSelectionState(prevBooking, tourId)?.selectedTourDate,
		);
	};

	hasTourTimeChanged = prevProps => {
		const {
			pricing: { tourIds },
			booking,
		} = this.props;
		const { booking: prevBooking } = prevProps;

		return tourIds.some(
			tourId =>
				getTourSelectionState(booking, tourId)?.selectedTourTime !==
				getTourSelectionState(prevBooking, tourId)?.selectedTourTime,
		);
	};

	haveTourPeoplePaxChanged = prevProps => {
		const {
			pricing: { tourIds },
			booking,
		} = this.props;
		const { booking: prevBooking } = prevProps;

		return tourIds.some(
			tourId =>
				getTourSelectionState(booking, tourId)?.['tourSelectionMap'] !==
				getTourSelectionState(prevBooking, tourId)?.[
					'tourSelectionMap'
				],
		);
	};

	haveTourGroupPaxChanged = prevProps => {
		const {
			pricing: { tourIds },
			booking,
		} = this.props;
		const { booking: prevBooking } = prevProps;

		return tourIds.some(
			tourId =>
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
		this.isSeatmapProduct
			? getTicketDescriptionfromSeatmapUtils(
					this.props.booking,
					this.props.pricing,
			  )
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
		const priceAsString = formatPrice(pricePayable, currency);
		const billableCurrency = getBillableCurrency(breakup);
		const billablePrice = getBillablePrice(breakup);
		const billablePriceAsString = formatPrice(
			billablePrice,
			billableCurrency,
		);
		const conversionString = getConversionString(breakup);
		const promoCodeDiscount = getDiscount(breakup);
		const inventoryDiscount = getInventoryDiscount(breakup);
		const appliedPromoCode = getAppliedPromoCode(booking);
		const couponDiscountAsString = formatPrice(promoCodeDiscount, currency);
		const inventoryDiscountAsString = formatPrice(
			inventoryDiscount,
			currency,
		);
		const cashbackAmount = getCashbackAmount(breakup);
		const cashbackAsString = formatPrice(cashbackAmount, currency);
		const cashbackText = strings.formatString(
			user ? strings.CP_RECEIVE_CASHBACK : strings.CNF_CASHBACK_ELIGIBLE,
			cashbackAsString,
		);
		const productCashback = getProductCashbackAmount(breakup);
		const productCashbackAsString = formatPrice(productCashback, currency);
		const couponCashback = getCouponCashbackAmount(breakup);
		const couponCashbackAsString = formatPrice(couponCashback, currency);
		const walletCreditsAsString = formatPrice(walletCreditsUsed, currency);
		const selectionText = getPeopleDescription(booking);
		const pricesWithSelections = this.isSeatmapProduct
			? getPricesWithSelections(booking)
			: null;
		const originalPrice = getOriginalPrice(breakup);
		const originalPriceAsString = formatPrice(originalPrice, currency);
		const finalPrice = getFinalPrice(breakup);
		const finalPriceAsString = formatPrice(finalPrice, currency);
		const priceSavedAmount = getPriceSaved(breakup);
		const priceSavedAsString = formatPrice(priceSavedAmount, currency);
		const creditAndPurchaseDiscount = formatPrice(
			cashbackAmount - pricePayable,
			currency,
		);
		return {
			currency,
			priceAsString,
			billableCurrency,
			billablePriceAsString,
			conversionString,
			promoCodeDiscount,
			inventoryDiscount,
			appliedPromoCode,
			couponDiscountAsString,
			inventoryDiscountAsString,
			cashbackAmount,
			cashbackText,
			cashbackAsString,
			productCashback,
			productCashbackAsString,
			priceSavedAmount,
			priceSavedAsString,
			couponCashback,
			couponCashbackAsString,
			walletCreditsUsed,
			walletCreditsAsString,
			selectionText,
			pricesWithSelections,
			originalPriceAsString,
			finalPriceAsString,
			creditAndPurchaseDiscount,
		};
	};

	getExtraChargesHTML = () => {
		const { breakup } = this.props;
		const currency = getCurrency(breakup);
		const extraChargesList = getExtraChargesList(breakup);
		return extraChargesList
			? extraChargesList.map((item, index) => {
					const { name, value } = item;
					let itemName = name;
					let tooltip = null;
					const valueAsString = formatPrice(value, currency);
					if (name === 'Fees') {
						itemName = strings.EXTRA_CHARGES.SERVICE_FEE.TEXT;
						tooltip = (
							<BreakupItemTooltip
								className='service-fee-tooltip'
								text={itemName}
								tooltipHTML={
									<LP className='block'>
										{
											strings.EXTRA_CHARGES.SERVICE_FEE
												.TOOLTIP_TEXT
										}
									</LP>
								}
								tooltipType='service fee'
							/>
						);
					}
					return (
						<BreakupRow key={index}>
							<BreakupLabel className='block item-name'>
								{tooltip || itemName}
							</BreakupLabel>
							<BreakupValue className='block value'>
								{valueAsString}
							</BreakupValue>
						</BreakupRow>
					);
			  })
			: null;
	};

	getPaxSelectionPrices = () => {
		const { paxSelections, priceProfile, currency, product, seatNumbers } =
			this.props;
		const priceProfilePersons = priceProfile?.persons;

		return paxSelections.map(({ type, number }, index) => {
			const originalPrice = priceProfilePersons.find(
				profile => profile?.type === type,
			)?.retailPrice;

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
							{formatPrice(originalPrice * number, currency)}
						</span>
					</BreakupValue>
				</BreakupRow>
			);
		});
	};

	getPaxBreakup = () => {
		const { profileType, breakup, currency } = this.props;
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
							!this.isSeatmapProduct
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

	fetchBreakup = ({ booking, pricing }) => {
		const { onFetchBreakup, onFetchSeatmapBreakup } = this.props;
		const { id } = booking;
		if (this.isSeatmapProduct) {
			onFetchSeatmapBreakup({
				id,
				booking,
				pricing,
			});
		} else {
			onFetchBreakup({
				id,
				booking,
				pricing,
			});
		}
	};

	editSelection = (tourId, index) => {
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

	getTourSlotDetails = selectionState => {
		let editSectionText = '';
		if (selectionState) {
			const { selectedTourDate, selectedTourTime } = selectionState;
			const momentDate = moment(selectedTourDate);
			const day = getDayName(momentDate);
			const formattedDate = momentDate.format('D MMMM, YYYY');
			if (selectedTourTime === FLEXIBLE_START_TIME || !selectedTourTime) {
				editSectionText = `${day}, ${formattedDate}`;
			} else {
				const formattedTime = formatTime(selectedTourTime);
				editSectionText = `${day}, ${formattedDate}, ${formattedTime}`;
			}
		}
		return editSectionText;
	};

	getTourBreakupSection = (tourId, index) => {
		const { pricing, booking, isOnSelectPage } = this.props;
		const tour = getTour(pricing, tourId);
		const selectionState = getTourSelectionState(booking, tourId);
		if (!tour || !selectionState) return null;

		return (
			<TourBreakupSection key={tourId}>
				<TourDetails>
					<TourTitle>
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

	getPaxBreakupSection = (tourId, selectionState) => {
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
						persons.find(person => person?.type === paxType) || {};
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
		return tourIds.map((tourId, index) =>
			this.getTourBreakupSection(tourId, index),
		);
	};

	renderPriceSummary = () => {
		const {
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
			isOnSelectPage,
			isStickyVariant,
		} = this.props;
		const {
			priceAsString,
			billableCurrency,
			promoCodeDiscount,
			appliedPromoCode,
			currency,
			couponCashback,
			cashbackAmount,
			cashbackAsString,
			cashbackText,
			couponDiscountAsString,
			pricesWithSelections,
			walletCreditsUsed,
			walletCreditsAsString,
			inventoryDiscount,
			inventoryDiscountAsString,
			priceSavedAmount,
			priceSavedAsString,
		} = this.getBreakupInfo();

		const discountLabel = isNonHeadoutWhitelabel({ host })
			? strings.CP_BREAKUP_SECTION_TYPES.DISCOUNT
			: strings.CMN_HEADOUT_DISCOUNT;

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
					{showPaxInfoOnBookingSummary(productTags) &&
						!isCombo &&
						this.getPaxBreakup()}
					{this.isSeatmapProduct
						? pricesWithSelections.map(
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
					<Conditional
						if={
							walletCreditsUsed ||
							promoCodeDiscount ||
							couponCashback ||
							inventoryDiscount > 0
						}
					>
						<Separator noMargin dashed />
					</Conditional>
					{isCombo ? (
						<BookingFeeSection />
					) : (
						this.getExtraChargesHTML()
					)}
					<Conditional if={inventoryDiscount > 0}>
						<BreakupRow>
							<BreakupLabel className='block item-name tea-green'>
								{discountLabel}
							</BreakupLabel>
							<BreakupValue className='block lighter value tea-green'>
								- {inventoryDiscountAsString}
							</BreakupValue>
						</BreakupRow>
					</Conditional>
					<Conditional if={walletCreditsUsed}>
						<BreakupRow>
							<BreakupLabel className='block item-name tea-green'>
								{strings.CMN_HEADOUT_WALLET}
							</BreakupLabel>
							<BreakupValue className='block lighter value tea-green'>
								- {walletCreditsAsString}
							</BreakupValue>
						</BreakupRow>
					</Conditional>
					{(appliedPromoCode && promoCodeDiscount) ||
					couponCashback ? (
						<BreakupRow>
							<BreakupLabel hasIcon className='tea-green'>
								{strings.CMN_PROMO_CODE}
							</BreakupLabel>
							<BreakupValue className='block tea-green value'>
								{promoCodeDiscount
									? `- ${couponDiscountAsString}`
									: `${
											billableCurrency
												? billableCurrency?.localSymbol
												: ''
									  }0`}
							</BreakupValue>
						</BreakupRow>
					) : null}
					<Separator noMargin />
					<TotalPayableWrapper isStickyVariant={isStickyVariant}>
						<div className='payable-title'>
							{strings.CP_TOTAL_PAYABLE}
						</div>
						<div className='payable-value'>{priceAsString}</div>
						<Conditional
							if={isStickyVariant && priceSavedAmount > 0}
						>
							<SavedBooster isStickyVariant={isStickyVariant}>
								<SavedMoneySvg className='saved-money' />
								<span className='block'>
									{strings.YOU_SAVED} {priceSavedAsString}
								</span>
							</SavedBooster>
						</Conditional>
					</TotalPayableWrapper>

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

					{/* Todo: below will include product & coupon cashback */}
					{cashbackAmount &&
					showCashbackOnBookingSummary(productTags) &&
					isNormalUser(cookies) &&
					showCashbackInfo ? (
						<BreakupItemTooltip
							text={cashbackText}
							tooltipHTML={tooltipText}
							heading={strings.CMN_SIGN_IN}
							tooltipType='cashback'
							icon={
								isMobile ? (
									<CashWings height={3} width={3} />
								) : null
							}
						/>
					) : null}

					<Conditional
						if={
							showPromoCodeSection(productTags) && !isOnSelectPage
						}
					>
						<PromoCode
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
		const { lang, id } = this.props;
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
				<Link href={dateEditRoute} as={dateEditURL} passHref>
					<EditLink
						onClick={() => this.sendAnalyticsEvent('Datetime')}
						className='block'
					>
						{strings.CMN_EDIT}
					</EditLink>
				</Link>
			</IconTextWrapper>
		);
	};

	renderTicketSelection = () => {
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
		if (!ticketDescription && showTourInfoOnBookingSummary(productTags))
			return;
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
			isOnSelectPage,
			priceSavedAmount,
			priceSavedAsString,
			isStickyVariant,
			checkoutMetadata,
			experienceTimezone,
		} = this.props;
		const isLimitedSeats = false;
		const isOpenDated = isTourGroupOpenDated(product);
		const priceBreakup = getPriceBreakup(breakup);
		const { name, reviewCount, averageRating, media = {} } = product;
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
			getTourInformation?.find(item => item?.tourId === selectedTourId) ||
			{};
		const { paxAvailability } = tourInformation ?? {};
		const remaining = paxAvailability?.reduce(
			(accSum, paxGroup) => paxGroup?.remaining + accSum,
			0,
		);
		const availability = paxAvailability?.[0]?.availability;
		const ticketValidity = getTicketValidityByTourId({
			checkoutMetadata,
			tourId: selectedTourId,
		});
		const { cancellable } = cancellationPolicy ?? {};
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
			reviewCount > 20 ||
			cancellable ||
			shouldShowValidityBooster ||
			!(extraChargesList && extraChargesList.length > 0) ||
			(availability === AVAILABILITY_TYPE.LIMITED &&
				remaining < 10 &&
				remaining > 0);
		const isReservationFlowType = isReservationFlow(product);
		const openDatedValidity = getOpenDatedValidity({
			selectedTourId,
			checkoutMetadata,
			experienceTimezone,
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
						if={
							showDateTimeOnBookingSummary(productTags) &&
							!instantCheckout &&
							!isCombo
						}
					>
						<DateTicketTypeContainer
							isStickyVariant={isStickyVariant}
						>
							<Conditional if={!isOpenDated}>
								{this.renderDateTimeSelection()}
							</Conditional>
							{this.renderTicketSelection()}
							<Conditional if={isOpenDated && openDatedValidity}>
								<IconTextWrapper threeColumn>
									<TicketSvg />
									<LSpan className='block'>
										{openDatedValidity}
									</LSpan>
								</IconTextWrapper>
							</Conditional>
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
							isStickyVariant={isStickyVariant}
							hasCVRBooster={hasCVRBooster}
						>
							<Conditional if={reviewCount > 20}>
								<Booster>
									<RatingStarMin />
									<LSpan className='block'>
										{strings.formatString(
											strings.PMPCMN_RATING,
											averageRating,
											reviewCount,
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
						<Separator dashed />
						<BookingSummaryContainer>
							<IconTextWrapper className='cvr-boosters timer'>
								<TimerSvg />
								{strings.CVRB.SELL_OUT_SOON}
							</IconTextWrapper>
						</BookingSummaryContainer>
					</Conditional>
				</div>
				{priceBreakup && <Separator />}
				{priceBreakup ? this.renderPriceSummary() : null}
			</BookingSummaryWrapper>
		);
	}
}

const mapStateToProps = (state, ownProps) => {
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

export const mapDispatchToProps = (dispatch, ownProps) => ({
	onFetchBreakup({ id, booking, pricing }) {
		dispatch(fetchBreakup({ id, booking, pricing }));
	},
	onFetchSeatmapBreakup({ id, booking, pricing }) {
		dispatch(fetchSeatmapBreakup({ id, booking, pricing }));
	},
	onSetPromoCode(promoCode) {
		dispatch(setPromoCode({ id: ownProps.router.query.id, promoCode }));
	},
	changeTourId({ id, tourId }) {
		dispatch(setBookingTourId({ id, tourId }));
	},
	changeVariantId({ id, variantId }) {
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
