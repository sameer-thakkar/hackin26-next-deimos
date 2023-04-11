import React from 'react';
import { connect } from 'react-redux';
import Link from 'next/link';
import { withRouter } from 'next/router';
import styled from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { getFontDetailsByLabel, Image } from '@headout/aer';

import withCookies from 'HOC/withCookies';

import {
	partTwoTime,
	RenderShowPartDetailsMobile,
} from 'Components/common/customHarryPotter';
import PromoCode from 'Components/common/promoCode';

import {
	CalendarIconMin,
	GreenCheck,
	RatingStarMin,
	SavedMoneySvg,
} from 'Assets/svg/checkout';
import { TicketSvg } from 'Assets/svg/checkout/TicketSvg';
import { TicketClockSvg } from 'Assets/svg/confirmationPageCta';

import {
	getBookingFlowRoute,
	getBookingFlowUrl,
	getCheckoutMetadataRequestObject,
} from 'Utils/bookingFlowUtils';
import {
	getConstructedDateTimeData,
	shouldShowValidity,
} from 'Utils/bookingUtils';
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
import {
	getCancellationPolicyByTourId,
	getTicketValidityByTourId,
} from 'Utils/checkoutMetadata';
import {
	getCurrentDateInTimezone,
	getHumanReadableTime,
} from 'Utils/dateUtils';
import { formatPrice } from 'Utils/gen';
import { getImgixUrl } from 'Utils/imageUtils';
import {
	getCancellationPolicyString,
	getFormattedValidUntilDate,
} from 'Utils/productUtils';
import { getAppliedPromoCode } from 'Utils/promoUtils';
import {
	getPricesWithSelections,
	getTicketDescription,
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
	getUser,
} from 'Utils/stateUtils';
import { isNormalUser } from 'Utils/userUtils';

import { fetchSeatmapBreakup } from 'Thunks/breakup';
import { fetchCheckoutMetadata } from 'Thunks/checkoutMetadata';
import { setPromoCode } from 'Actions/booking';

import {
	AVAILABILITY_TYPE,
	BOOKING_FLOW_STAGE,
	HARRY_POTTER_CURSED_CHILD_TGID,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

import Conditional from '../common/conditional';
import LP from '../common/localizedTags/localizedParagraph';
import LSpan from '../common/localizedTags/localizedSpan';
import LoginWrapper from '../common/loginWrapper';
import BreakupItemTooltip from '../common/priceBreakupItemWithTooltip';

import AvailabilityText from './availabilityText';

const BookingSummaryWrapper = styled.div``;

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

const BoosterContainer = styled.div<{ hasCVRBooster?: boolean }>`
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

const Separator = styled.div<{ dashed?: boolean; noMargin?: boolean }>`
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

const BreakupLabel = styled.div<{ hasIcon?: boolean }>`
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

type BookingSummarySeatmapCardElementsProps = {
	product?: any;
	booking?: any;
	pricing?: any;
	breakup?: any;
	onFetchSeatmapBreakup?: (...args: any[]) => any;
	user?: any;
	onSetPromoCode?: (...args: any[]) => any;
	onPromoCodeApply?: (...args: any[]) => any;
	onPromoCodeInputChange?: (...args: any[]) => any;
	cookies?: any;
	host?: string;
	showCashbackInfo?: boolean;
};

class BookingSummarySeatmapCardElements extends React.Component<BookingSummarySeatmapCardElementsProps> {
	componentDidMount() {
		const {
			booking,
			pricing,
			onFetchSeatmapBreakup,
			// @ts-expect-error TS(2339): Property 'onFetchCheckoutMetadata' does not exist ... Remove this comment to see the full error message
			onFetchCheckoutMetadata,
		} = this.props;
		const { id } = booking;
		// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
		onFetchSeatmapBreakup({ id, booking, pricing });
		const checkoutMetadataRequestObject = getCheckoutMetadataRequestObject({
			booking,
			pricing,
		});
		onFetchCheckoutMetadata({ ...checkoutMetadataRequestObject });
	}

	componentDidUpdate(prevProps: BookingSummarySeatmapCardElementsProps) {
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
			// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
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
		// @ts-expect-error TS(2554): Expected 1 arguments, but got 2.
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
			? extraChargesList.map((item: any, index: any) => {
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
			// @ts-expect-error TS(2339): Property 'currency' does not exist on type '{ curr... Remove this comment to see the full error message
			currency,
			// @ts-expect-error TS(2339): Property 'priceAsString' does not exist on type '{... Remove this comment to see the full error message
			priceAsString,
			// @ts-expect-error TS(2339): Property 'billableCurrency' does not exist on type... Remove this comment to see the full error message
			billableCurrency,
			// @ts-expect-error TS(2339): Property 'promoCodeDiscount' does not exist on typ... Remove this comment to see the full error message
			promoCodeDiscount,
			// @ts-expect-error TS(2339): Property 'couponCashback' does not exist on type '... Remove this comment to see the full error message
			couponCashback,
			// @ts-expect-error TS(2339): Property 'cashbackAmount' does not exist on type '... Remove this comment to see the full error message
			cashbackAmount,
			// @ts-expect-error TS(2339): Property 'cashbackAsString' does not exist on type... Remove this comment to see the full error message
			cashbackAsString,
			// @ts-expect-error TS(2339): Property 'cashbackText' does not exist on type '{ ... Remove this comment to see the full error message
			cashbackText,
			// @ts-expect-error TS(2339): Property 'discountAsString' does not exist on type... Remove this comment to see the full error message
			discountAsString,
			// @ts-expect-error TS(2339): Property 'walletCreditsUsed' does not exist on typ... Remove this comment to see the full error message
			walletCreditsUsed,
			// @ts-expect-error TS(2339): Property 'walletCreditsAsString' does not exist on... Remove this comment to see the full error message
			walletCreditsAsString,
			// @ts-expect-error TS(2339): Property 'pricesWithSelections' does not exist on ... Remove this comment to see the full error message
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
				{/* @ts-expect-error TS(7031): Binding element 'type' implicitly has an 'any' typ... Remove this comment to see the full error message */}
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
					// @ts-expect-error TS(2769): No overload matches this call.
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
			// @ts-expect-error TS(2339): Property 'lang' does not exist on type 'Readonly<B... Remove this comment to see the full error message
			lang,
			// @ts-expect-error TS(2339): Property 'checkoutMetadata' does not exist on type... Remove this comment to see the full error message
			checkoutMetadata,
			// @ts-expect-error TS(2339): Property 'experienceTimezone' does not exist on ty... Remove this comment to see the full error message
			experienceTimezone,
		} = this.props;
		const priceBreakup = getPriceBreakup(breakup);
		const { id, name, averageRating, reviewCount, media } = product;
		const { priceSavedAmount, priceSavedAsString } =
			this.getBreakupInfo() ?? {};
		const extraChargesList = getExtraChargesList(breakup);
		const { productImages = [] } = media;
		const [productImage] = productImages;
		const { inventoryMapByDateTime } = pricing;
		const { selectedDate, selectedTime, selectedTourId } = booking;
		const getToursInformation = inventoryMapByDateTime?.[selectedDate]?.[
			selectedTime
		]
			? inventoryMapByDateTime?.[selectedDate]?.[selectedTime]
			: undefined;
		const tourInformation = getToursInformation
			? getToursInformation.find(
					(item: any) => item?.tourId === selectedTourId,
			  )
			: null;
		const { availability, paxAvailability } = tourInformation;
		const remaining = paxAvailability?.reduce(
			(accSum: any, paxGroup: any) => paxGroup?.remaining + accSum,
			0,
		);
		const ticketDescription = this.getTicketDescription();
		const cancellationPolicy = getCancellationPolicyByTourId({
			checkoutMetadata,
			tourId: selectedTourId,
		});
		const ticketValidity = getTicketValidityByTourId({
			checkoutMetadata,
			tourId: selectedTourId,
		});
		const { cancellable } = cancellationPolicy;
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
		const shouldShowValidityBooster = shouldShowValidity(validityType);
		const hasCVRBooster =
			reviewCount > 20 ||
			cancellable ||
			shouldShowValidityBooster ||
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

						{/* @ts-expect-error TS(2532): Object is possibly 'undefined'. */}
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

					<Conditional
						if={String(id) === HARRY_POTTER_CURSED_CHILD_TGID}
					>
						{
							<RenderShowPartDetailsMobile
								selectedTime={selectedTime}
							/>
						}
					</Conditional>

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

					<Conditional if={shouldShowValidityBooster}>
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
					<Conditional
						if={
							!extraChargesList?.length ||
							extraChargesList?.length <= 0
						}
					>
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

const mapStateToProps = (state: any, ownProps: any) => {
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

export const mapDispatchToProps = (dispatch: any, ownProps: any) => ({
	// @ts-expect-error TS(7031): Binding element 'id' implicitly has an 'any' type.
	onFetchSeatmapBreakup({ id, booking, pricing }) {
		dispatch(fetchSeatmapBreakup({ id, booking, pricing }));
	},
	onSetPromoCode(promoCode: any) {
		dispatch(setPromoCode({ id: ownProps.router.query.id, promoCode }));
	},
	// @ts-expect-error TS(7031): Binding element 'id' implicitly has an 'any' type.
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
