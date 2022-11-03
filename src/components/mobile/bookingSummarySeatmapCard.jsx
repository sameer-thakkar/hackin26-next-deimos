import React from 'react';
import { connect } from 'react-redux';
import withCookies from 'HOC/withCookies';
import { withRouter } from 'next/router';
import Link from 'next/link';
import PropTypes from 'prop-types';
import {
	AVAILABILITY_TYPE,
	BOOKING_FLOW_STAGE,
	DISNEY_SHOWS_PRODUCT_IDS,
	VALIDITY_TYPES,
} from 'Constants/constants';
import { strings } from 'Constants/strings';
import {
	getBooking,
	getBreakup,
	getCheckoutMetadataById,
	getCurrentCityTimeZone,
	getDomainConfig,
	getHost,
	getPricing,
	getProduct,
	getUser,
} from 'Utils/stateUtils';
import { getFontDetailsByLabel, Image } from '@headout/aer';
import { formatPrice } from 'Utils/gen';
import { getConstructedDateTimeData } from 'Utils/bookingUtils';
import {
	getPricesWithSelections,
	getTicketDescription,
} from 'Utils/seatmapUtils';
import { getAppliedPromoCode } from 'Utils/promoUtils';
import {
	getBillableCurrency,
	getBillablePrice,
	getCashbackAmount,
	getConversionString,
	getCouponCashbackAmount,
	getCurrency,
	getDiscount,
	getExtraChargesList,
	getOriginalPrice,
	getPriceBreakup,
	getPricePayable,
	getPriceSaved,
	getProductCashbackAmount,
	getWalletCreditsUsedForBooking,
} from 'Utils/breakupUtils';
import { fetchSeatmapBreakup } from 'Thunks/breakup';
import { fetchCheckoutMetadata } from 'Thunks/checkoutMetadata';
import PromoCode from 'Components/common/promoCode';
import BreakupItemTooltip from '../common/priceBreakupItemWithTooltip';
import styled from 'styled-components';
import LP from '../common/localizedTags/localizedParagraph';
import AvailabilityText from './availabilityText';
import LSpan from '../common/localizedTags/localizedSpan';
import LoginWrapper from '../common/loginWrapper';
import Conditional from '../common/conditional';
import { setPromoCode } from 'Actions/booking';
import { isNormalUser } from 'Utils/userUtils';
import {
	CalendarIconMin,
	GreenCheck,
	RatingStarMin,
	SavedMoneySvg,
	TicketSvg,
} from 'Assets/svg/checkout';
import { TicketClockSvg } from 'Assets/svg/confirmationPageCta';
import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';
import { getImgixUrl } from 'Utils/imageUtils';
import { getCancellationPolicy } from 'Utils/tourUtils';
import { getBookingFlowRoute, getBookingFlowUrl } from 'Utils/bookingFlowUtils';
import { getCheckoutMetadataRequestObject } from 'Utils/checkoutScreenUtils';
import {
	getCancellationPolicyByTourId,
	getTicketValidityByTourId,
} from 'Utils/checkoutMetadata';
import { getFormattedValidUntilDate } from 'Utils/productUtils';
import { getCurrentDateInTimezone } from 'Utils/dateUtils';

const BookingSummaryWrapper = styled.div``;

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

const ProductSummary = styled.div`
	display: grid;
	grid-template-columns: 1fr 10.4rem;
	grid-column-gap: 0.8rem;
	padding: 2.4rem 2rem 0;
	align-items: flex-start;

	.review {
		margin-top: -0.8rem;
	}

	.title-container {
		display: grid;
		grid-row-gap: 0.8rem;

		.name {
			margin-bottom: 0.8rem;
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
		}
	}

	.image-container {
		img {
			aspect-ratio: 16 / 10;
			border-radius: 0.4rem;
			object-fit: cover;
		}
	}
`;

const DateTicketTypeContainer = styled.div`
	margin: 2.4rem;
	display: grid;
	grid-row-gap: 1.2rem;

	&:empty {
		display: none;
	}
`;

const BookingSummaryContainer = styled.div`
	padding: 0 2.4rem;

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

const BoosterContainer = styled.div`
	display: grid;
	grid-row-gap: 1.6rem;
	padding: 2.4rem 0;
	border-top: 1px solid ${colors.GREY['E2']};
	border-bottom: 1px solid ${colors.GREY['E2']};
	margin: 2.4rem;
	${({ hasCVRBooster }) =>
		!hasCVRBooster ? `border-bottom: none; padding: 0;` : ''};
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
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_XS)};
	line-height: 2rem; // overriden to center the element with IconTextWrapper's first line.

	&& {
		color: ${colors.BEACH};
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

const BreakupValue = styled.div`
	color: ${colors.GREY['44']};
	${getFontDetailsByLabel(TYPE_LABELS.TABLE_MEDIUM)};

	&.tea-green {
		color: ${colors.GREEN_3};
	}
`;

class BookingSummarySeatmapCardElements extends React.Component {
	static propTypes = {
		product: PropTypes.object,
		booking: PropTypes.object,
		pricing: PropTypes.object,
		breakup: PropTypes.object,
		onFetchSeatmapBreakup: PropTypes.func,
		user: PropTypes.object,
		onSetPromoCode: PropTypes.func,
		onPromoCodeApply: PropTypes.func,
		onPromoCodeInputChange: PropTypes.func,
		cookies: PropTypes.object,
		host: PropTypes.string,
		showCashbackInfo: PropTypes.bool,
	};

	componentDidMount() {
		const {
			booking,
			pricing,
			onFetchSeatmapBreakup,
			onFetchCheckoutMetadata,
		} = this.props;
		const { id } = booking;
		onFetchSeatmapBreakup({ id, booking, pricing });
		const checkoutMetadataRequestObject = getCheckoutMetadataRequestObject({
			booking,
			pricing,
		});
		onFetchCheckoutMetadata({ ...checkoutMetadataRequestObject });
	}

	componentDidUpdate(prevProps) {
		const {
			user: nextUser,
			booking: nextBooking,
			pricing: nextPricing,
			onFetchSeatmapBreakup,
		} = this.props;
		const { user, booking } = prevProps;
		const hasCustomerCountChanged =
			booking?.selectionMap !== nextBooking?.selectionMap ||
			booking?.groupSize !== nextBooking?.groupSize;
		const shallApplyPromoCode =
			nextBooking?.promoObject?.shallApplyPromoCode;
		if (
			user !== nextUser ||
			hasCustomerCountChanged ||
			shallApplyPromoCode
		) {
			onFetchSeatmapBreakup({
				id: nextBooking?.id,
				booking: nextBooking,
				pricing: nextPricing,
			});
		}
	}

	getDateTime = () => {
		const { booking, pricing } = this.props;
		const constructedDateTimeData = getConstructedDateTimeData(
			booking,
			pricing,
		);
		return constructedDateTimeData.timeWithoutSeconds
			? `${constructedDateTimeData.timeWithoutSeconds}, ${constructedDateTimeData.expandedDate}`
			: `${constructedDateTimeData.expandedDate}`;
	};

	getTicketDescription = () =>
		getTicketDescription(this.props.booking, this.props.pricing);

	getBreakupInfo = () => {
		const { breakup, booking, user } = this.props;
		const currency = getCurrency(breakup);
		if (!currency) return null;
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
		const appliedPromoCode = getAppliedPromoCode(booking);
		const discountAsString = formatPrice(promoCodeDiscount, currency);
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
		const pricesWithSelections = getPricesWithSelections(booking);
		const originalPrice = getOriginalPrice(breakup);
		const originalPriceAsString = formatPrice(originalPrice, currency);
		const priceSavedAmount = getPriceSaved(breakup);
		const priceSavedAsString = formatPrice(priceSavedAmount, currency);
		return {
			currency,
			priceAsString,
			billableCurrency,
			billablePriceAsString,
			conversionString,
			promoCodeDiscount,
			appliedPromoCode,
			discountAsString,
			cashbackAmount,
			cashbackAsString,
			cashbackText,
			productCashback,
			productCashbackAsString,
			priceSavedAmount,
			priceSavedAsString,
			couponCashback,
			couponCashbackAsString,
			walletCreditsUsed,
			walletCreditsAsString,
			pricesWithSelections,
			originalPriceAsString,
		};
	};

	getExtraChargesHTML = () => {
		const { breakup } = this.props;
		const currency = getCurrency(breakup);
		const extraChargesList = getExtraChargesList(breakup);
		return extraChargesList
			? extraChargesList.map((item, index) => {
					const { name: itemName, value } = item;
					const valueAsString = formatPrice(value, currency);
					return (
						<BreakupRow key={index}>
							<BreakupLabel className='block item-name'>
								{itemName}
							</BreakupLabel>
							<BreakupValue className='block value'>
								{valueAsString}
							</BreakupValue>
						</BreakupRow>
					);
			  })
			: null;
	};

	getLtdFaceValue = price => Math.ceil((price / 1.2) * 4) / 4;

	showFaceValue = () =>
		DISNEY_SHOWS_PRODUCT_IDS.indexOf(this.props.product?.id) >= 0;

	renderPriceSummary = () => {
		const {
			product,
			booking,
			pricing,
			onPromoCodeApply,
			onPromoCodeInputChange,
			onSetPromoCode,
			cookies,
			showCashbackInfo,
			user,
		} = this.props;
		const {
			currency,
			priceAsString,
			billableCurrency,
			promoCodeDiscount,
			couponCashback,
			cashbackAmount,
			cashbackAsString,
			cashbackText,
			discountAsString,
			walletCreditsUsed,
			walletCreditsAsString,
			pricesWithSelections,
		} = this.getBreakupInfo();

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
				<LSpan>
					{strings.formatString(
						strings.BBC_LOGIN_INFO,
						cashbackAsString || '',
					)}
				</LSpan>
				<LoginWrapper user={user} />
			</div>
		);
		return (
			<div className='price-summary-container'>
				{pricesWithSelections.map(({ type, number, price }, i) => (
					<div className='breakup-item-wrapper' key={i}>
						<BreakupRow>
							<BreakupLabel className='block item-name'>
								{number} {type.toLowerCase()}
							</BreakupLabel>
							<BreakupValue className='block value'>
								{formatPrice(number * price, currency)}
							</BreakupValue>
						</BreakupRow>
						{this.showFaceValue() ? (
							<BreakupRow>
								<BreakupLabel className='block face-value'>
									Face Value{' '}
									{formatPrice(
										this.getLtdFaceValue(price),
										currency,
									)}{' '}
									(Per Ticket)
								</BreakupLabel>
							</BreakupRow>
						) : null}
					</div>
				))}

				{this.getExtraChargesHTML()}

				<Conditional if={walletCreditsUsed}>
					<BreakupRow>
						<BreakupLabel className='tea-green'>
							Headout Wallet
						</BreakupLabel>
						<BreakupValue className='block tea-green'>
							- {walletCreditsAsString}
						</BreakupValue>
					</BreakupRow>
				</Conditional>

				<Conditional if={promoCodeDiscount || couponCashback}>
					<BreakupRow>
						<BreakupLabel className='block item-name tea-green'>
							<span className='promo-code'>
								{strings.CMN_PROMO_CODE}
							</span>
						</BreakupLabel>
						<BreakupValue className='block value tea-green'>
							{promoCodeDiscount
								? `- ${discountAsString}`
								: `${
										billableCurrency
											? billableCurrency?.localSymbol
											: ''
								  }0`}
						</BreakupValue>
					</BreakupRow>
				</Conditional>

				<Separator noMargin />

				<TotalPayableWrapper>
					<div className='payable-title'>
						{strings.CP_TOTAL_PAYABLE}
					</div>
					<p className='payable-value'>{priceAsString}</p>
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
				<Conditional
					if={
						cashbackAmount &&
						isNormalUser(cookies) &&
						showCashbackInfo
					}
				>
					<BreakupItemTooltip
						text={cashbackText}
						tooltipHTML={tooltipText}
						tooltipType='cashback'
					/>
				</Conditional>

				<PromoCode
					booking={booking}
					product={product}
					pricing={pricing}
					onSetPromoCode={onSetPromoCode}
					onPromoCodeApply={onPromoCodeApply}
					onPromoCodeInputChange={onPromoCodeInputChange}
				/>
				<Separator noMargin />
			</div>
		);
	};

	render() {
		const {
			product,
			breakup,
			booking,
			pricing,
			lang,
			checkoutMetadata,
			experienceTimezone,
		} = this.props;
		const priceBreakup = getPriceBreakup(breakup);
		const { id, name, averageRating, reviewCount, media } = product;
		const { priceSavedAmount, priceSavedAsString } =
			this.getBreakupInfo() ?? {};
		const extraChargesList = getExtraChargesList(breakup);
		const { productImages = [] } = media;
		const [productImage] = productImages;
		const { inventoryMapByDateTime } = pricing ?? {};
		const { selectedDate, selectedTime, selectedTourId } = booking;
		const getToursInformation = inventoryMapByDateTime?.[selectedDate]?.[
			selectedTime
		]
			? inventoryMapByDateTime?.[selectedDate]?.[selectedTime]
			: undefined;
		const tourInformation = getToursInformation
			? getToursInformation.find(item => item?.tourId === selectedTourId)
			: null;
		const { availability, paxAvailability } = tourInformation;
		const remaining = paxAvailability?.reduce(
			(accSum, paxGroup) => paxGroup?.remaining + accSum,
			0,
		);
		const ticketDescription = this.getTicketDescription();
		const cancellationPolicy = getCancellationPolicyByTourId({
			checkoutMetadata,
			tourId: selectedTourId,
		});
		const { cancellable } = cancellationPolicy;
		const cancellationPolicyString = getCancellationPolicy({
			selectedDate,
			selectedTime,
			cancellationPolicy,
		});
		const ticketValidity = getTicketValidityByTourId({
			checkoutMetadata,
			tourId: selectedTourId,
		});
		const { ticketValidityType: validityType } = ticketValidity;
		const validUntilDate = getFormattedValidUntilDate({
			ticketValidity,
			creationDateTime: getCurrentDateInTimezone(experienceTimezone),
		});

		const hasCVRBooster =
			reviewCount > 20 ||
			true ||
			!(extraChargesList?.length > 0) ||
			(availability === AVAILABILITY_TYPE.LIMITED &&
				remaining < 10 &&
				remaining > 0);

		const dateEditRoute = getBookingFlowRoute({
			lang,
			stage: BOOKING_FLOW_STAGE.SEATMAP_SELECT,
		});
		const dateEditURL = getBookingFlowUrl({
			id,
			lang,
			stage: BOOKING_FLOW_STAGE.SEATMAP_SELECT,
		});

		const lastStageRoute = getBookingFlowRoute({
			lang,
			stage: BOOKING_FLOW_STAGE.SEATMAP_VARIANT,
			date: selectedDate,
			time: selectedTime,
		});
		const lastStageUrl = getBookingFlowUrl({
			id,
			lang,
			stage: BOOKING_FLOW_STAGE.SEATMAP_VARIANT,
			date: selectedDate,
			time: selectedTime,
		});

		return (
			<BookingSummaryWrapper>
				<ProductSummary>
					<div className='title-container'>
						<p className='name'>{name}</p>
						<Conditional if={priceSavedAmount > 0}>
							<SavedBooster>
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
				<DateTicketTypeContainer>
					<IconTextWrapper threeColumn>
						<CalendarIconMin />
						<LSpan className='block'>{this.getDateTime()}</LSpan>
						<Link href={dateEditRoute} as={dateEditURL} passHref>
							<EditLink className='block'>
								{strings.CMN_EDIT}
							</EditLink>
						</Link>
					</IconTextWrapper>

					<Conditional if={ticketDescription}>
						<IconTextWrapper threeColumn>
							<TicketSvg />
							<LSpan className='block'>{ticketDescription}</LSpan>
							<Link
								href={lastStageRoute}
								as={lastStageUrl}
								passHref
							>
								<EditLink className='block'>
									{strings.CMN_EDIT}
								</EditLink>
							</Link>
						</IconTextWrapper>
					</Conditional>
				</DateTicketTypeContainer>
				<BoosterContainer hasCVRBooster={hasCVRBooster}>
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
						if={
							validityType === VALIDITY_TYPES.UNTIL_DATE ||
							validityType ===
								VALIDITY_TYPES.UNTIL_DAYS_FROM_PURCHASE
						}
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
					<Conditional if={!extraChargesList?.length > 0}>
						<Booster className='cvr-boosters no-additional-fee'>
							<SavedMoneySvg />
							<LSpan className='block'>
								{strings.CVRB.NO_ADDITIONAL_FEE}
							</LSpan>
						</Booster>
					</Conditional>

					<Conditional if={availability}>
						<AvailabilityText
							availability={availability}
							remaining={remaining}
							isSeatmapFlow={false}
						/>
					</Conditional>
				</BoosterContainer>
				<BookingSummaryContainer>
					{priceBreakup ? this.renderPriceSummary() : null}
				</BookingSummaryContainer>
			</BookingSummaryWrapper>
		);
	}
}

const mapStateToProps = (state, ownProps) => {
	const { id } = ownProps.router.query;
	return {
		product: getProduct(state, id),
		pricing: getPricing(state, id),
		booking: getBooking(state, id),
		breakup: getBreakup(state, id),
		user: getUser(state),
		host: getHost(state),
		showCashbackInfo: getDomainConfig(state)?.['showCashbackInfo'],
		checkoutMetadata: getCheckoutMetadataById({ state, id }),
		experienceTimezone: getCurrentCityTimeZone(state),
	};
};

export const mapDispatchToProps = (dispatch, ownProps) => ({
	onFetchSeatmapBreakup({ id, booking, pricing }) {
		dispatch(fetchSeatmapBreakup({ id, booking, pricing }));
	},
	onSetPromoCode(promoCode) {
		dispatch(setPromoCode({ id: ownProps.router.query.id, promoCode }));
	},
	onFetchCheckoutMetadata({ id, requestArray }) {
		fetchCheckoutMetadata({ id, requestArray });
	},
});

const BookingSummarySeatmapCard = withCookies(
	withRouter(
		connect(
			mapStateToProps,
			mapDispatchToProps,
		)(BookingSummarySeatmapCardElements),
	),
);

export default BookingSummarySeatmapCard;
