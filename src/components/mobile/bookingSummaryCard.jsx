import React from 'react';
import { connect } from 'react-redux';
import withCookies from 'HOC/withCookies';
import Router, { withRouter } from 'next/router';
import moment from 'moment';
import PropTypes from 'prop-types';
import styled from 'styled-components';
import 'Utils/envUtils';
import {
	getBooking,
	getBreakup,
	getDomainConfig,
	getHost,
	getPricing,
	getProduct,
	getProductTags,
	getUser,
} from 'Utils/stateUtils';
import { formatPrice } from 'Utils/gen';
import {
	getConstructedDateTimeData,
	getPeopleDescription,
	getPeopleSelections,
	getPriceProfile,
	getSelectedInventory,
	getTicketDescription as getTicketDescriptionfromBookingUtils,
	getTourSelectionState,
} from 'Utils/bookingUtils';
import {
	getPricesWithSelections,
	getTicketDescription as getTicketDescriptionfromSeatmapUtils,
} from 'Utils/seatmapUtils';
import { getBookingFlowRoutes, isSeatmap } from 'Utils/bookingFlowUtils';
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
import PromoCode from './promoCode';
import BreakupItemTooltip from 'Components/common/priceBreakupItemWithTooltip';
import {
	BOOKING_FLOW_STAGE,
	FLEXIBLE_START_TIME,
	PROFILE_TYPE,
	QUERY_PARAM,
	TYPE_LABELS,
} from 'Constants/constants';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import LP from 'Components/common/localizedTags/localizedParagraph';
import BookingFeeSection from 'Containers/common/bookingFeeSection';
import AvailabilityText from './availabilityText';
import LoginWrapper from 'Components/common/loginWrapper';
import Conditional from 'Components/common/conditional';
import { strings } from 'Constants/strings';
import { setPromoCode } from 'Actions/booking';
import {
	showCashbackOnBookingSummary,
	showDateTimeOnBookingSummary,
	showPaxInfoOnBookingSummary,
	showPromoCodeSection,
	showTourInfoOnBookingSummary,
} from 'Utils/checkoutScreenUtils';
import { isDigitalExperienceProduct as isDigitalExperienceProductfromProductUtils } from 'Utils/productUtils';
import { isNormalUser } from 'Utils/userUtils';
import {
	formatTime,
	getDayName,
	getLocalTimezoneSuffix,
} from 'Utils/dateUtils';
import {
	CalendarIconSvg,
	CheckIconSvg,
	FreeIcon,
	SavedMoneySvg,
	TourIconSvg,
} from 'Assets/svg/checkout';
import { TimerSvg } from 'Assets/svg/boosters';
import { getAvailableInventory, getTour } from 'Utils/pricingUtils';
import colors from 'Static/typography/colors';
import { getQueryObjectFromUrl } from 'Utils/urlUtils';
import { getFontDetailsByLabel } from '@headout/aer';
import Rating from 'Components/common/rating';
import { CashWings } from 'Assets/commonSvgs';
import PlatformUtils from 'Utils/platformUtils';
import { getPrefixedTourName } from 'Utils/tourUtils';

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
	border: 1px solid ${colors.GREY['88']};
	margin-right: 0.8rem;
	height: 2.4rem;
	width: 2.4rem;
	display: flex;
	align-items: center;
	justify-content: center;

	.tour-number-text {
		${getFontDetailsByLabel(TYPE_LABELS.TABLE_SMALL_HEAVY)};
		color: ${colors.GREY['88']};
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
	display: grid;
	grid-template-columns: 1fr 10.4rem;
	grid-column-gap: 1.6rem;
	padding: 2.4rem 2rem 0;
	align-items: center;

	.title-container {
		.name {
			margin-bottom: 0.8rem;
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
		}
	}

	.image-container {
		img {
			border-radius: 0.4rem;
			object-fit: cover;
		}
	}
`;

const SavedBooster = styled.div`
	display: grid;
	grid-column-gap: 0.4rem;
	padding: 0.4rem 0.6rem;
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

const CVRBooster = styled.div`
	display: grid;
	grid-column-gap: 1.2rem;
	grid-template-columns: 1.6rem auto;

	svg {
		height: 1.6rem;
		width: 1.6rem;
	}

	span {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)};
		color: ${colors.GREY['44']};
	}
`;

const CVRBoosterContainer = styled.div`
	display: grid;
	grid-row-gap: 1.6rem;
	padding: 1.6rem 0;
	border-bottom: 1px solid ${colors.GREY['E2']};
	margin: 0 0 2rem;

	&:empty {
		display: none;
	}
`;

const BookingSummaryWrapper = styled.div``;

const BookingSummaryContainer = styled.div`
	padding: 0 2rem;

	.info-item-wrapper {
		margin-top: 1.6rem;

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

const TotalPayableWrapper = styled.div`
	display: grid;
	grid-template-columns: auto auto;
	justify-content: space-between;
	.payable-value,
	.payable-title {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
	}
`;

const DashedSeparator = styled.div`
	border-top: 1px dashed ${colors.GREY['E2']};
	margin: 2.4rem 2rem;
`;

const BreakupRow = styled.div`
	display: flex;
	justify-content: space-between;
	margin-bottom: 1rem;
	cursor: pointer;

	@media (max-width: 768px) {
		margin-bottom: 2rem;
	}
`;

const BreakupLabel = styled.div`
	display: grid;
	grid-template-columns: auto 1rem;
	grid-gap: 0.8rem;
	align-items: center;
	color: ${colors.GREY['44']};
	&.tea-green {
		color: ${colors.GREEN_3};
		path {
			fill: ${colors.GREEN_3};
		}
	}
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)};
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
	display: flex;
	column-gap: 0.8rem;
	align-items: center;
	margin: 2rem 0;
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)};

	svg {
		height: 1.6rem;
		width: 1.6rem;
	}
`;

const BreakupValue = styled.div`
	color: ${colors.GREY['44']};
	&.tea-green {
		color: ${colors.GREEN_3};
	}
	${getFontDetailsByLabel(TYPE_LABELS.TABLE_MEDIUM)};
`;

class BookingSummaryCardElements extends React.PureComponent {
	static propTypes = {
		product: PropTypes.object.isRequired,
		booking: PropTypes.object.isRequired,
		pricing: PropTypes.object.isRequired,
		paxSelections: PropTypes.array,
		profileType: PropTypes.string,
		priceProfile: PropTypes.object,
		currency: PropTypes.object.isRequired,
		onSetPromoCode: PropTypes.func.isRequired,
		originalPriceProfileId: PropTypes.number,
		breakup: PropTypes.object,
		onFetchBreakup: PropTypes.func.isRequired,
		onFetchSeatmapBreakup: PropTypes.func.isRequired,
		user: PropTypes.object,
		onPromoCodeApply: PropTypes.func,
		onPromoCodeInputChange: PropTypes.func.isRequired,
		cookies: PropTypes.object.isRequired,
		productTags: PropTypes.array,
		host: PropTypes.string.isRequired,
		showCashbackInfo: PropTypes.bool.isRequired,
		isDigitalExperienceProduct: PropTypes.bool.isRequired,
		isCombo: PropTypes.bool,
	};

	componentDidMount() {
		const { booking, pricing } = this.props;
		this.isSeatmapProduct = isSeatmap(pricing);
		this.fetchBreakup({ booking, pricing });
	}

	componentWillReceiveProps(nextProps) {
		const { user: nextUser, booking: nextBooking } = nextProps;
		const { user, booking } = this.props;
		const hasCustomerCountChanged =
			booking.get('selectionMap') !== nextBooking.get('selectionMap') ||
			booking.get('groupSize') !== nextBooking.get('groupSize');
		const shallApplyPromoCode = nextBooking.getIn([
			'promoObject',
			'shallApplyPromoCode',
		]);
		if (
			user !== nextUser ||
			hasCustomerCountChanged ||
			shallApplyPromoCode
		) {
			this.fetchBreakup(nextProps);
		}
	}

	getDateTime = () => {
		const {
			booking,
			pricing,
			isDigitalExperienceProduct,
			isCombo,
		} = this.props;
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
		const {
			paxSelections,
			pricing,
			priceProfile,
			originalPriceProfileId,
			currency,
		} = this.props;
		const finalProfilePersons = priceProfile?.get('persons');
		const originalProfilePersons = pricing.getIn([
			'priceProfileMap',
			String(originalPriceProfileId),
			'persons',
		]);
		return paxSelections.map(({ type, number }, index) => {
			const originalPrice = originalProfilePersons
				.find(profile => profile.get('type') === type)
				.get('price');
			const finalPrice = finalProfilePersons
				.find(profile => profile.get('type') === type)
				.get('price');
			return (
				<BreakupRow className='breakup-item-wrapper' key={index}>
					<BreakupLabel className='block bolder item-name'>
						{`${number} ${
							strings.CP_PERSON_TYPES[type][
								`${number > 1 ? 'plural' : 'singular'}`
							]
						}`}
					</BreakupLabel>
					<BreakupValue className='block-inline-flex'>
						<span className='block bold value'>
							{formatPrice(finalPrice * number, currency)}
						</span>
					</BreakupValue>
				</BreakupRow>
			);
		});
	};

	getPaxBreakup = () => {
		const { profileType, breakup, currency } = this.props;
		const { selectionText } = this.getBreakupInfo();
		const bookingPriceBreakup = getBookingPriceBreakupList(
			breakup,
		)?.first();
		const finalPrice = bookingPriceBreakup?.get('finalPrice');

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

	editSelection = tourId => {
		const {
			product: { id },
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
		Router.push(calculatedPagesRoute, calculatedRoute);
	};

	getTourSlotDetails = selectionState => {
		let editSectionText = '';
		if (selectionState) {
			const { selectedTourDate, selectedTourTime } = selectionState;
			const momentDate = moment(selectedTourDate);
			const day = getDayName(momentDate);
			const formattedDate = momentDate.format('D MMMM, YYYY');
			if (selectedTourTime === FLEXIBLE_START_TIME) {
				editSectionText = `${day}, ${formattedDate}`;
			} else {
				const formattedTime = formatTime(selectedTourTime);
				editSectionText = `${day}, ${formattedDate}, ${formattedTime}`;
			}
		}
		return editSectionText;
	};

	getTourBreakupSection = (tourId, index) => {
		const { pricing, booking } = this.props;
		const tour = getTour(pricing, tourId);
		const selectionState = getTourSelectionState(booking, tourId);
		if (!tour || !selectionState) return null;

		return (
			<TourBreakupSection key={tourId}>
				<TourDetails>
					<TourTitle>
						<TourNumber>
							<span className='tour-number-text'>
								{index + 1}
							</span>
						</TourNumber>
						<TourName>
							<LSpan className='tour-name-text'>
								{getPrefixedTourName(tour)}
							</LSpan>
						</TourName>
						<EditButton onClick={() => this.editSelection(tourId)}>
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
		const priceProfile = inventory?.get('finalPriceProfile');
		if (!priceProfile) return null;
		const { type, persons } = priceProfile;
		if (type === PROFILE_TYPE.PER_PERSON) {
			return tourSelectionMap
				.entrySeq()
				.toArray()
				.map(([paxType, paxNum]) => {
					const { displayName } =
						persons.find(
							person => person.get('type') === paxType,
						) || {};
					const name =
						(Number(paxNum) > 1
							? strings.CP_PERSON_TYPES[paxType]?.plural
							: strings.CP_PERSON_TYPES[paxType]?.singular) ||
						displayName;
					const price = priceBreakupByPaxType
						?.get(paxType)
						?.get('listingPrice');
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
				});
		}
		const groupPrice = priceBreakupByPaxType
			?.get('GROUP')
			.get('listingPrice');
		return (
			<Conditional if={Number(tourGroupSize) > 0 && groupPrice}>
				<PaxDetails>
					<PaxSelection>
						{strings.formatString(
							strings.PPD_GROUP_SIZE,
							tourGroupSize,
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
			breakup,
			booking,
			user,
			onPromoCodeApply,
			onPromoCodeInputChange,
			onSetPromoCode,
			cookies,
			productTags,
			showCashbackInfo,
			isCombo,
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
		} = this.getBreakupInfo();
		const extraChargesList = getExtraChargesList(breakup);
		const isFreeCancellation = false;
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
			<div>
				<LSpan>
					{strings.formatString(
						strings.BBC_LOGIN_INFO,
						cashbackAsString || '',
					)}
				</LSpan>
				<LoginWrapper className='mt-1' user={user} />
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
					{isCombo ? (
						<BookingFeeSection />
					) : (
						this.getExtraChargesHTML()
					)}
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
					{promoCodeDiscount || couponCashback ? (
						<BreakupRow>
							<BreakupLabel hasIcon className='tea-green'>
								<span className='promo-code'>
									{appliedPromoCode}
								</span>{' '}
								Applied <CheckIconSvg />
							</BreakupLabel>
							<BreakupValue className='block tea-green value'>
								{promoCodeDiscount
									? `- ${couponDiscountAsString}`
									: `${
											billableCurrency
												? billableCurrency.get(
														'localSymbol',
												  )
												: ''
									  }0`}
							</BreakupValue>
						</BreakupRow>
					) : null}
					<TotalPayableWrapper>
						<div className='payable-title'>
							{strings.CP_TOTAL_PAYABLE}
						</div>
						<div className='payable-value'>{priceAsString}</div>
					</TotalPayableWrapper>

					<Conditional
						if={
							billableCurrency.get('code') !==
							currency.get('code')
						}
					>
						<BreakupItemTooltip
							text={
								billableCurrency
									? strings.formatString(
											strings.CP_BILLABLE.CURRENCY,
											billableCurrency.get('code'),
									  )
									: null
							}
							tooltipHTML={
								<LP className='block'>
									{billableCurrency
										? strings.formatString(
												strings.CP_BILLABLE.DESCRIPTION,
												<b>{currency.get('code')}</b>,
												<b>
													{billableCurrency.get(
														'code',
													)}
												</b>,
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
							tooltipType='cashback'
							icon={
								isMobile ? (
									<CashWings height={3} width={3} />
								) : null
							}
						/>
					) : null}

					<Conditional if={showPromoCodeSection(productTags)}>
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

					<CVRBoosterContainer>
						{!(extraChargesList && extraChargesList.size > 0) ? (
							<CVRBooster className='no-additional-fee'>
								<SavedMoneySvg className='saved-money' />{' '}
								<LSpan className='block'>
									{strings.CVRB.NO_ADDITIONAL_FEE}
								</LSpan>
							</CVRBooster>
						) : null}
						{isFreeCancellation ? (
							<CVRBooster className='free-cancellation'>
								<FreeIcon />{' '}
								<LSpan className='block'>
									{strings.formatString(
										strings.CVRB.FREE_CANCELLATION,
										new Date().toJSON().slice(0, 10),
									)}
								</LSpan>
							</CVRBooster>
						) : null}
					</CVRBoosterContainer>
				</div>
			</BookingSummaryContainer>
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
		} = this.props;
		const isLimitedSeats = false;
		const priceBreakup = getPriceBreakup(breakup);
		const { priceSavedAmount, priceSavedAsString } =
			this.getBreakupInfo() ?? {};
		const { name, reviewCount, averageRating, media = {} } = product;
		const { productImages = [] } = media;
		const [productImage] = productImages;
		const { inventoryMapByDateTime } = pricing;
		const {
			selectedDate,
			selectedTime,
			selectedTourId,
			instantCheckout,
		} = booking;
		const getTourInformation = inventoryMapByDateTime.hasIn([
			selectedDate,
			selectedTime,
		])
			? inventoryMapByDateTime.getIn([selectedDate, selectedTime])
			: undefined;
		const tourInformation =
			getTourInformation?.find(
				item => item.get('tourId') === selectedTourId,
			) || {};
		const { availability, remaining } = tourInformation;
		return (
			<BookingSummaryWrapper>
				<ProductSummary>
					<div className='title-container'>
						<p className='name'>{name}</p>
						<Conditional if={reviewCount > 0 && !isCombo}>
							<div className='review'>
								<Rating
									value={averageRating}
									fillColor='#ffbb58'
									emptyColor='#fff'
								/>
								<p className='review-count'>
									{strings.formatString(
										strings.REVIEW_COUNT,
										reviewCount,
									)}
								</p>
							</div>
						</Conditional>
						<Conditional if={priceSavedAmount > 0}>
							<SavedBooster>
								<SavedMoneySvg className='saved-money' />
								<span>
									{strings.YOU_SAVED} {priceSavedAsString}
								</span>
							</SavedBooster>
						</Conditional>
					</div>
					<Conditional if={productImage}>
						<div className='image-container'>
							<img
								src={productImage?.get('url')}
								alt={productImage?.get('alt')}
							/>
						</div>
					</Conditional>
				</ProductSummary>
				<div
					className={`booking-summary ${
						isCombo ? 'combo-summary' : ''
					}`}
				>
					<Conditional
						if={
							showDateTimeOnBookingSummary(productTags) &&
							!instantCheckout &&
							!isCombo
						}
					>
						<BookingSummaryContainer>
							<IconTextWrapper>
								<CalendarIconSvg />
								{this.getDateTime()}
							</IconTextWrapper>
						</BookingSummaryContainer>
					</Conditional>
					<Conditional if={isCombo}>
						{this.getComboBreakupSection()}
						<DashedSeparator />
					</Conditional>
					{this.getTicketDescription() &&
					showTourInfoOnBookingSummary(productTags) ? (
						<BookingSummaryContainer>
							<IconTextWrapper>
								<TourIconSvg />
								{this.getTicketDescription()}
							</IconTextWrapper>
						</BookingSummaryContainer>
					) : null}
					<Conditional if={availability}>
						<BookingSummaryContainer>
							<AvailabilityText
								availability={availability}
								remaining={remaining}
								isSeatmapFlow={false}
							/>
						</BookingSummaryContainer>
					</Conditional>
					<Conditional if={isLimitedSeats}>
						<BookingSummaryContainer>
							<IconTextWrapper className='cvr-boosters timer'>
								<TimerSvg />
								{strings.CVRB.SELL_OUT_SOON}
							</IconTextWrapper>
						</BookingSummaryContainer>
					</Conditional>
				</div>
				{priceBreakup ? this.renderPriceSummary() : null}
			</BookingSummaryWrapper>
		);
	}
}

const mapStateToProps = (state, ownProps) => {
	const { id } = ownProps.router.query;
	const product = getProduct(state, id);
	const pricing = getPricing(state, id);
	const booking = getBooking(state, id);
	const isDigitalExperienceProduct = isDigitalExperienceProductfromProductUtils(
		product,
	);
	const breakup = getBreakup(state, id);
	const user = getUser(state);
	const inventory = getSelectedInventory(pricing, booking);
	const priceProfile = getPriceProfile(pricing, booking);
	const profileType = priceProfile && priceProfile.get('type');
	const paxSelections = getPeopleSelections(booking);
	const originalPriceProfileId = inventory.get('originalPriceProfileId');
	const currency = product.get('currency');
	const host = getHost(state);
	const productTags = getProductTags(state, id, booking).toJS();
	const showCashbackInfo = getDomainConfig(state, ['showCashbackInfo']);
	return {
		product,
		pricing,
		booking,
		profileType,
		paxSelections,
		breakup,
		user,
		priceProfile,
		originalPriceProfileId,
		currency,
		host,
		productTags,
		showCashbackInfo,
		isDigitalExperienceProduct,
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
