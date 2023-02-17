import React from 'react';
import PropTypes from 'prop-types';
import styled from 'styled-components';
import moment from 'moment';
import Link from 'next/link';
import Router, { withRouter } from 'next/router';
import withCookies from 'HOC/withCookies';
import { connect } from 'react-redux';
import { getFontDetailsByLabel, Image, TextBlock as Text } from '@headout/aer';
import CheckoutBookButton from 'Components/desktop/checkoutBookButton';
import BreakupItemTooltip from 'Components/common/priceBreakupItemWithTooltip';
import CheckoutFootnote from 'Containers/common/checkoutFootnote';
import LP from 'Components/common/localizedTags/localizedParagraph';
import {
	getPeopleDisplayDescription,
	getPriceProfile,
	getPricesWithSelections as getPricesWithSelectionsfromBookingUtils,
	getScheduleInfo,
	getSelectSlotDateTime,
	getSelectSlotDateTimeString,
	getTicketDescription as getTicketDescriptionfromBookingUtils,
	getTourSelectionState,
	isBroadwayShow,
} from 'Utils/bookingUtils';
import Sticky from 'Components/common/sticky';
import {
	getBillableCurrency,
	getBillablePrice,
	getBookingPriceBreakupByPaxType,
	getBreakupObject,
	getCashbackAmount,
	getConversionString,
	getCurrency,
	getDiscount,
	getExtraChargesList,
	getInventoryDiscount,
	getOriginalPrice,
	getPriceBreakup,
	getPricePayable,
	getPriceSaved,
	getWalletCreditsUsedForBooking,
} from 'Utils/breakupUtils';
import {
	getAddressAsString,
	getFormattedValidUntilDate,
} from 'Utils/productUtils';
import { BookNowTravelLaterBanner } from 'Components/common/productPageRevamped/bookNowTravelLaterBanner';
import LoginWrapper from 'Components/common/loginWrapper';
import BookingFeeSection from 'Containers/common/bookingFeeSection';
import Conditional from 'Components/common/conditional';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import {
	getBookingFlowRoute,
	getBookingFlowRoutes,
	getBookingFlowUrl,
	isComboVariant,
	isTourGroupOpenDated,
} from 'Utils/bookingFlowUtils';
import { strings } from 'Constants/strings';
import {
	BOOKING_FLOW_STAGE,
	BOOKING_FLOW_TYPE,
	FLEXIBLE_START_TIME,
	MEMBERSHIP,
	PROFILE_TYPE,
	QUERY_PARAM,
	VALIDITY_TYPES,
} from 'Constants/constants';
import TYPE_LABELS from 'Static/typography/labels';
import {
	getPricesWithSelections as getPricesWithSelectionsfromSeatmapUtils,
	getTicketDescription as getTicketDescriptionfromSeatmapUtils,
} from 'Utils/seatmapUtils';
import { formatPrice, truncateWithEllipsis } from 'Utils/gen';
import { getImgixUrl } from 'Utils/imageUtils';
import { isNonHeadoutWhitelabel } from 'Utils/hostUtils';
import {
	showBoosterOnBookingSummary,
	showCashbackOnBookingSummary,
	showDateTimeOnBookingSummary,
	showPaxInfoOnBookingSummary,
	showTourInfoOnBookingSummary,
} from 'Utils/checkoutScreenUtils';
import { isNormalUser } from 'Utils/userUtils';
import {
	CalendarSvg,
	HelpBlackSvg,
	StarSvg,
	TicketSvg,
	TickSvg,
} from 'Assets/svg/desktop/checkoutPage';
import { TicketClockSvg } from 'Assets/svg/confirmationPageCta';
import { ClockIcon } from 'Assets/svg/bookingPage';
import colors from 'Static/typography/colors';
import { getAvailableInventory, getTour } from 'Utils/pricingUtils';
import {
	formatTime,
	formatUsingMoment,
	getCurrentDateInTimezone,
	getDayName,
	localDateTimetoMomentDate,
} from 'Utils/dateUtils';
import { getQueryObjectFromUrl } from 'Utils/urlUtils';
import { trackEvent } from 'Utils/analytics';
import { SavedMoneySvg } from 'Assets/svg/checkout';
import {
	getBooking,
	getBreakup,
	getBreakupFetchingStatus,
	getCheckoutMetadataById,
	getCurrentCityTimeZone,
	getDomainConfig,
	getHost,
	getPricing,
	getProduct,
	getSelectedDate,
	getSelectedTime,
	getUser,
} from 'Utils/stateUtils';
import { fetchBreakup, fetchSeatmapBreakup } from 'Thunks/breakup';
import { setBookingTourId, setBookingVariantId } from 'Actions/booking';
import { getPrefixedTourName } from 'Utils/tourUtils';
import { capitalizeOnlyFirstLetter } from 'Utils/stringUtils';
import { validateAllSelections } from 'Utils/validationUtils';
import {
	getCancellationPolicyByTourId,
	getTicketValidityByTourId,
} from 'Utils/checkoutMetadata';
import { isCouponTypeBOGO } from 'Utils/promoUtils';

const ComboBreakupSectionWrapper = styled.div`
	margin-left: -20px;
	margin-right: -20px;
`;

const TourBreakupSection = styled.div`
	display: flex;
	flex-direction: column;
	margin-top: 2rem;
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
	padding-bottom: 0.6rem;
	border-bottom: 1px dashed ${colors.GREY.E2};
`;

const TourNumber = styled.div`
	grid-area: tour-number;
	border-radius: 50%;
	background-color: ${colors.GREY['44']};
	margin-right: 1.2rem;
	display: flex;
	align-items: center;
	justify-content: center;
	height: 2.4rem;
	width: 2.4rem;

	.tour-number-text {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL_HEAVY)}
		color: ${colors.WHITE};
	}
`;

const TourName = styled.div`
	grid-area: tour-name;

	.tour-name-text {
		color: ${colors.GREY['44']};
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
	}
`;

const EditButton = styled.div`
	grid-area: edit;
	cursor: pointer;

	.edit-text {
		text-align: right;
		color: ${colors.BEACH};
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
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
	margin-top: 2rem;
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

const SavedBooster = styled.div`
	display: grid;
	grid-column-gap: 0.4rem;
	margin-top: 0.4rem;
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
`;

const BoosterText = styled.span`
	&& {
		${getFontDetailsByLabel(TYPE_LABELS.MISC_TAG_REGULAR)};
		color: ${colors.GREEN_3};
	}
`;

const EditLink = styled.a`
	align-self: center;
	text-align: right;
	margin-left: 0.8rem;
	&& {
		color: ${colors.BEACH};
	}
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL_HEAVY)};
`;

const PricingBlockWrapper = styled.div`
	margin-top: 2rem;
	padding-top: ${props => (props.isCombo ? '0.8rem' : '0')};
`;

const Separator = styled.div`
	border-top: 1px
		${({ dashed }) =>
			(dashed ? 'dashed' : 'solid') + ' ' + colors.GREY['E2']};
`;

const CVRBoosterContainer = styled.div`
	display: grid;
	grid-row-gap: 1.2rem;
	margin: 2rem 0;
`;

const StyledContainer = styled.div`
	display: flex;

	&.justify-content-between {
		justify-content: space-between;
	}

	&.align-items-center {
		align-items: center;
	}

	&.full-width {
		width: 100%;
	}

	${({ marginTop }) => marginTop && `margin-top: ${marginTop}rem;`}
`;

const StyledContainerItem = styled.div`
	display: flex;

	&.flex-column {
		flex-direction: column;
	}

	&.align-items-center {
		align-items: center;
	}

	${({ itemWidth }) => itemWidth && `width: ${itemWidth * 100}%;`}

	${({ marginLeft }) => marginLeft && `margin-left: ${marginLeft}rem;`}
`;

const SlotDescription = styled.div`
	margin-left: 8px;
	color: ${colors.GREY['44']};
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)};
`;

const PromocodeSubtext = styled.div`
	color: ${colors.BEACH};
	margin-top: 1.6rem;
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM_HEAVY)};
`;

const IconTextWrapper = styled.div`
	display: grid;
	gap: 0.8rem;
	margin-top: 2rem;
`;

const IconTextItem = styled.div`
	display: grid;
	gap: 0.8rem;
	grid-template-columns: auto 1fr;
	align-items: center;
	${({ $color }) => $color && `color: ${$color};`}

	${({ $justifyItems }) =>
		$justifyItems && `justify-items: ${$justifyItems};`}

	svg {
		height: 1.6rem;
		width: 1.6rem;
	}
`;

const IconLabel = styled.div`
	${({ $typeLabel }) =>
		getFontDetailsByLabel($typeLabel ?? TYPE_LABELS.PARAGRAPH_MEDIUM)};
`;

const StickyElementContainer = styled.div`
	padding: 20px;
	border-width: 1px;

	.mt-2\\.5 {
		margin-top: 20px !important;
	}

	.h-3 {
		height: 24px !important;
	}

	.w-3 {
		height: 24px !important;
	}
`;

class BookingCardCheckout extends React.Component {
	static propTypes = {
		product: PropTypes.object,
		pricing: PropTypes.object,
		booking: PropTypes.object,
		user: PropTypes.object,
		onEditClick: PropTypes.func,
		bookingStatus: PropTypes.string,
		onBookNowClick: PropTypes.func,
		breakup: PropTypes.object,
		fetchingStatus: PropTypes.bool,
		onFetchBreakup: PropTypes.func,
		bookButtonLockStatus: PropTypes.bool,
		getProcessedData: PropTypes.func,
		cookies: PropTypes.object.isRequired,
		host: PropTypes.string.isRequired,
		checkboxState: PropTypes.bool.isRequired,
		onCheckboxToggle: PropTypes.func.isRequired,
		isSingleTourDiscountedFuture: PropTypes.bool,
		bookButtonText: PropTypes.string,
		changeTourId: PropTypes.func.isRequired,
		changeVariantId: PropTypes.func.isRequired,
		minNumberofPax: PropTypes.number,
		seatNumbers: PropTypes.string,
	};

	showErrorFlag = false;

	componentDidMount() {
		const {
			booking,
			pricing,
			fetchingStatus,
			onFetchBreakup,
			onFetchSeatmapBreakup,
			flowType,
			onBookingSummaryCardMount,
		} = this.props;
		const { id, selectedVariantId, selectionMap } = booking;
		this.isCombo = isComboVariant(pricing, selectedVariantId);
		const isSeatmap = flowType === BOOKING_FLOW_TYPE.SEATMAP;

		if (!fetchingStatus && this.areSelectionsValid() && selectionMap) {
			isSeatmap
				? onFetchSeatmapBreakup({ id, booking, pricing })
				: onFetchBreakup({ id, booking, pricing });
		}

		if (onBookingSummaryCardMount) {
			onBookingSummaryCardMount();
		}
	}

	areSelectionsValid() {
		const { pricing, booking } = this.props;
		return validateAllSelections({ booking, pricing });
	}

	componentDidUpdate(prevProps) {
		const {
			booking,
			pricing,
			onFetchBreakup,
			onFetchSeatmapBreakup,
			flowType,
		} = this.props;
		const { id } = booking;
		const isSeatmap = flowType === BOOKING_FLOW_TYPE.SEATMAP;

		if (
			this.hasUserChanged(prevProps) ||
			this.hasCustomerCountChanged(prevProps) ||
			this.shallApplyPromoCode(this.props) ||
			this.haveComboSelectionsChanged(prevProps)
		) {
			if (!this.areSelectionsValid()) return;

			isSeatmap
				? onFetchSeatmapBreakup({ id, booking, pricing })
				: onFetchBreakup({ id, booking, pricing });
		}
	}

	helpIcon = (
		<StyledContainer className='align-items-center'>
			<StyledContainerItem marginLeft={1}>
				<HelpBlackSvg className='cursor-pointer w-2 h-2' />
			</StyledContainerItem>
		</StyledContainer>
	);

	getTicketDescription = () =>
		getTicketDescriptionfromSeatmapUtils(
			this.props.booking,
			this.props.pricing,
		);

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

	getBookingCardInfo = () => {
		const {
			product,
			booking,
			pricing,
			lang = 'en',
			flowType,
			minNumberofPax,
		} = this.props;
		const { name, averageRating: avgRating, hasFreeCancellation } = product;
		const address = getAddressAsString(product);
		const slotDesc = getSelectSlotDateTimeString(
			booking,
			pricing,
			product,
			lang,
		);

		const ticketDesc =
			flowType === BOOKING_FLOW_TYPE.SEATMAP
				? getTicketDescriptionfromSeatmapUtils(booking, pricing)
				: getTicketDescriptionfromBookingUtils(booking, pricing);
		const scheduleInfo = getScheduleInfo(booking, pricing);
		const priceProfile = getPriceProfile(pricing, booking);
		const pricesWithSelections =
			flowType === BOOKING_FLOW_TYPE.SEATMAP
				? getPricesWithSelectionsfromSeatmapUtils(booking)
				: getPricesWithSelectionsfromBookingUtils(
						pricing,
						booking,
						priceProfile,
				  );
		const profileType = priceProfile?.priceProfileType;
		if (pricesWithSelections.length >= minNumberofPax) {
			this.showErrorFlag = true;
		}
		const { reviewCount } = product;
		const imageUrl =
			product && product?.imageUploads && product?.imageUploads?.[0]
				? product?.imageUploads?.[0]?.url
				: null;
		return {
			name,
			imageUrl,
			address,
			slotDesc,
			ticketDesc,
			scheduleInfo,
			pricesWithSelections,
			profileType,
			avgRating,
			reviewCount,
			hasFreeCancellation,
		};
	};

	renderTopSection = () => {
		const { breakup } = this.props;
		const { name, imageUrl } = this.getBookingCardInfo();
		const priceSavedAmount = getPriceSaved(breakup);
		const currency = getCurrency(breakup);
		const priceSavedAsString = formatPrice(priceSavedAmount, currency);
		const Title = ({ name }) => (
			<>
				<Text
					className='block mb-.5'
					typeSetLabel={TYPE_LABELS.HEADING_SMALL}
					color={colors.GREY['44']}
				>
					{name}
				</Text>
				<Conditional if={priceSavedAmount > 0}>
					<SavedBooster>
						<SavedMoneySvg className='saved-money' />
						<BoosterText>
							{strings.YOU_SAVED} {priceSavedAsString}
						</BoosterText>
					</SavedBooster>
				</Conditional>
			</>
		);

		// If no image, text occupies full width
		if (!imageUrl) {
			return (
				<StyledContainerItem marginLeft={1 / 2} className='flex-column'>
					<Title name={name} />
				</StyledContainerItem>
			);
		}

		return (
			<StyledContainer className='justify-content-between'>
				<StyledContainerItem itemWidth={2 / 3} className='flex-column'>
					<Title name={name} />
				</StyledContainerItem>
				<StyledContainerItem itemWidth={1 / 3} marginLeft={2}>
					<Image
						src={getImgixUrl({
							url: imageUrl,
							height: 120,
							quality: 25,
						})}
						style={{
							maxHeight: 66,
							aspectRatio: '16 / 10',
							borderRadius: '4px',
						}}
						fit='cover'
						alt={`${name} poster`}
					/>
				</StyledContainerItem>
			</StyledContainer>
		);
	};

	renderEventTimeInfo = () => {
		const { slotDesc } = this.getBookingCardInfo();
		const {
			router: {
				query: { lang },
			},
			product: { id },
			productTags,
			booking: { instantCheckout },
			flowType,
		} = this.props;
		let stage;

		switch (flowType) {
			case BOOKING_FLOW_TYPE.SEATMAP:
				stage = BOOKING_FLOW_STAGE.SEATMAP_SELECT;
				break;
			case BOOKING_FLOW_TYPE.SVG:
				stage = isBroadwayShow(id)
					? BOOKING_FLOW_STAGE.SELECT
					: BOOKING_FLOW_STAGE.SVG_SELECT;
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
			<Conditional
				if={
					showDateTimeOnBookingSummary(productTags) &&
					!instantCheckout
				}
			>
				<StyledContainer
					className='align-items-center justify-content-between'
					marginTop={2.4}
				>
					<StyledContainerItem className='align-items-center'>
						<CalendarSvg
							style={{ minWidth: '1.4rem' }}
							className='w-2 h-2 mt-.25'
						/>
						<SlotDescription className='block'>
							{capitalizeOnlyFirstLetter(slotDesc)}
						</SlotDescription>
					</StyledContainerItem>
					<StyledContainerItem>
						<Link
							prefetch={false}
							as={dateEditURL}
							href={dateEditRoute}
						>
							<EditLink
								className='edit-text block'
								onClick={() =>
									this.sendAnalyticsEvent('Datetime')
								}
							>
								{strings.CMN_EDIT}
							</EditLink>
						</Link>
					</StyledContainerItem>
				</StyledContainer>
			</Conditional>
		);
	};

	renderTourInfo = () => {
		const { ticketDesc } = this.getBookingCardInfo();

		if (!ticketDesc || ticketDesc.length < 1) return null;

		const {
			product: { id },
			router: {
				query: { lang },
			},
			selectedDate,
			selectedTime,
			productTags,
			isSingleTourDiscountedFuture,
			booking: { instantCheckout },
			flowType,
		} = this.props;
		let stage;
		switch (flowType) {
			case BOOKING_FLOW_TYPE.SEATMAP:
				stage = BOOKING_FLOW_STAGE.SEATMAP_VARIANT;
				break;
			case BOOKING_FLOW_TYPE.SVG:
				stage = isBroadwayShow(id)
					? BOOKING_FLOW_STAGE.SELECT
					: BOOKING_FLOW_STAGE.SVG_VARIANT;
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

		return (
			<Conditional if={showTourInfoOnBookingSummary(productTags)}>
				<StyledContainer
					className='align-items-center justify-content-between'
					marginTop={2}
				>
					<StyledContainerItem className='align-items-center'>
						<TicketSvg
							style={{ minWidth: '1.4rem' }}
							className='w-2 h-2'
						/>
						<Text
							className='block ml-1'
							typeSetLabel={TYPE_LABELS.UI_LABEL_MEDIUM}
							color={colors.GREY['44']}
						>
							{ticketDesc}
						</Text>
					</StyledContainerItem>
					<StyledContainerItem>
						<Conditional
							if={
								!isSingleTourDiscountedFuture &&
								!instantCheckout
							}
						>
							<Link
								prefetch={false}
								as={lastStageUrl}
								href={lastStageRoute}
							>
								<EditLink
									className='edit-text block'
									onClick={this.trackEditTour}
								>
									{strings.CMN_EDIT}
								</EditLink>
							</Link>
						</Conditional>
					</StyledContainerItem>
				</StyledContainer>
			</Conditional>
		);
	};

	trackEditTour = () => {
		this.sendAnalyticsEvent('Tour');
	};

	renderRatingInfo = () => {
		const { reviewCount, avgRating } = this.getBookingCardInfo();
		return (
			<Conditional if={reviewCount > 20}>
				<StyledContainer className='align-items-center'>
					<StyledContainerItem>
						<StarSvg className='w-2 h-2' />
					</StyledContainerItem>
					<StyledContainerItem marginLeft={1}>
						<Text
							color={colors.GREY['44']}
							typeSetLabel={TYPE_LABELS.UI_LABEL_MEDIUM}
							className='block'
						>
							{strings.formatString(
								strings.PMPCMN_RATING,
								avgRating,
								reviewCount,
							)}
						</Text>
					</StyledContainerItem>
				</StyledContainer>
			</Conditional>
		);
	};

	renderCancellationInfo = () => {
		const { booking, checkoutMetadata } = this.props;
		const { selectedTourId } = booking ?? {};
		const { cancellable } = getCancellationPolicyByTourId({
			checkoutMetadata,
			tourId: selectedTourId,
		});

		return (
			<Conditional if={cancellable}>
				<StyledContainer className='align-items-center'>
					<StyledContainerItem>
						<TickSvg className='w-2 h-2' />
					</StyledContainerItem>
					<StyledContainerItem marginLeft={1}>
						<Text
							color={colors.GREY['44']}
							typeSetLabel={TYPE_LABELS.UI_LABEL_MEDIUM}
							className='block'
						>
							{strings.PPD_FREE_CANCEL}
						</Text>
					</StyledContainerItem>
				</StyledContainer>
			</Conditional>
		);
	};

	renderPricingInfo = paramsObject => {
		const {
			label,
			price,
			topMargin = 1.5,
			index,
			textColor,
			labelTypeSetLabel = TYPE_LABELS.UI_LABEL_MEDIUM,
			valueTypeSetLabel = TYPE_LABELS.TABLE_MEDIUM,
		} = paramsObject;
		return (
			<StyledContainer
				className='align-items-center justify-content-between'
				marginTop={topMargin - 0.5}
				key={index}
			>
				<StyledContainerItem>
					<Text
						color={textColor || colors.GREY['44']}
						typeSetLabel={labelTypeSetLabel}
						className='block'
					>
						{label}
					</Text>
				</StyledContainerItem>
				<StyledContainerItem>
					<Text
						color={textColor || colors.GREY['44']}
						typeSetLabel={valueTypeSetLabel}
						className='block'
					>
						{price}
					</Text>
				</StyledContainerItem>
			</StyledContainer>
		);
	};

	renderFeesBlock = () => {
		const { breakup } = this.props;
		const currency = getCurrency(breakup);
		const extraChargesList = getExtraChargesList(breakup);
		const { pricesWithSelections } = this.getBookingCardInfo();

		if (pricesWithSelections.length === 0) {
			return null;
		}
		return extraChargesList?.map((item, _index) => {
			const { name, value } = item;
			let itemName = name;
			let tooltip = null;
			const valueAsString = formatPrice(value, currency);
			if (name === 'Fees') {
				itemName = strings.EXTRA_CHARGES.SERVICE_FEE.TEXT;
				tooltip = (
					<StyledContainerItem
						key={itemName}
						className='align-items-center'
					>
						<BreakupItemTooltip
							tooltipHTML={
								<LP className='block'>
									{
										strings.EXTRA_CHARGES.SERVICE_FEE
											.TOOLTIP_TEXT
									}
								</LP>
							}
							disableToolTipIcon={false}
							position='br'
							tooltipType='service fee'
						>
							{this.helpIcon}
						</BreakupItemTooltip>
					</StyledContainerItem>
				);
			}
			return (
				<StyledContainer
					key={itemName}
					className='align-items-center justify-content-between'
					marginTop={1.5}
				>
					<StyledContainerItem>
						<Text
							color={colors.GREY['44']}
							typeSetLabel={TYPE_LABELS.UI_LABEL_MEDIUM}
							className='block'
						>
							{itemName}
						</Text>
						{tooltip}
					</StyledContainerItem>
					<StyledContainerItem>
						<Text
							color={colors.GREY['44']}
							typeSetLabel={TYPE_LABELS.TABLE_MEDIUM}
							className='block'
						>
							{valueAsString}
						</Text>
					</StyledContainerItem>
				</StyledContainer>
			);
		});
	};

	renderNoFeesBooster = () => {
		const { breakup } = this.props;
		const extraChargesList = getExtraChargesList(breakup);
		if (extraChargesList?.length > 0) return null;

		return (
			<StyledContainer className='align-items-center'>
				<StyledContainerItem>
					<SavedMoneySvg
						height='16px'
						width='16px'
						className='saved-money'
					/>{' '}
				</StyledContainerItem>
				<StyledContainerItem marginLeft={1}>
					<Text
						color={colors.GREY['44']}
						typeSetLabel={TYPE_LABELS.UI_LABEL_MEDIUM}
						className='block'
					>
						{strings.CVRB.NO_ADDITIONAL_FEE}
					</Text>
				</StyledContainerItem>
			</StyledContainer>
		);
	};

	getValidityDetails = ({ ticketValidity }) => {
		const { experienceTimeZone } = this.props;
		const { ticketValidityType: validityType } = ticketValidity;

		return (
			<Conditional
				if={
					validityType === VALIDITY_TYPES.UNTIL_DATE ||
					validityType === VALIDITY_TYPES.UNTIL_DAYS_FROM_PURCHASE
				}
			>
				<StyledContainer className='align-items-center'>
					<StyledContainerItem>
						<TicketClockSvg />
					</StyledContainerItem>
					<StyledContainerItem marginLeft={1}>
						<Text
							color={colors.GREY['44']}
							typeSetLabel={TYPE_LABELS.UI_LABEL_MEDIUM}
							className='block'
						>
							{strings.formatString(
								strings.VALIDITY.VALID_UNTIL,
								getFormattedValidUntilDate({
									ticketValidity,
									creationDateTime:
										getCurrentDateInTimezone(
											experienceTimeZone,
										),
								}),
							)}
						</Text>
					</StyledContainerItem>
				</StyledContainer>
			</Conditional>
		);
	};

	renderSidebarBoosterInfo = () => {
		const { checkoutMetadata, booking, product } = this.props;
		const { selectedTourId } = booking;
		const ticketValidity = getTicketValidityByTourId({
			checkoutMetadata,
			tourId: selectedTourId,
		});
		const { ticketValidityType: validityType } = ticketValidity;
		const { reviewCount, hasFreeCancellation } = this.getBookingCardInfo();
		const noFeesBooster = this.renderNoFeesBooster();
		const isOpenDated = isTourGroupOpenDated(product);
		return (
			<Conditional
				if={
					(reviewCount > 20 ||
						hasFreeCancellation ||
						noFeesBooster ||
						validityType === VALIDITY_TYPES.UNTIL_DATE ||
						validityType ===
							VALIDITY_TYPES.UNTIL_DAYS_FROM_PURCHASE) &&
					showBoosterOnBookingSummary(this.props.productTags)
				}
			>
				<CVRBoosterContainer>
					{this.renderRatingInfo()}
					{this.renderCancellationInfo()}
					<Conditional if={!isOpenDated}>
						{this.getValidityDetails({ ticketValidity })}
					</Conditional>
					{noFeesBooster}
				</CVRBoosterContainer>
				<Separator className='mt-2.5' />
			</Conditional>
		);
	};

	renderCashbackBlock = () => {
		const { cashbackAsString } = this.getBreakupInfo();
		const { user } = this.props;

		const loginPromptSection = (
			<div>
				<LSpan className='block'>
					{user
						? strings.formatString(
								strings.BBC_CASHBACK_INFO,
								<b>{cashbackAsString}</b> || '',
						  )
						: strings.formatString(
								strings.BBC_LOGIN_INFO,
								<b>{cashbackAsString}</b> || '',
						  )}
				</LSpan>
				<LoginWrapper className='mt-1.5' user={user} />
			</div>
		);

		return (
			<Conditional if={cashbackAsString}>
				<StyledContainer marginTop={2} className='align-items-center'>
					<StyledContainerItem>
						<Image
							alt='cashback'
							src={getImgixUrl({
								url: 'https://cdn-s3.headout.com/assets/gif/money.gif',
							})}
							width={3}
							height={3}
						/>
					</StyledContainerItem>
					<BreakupItemTooltip
						tooltipHTML={loginPromptSection}
						disableToolTipIcon={false}
						tooltipType='cashback'
					>
						<StyledContainer>
							<StyledContainerItem marginLeft={1}>
								<Text
									typeSetLabel={TYPE_LABELS.UI_LABEL_REGULAR}
									className='block'
									color={colors.GREY['44']}
								>
									{user
										? strings.formatString(
												strings.CP_BREAKUP_SECTION_TYPES
													.CASHBACK.LOGGED_IN,
												cashbackAsString,
										  )
										: strings.formatString(
												strings.CP_BREAKUP_SECTION_TYPES
													.CASHBACK.GUEST,
												cashbackAsString,
										  )}
								</Text>
							</StyledContainerItem>
							<StyledContainerItem className='align-items-center'>
								{this.helpIcon}
							</StyledContainerItem>
						</StyledContainer>
					</BreakupItemTooltip>
				</StyledContainer>
			</Conditional>
		);
	};

	renderPricePerUserSelection = () => {
		const { breakup } = this.props;
		const currency = getCurrency(breakup);
		const { pricesWithSelections, profileType } = this.getBookingCardInfo();
		if (pricesWithSelections.length === 0) {
			return this.renderPricingInfo({
				label: ` ${strings.PMPCMN_NO_TICKETS_MESSAGE}`,
				price: ` ${formatPrice(0, currency)}`,
			});
		}

		return pricesWithSelections.map((priceObject, index) => {
			const { number, price, originalPrice } = priceObject;
			const { product, seatNumbers } = this.props;

			const priceToShow = price > originalPrice ? price : originalPrice;
			const totalPriceForSelection =
				priceToShow * (profileType === 'PER_GROUP' ? 1 : number);
			const label =
				isBroadwayShow(product) && seatNumbers
					? seatNumbers
					: `${priceObject.number} ${
							priceObject.displayName || priceObject.type
					  }`;

			return this.renderPricingInfo({
				label,
				price: `${formatPrice(totalPriceForSelection, currency)}`,
				index,
			});
		});
	};
	renderPricingBlock = () => {
		const {
			host,
			breakup,
			showCashbackInfo,
			cookies,
			productTags,
			isOnSelectPage,
			isPaxOnSelectPage,
			booking,
		} = this.props;
		const {
			currency,
			promoCodeDiscount,
			discountAsString,
			inventoryDiscount,
			priceAsString,
			billableCurrency,
			inventoryDiscountAsString,
			cashbackAmount,
			walletCreditsUsed,
			walletCreditsAsString,
			billablePriceAsString,
		} = this.getBreakupInfo();
		const { pricesWithSelections } = this.getBookingCardInfo();
		const extraChargesList = getExtraChargesList(breakup);
		const showTwoSeparators =
			extraChargesList?.length > 0 ||
			breakup?.usingCoupon ||
			walletCreditsUsed > 0 ||
			inventoryDiscount >= 0;
		const discountLabel = isNonHeadoutWhitelabel({ host })
			? strings.CP_BREAKUP_SECTION_TYPES.DISCOUNT
			: strings.CMN_HEADOUT_DISCOUNT;
		const promoCodeLabel = isCouponTypeBOGO(booking)
			? strings.WANDERFEST.B1G1
			: strings.CMN_PROMO_CODE;
		const hasFeeDiscountSection =
			inventoryDiscount > 0 || walletCreditsUsed > 0 || promoCodeDiscount;

		return (
			<PricingBlockWrapper>
				<Conditional
					if={
						showPaxInfoOnBookingSummary(productTags) &&
						!this.isCombo
					}
				>
					{this.renderPricePerUserSelection()}
				</Conditional>

				<Conditional if={hasFeeDiscountSection}>
					<Separator dashed className='mt-2.5 mb-2.5' />
				</Conditional>

				<Conditional if={inventoryDiscount > 0}>
					{this.renderPricingInfo({
						label: discountLabel,
						price: `- ${inventoryDiscountAsString}`,
						textColor: colors.GREEN_3,
						textMargin: 1.5,
					})}
				</Conditional>

				<Conditional if={walletCreditsUsed > 0}>
					{this.renderPricingInfo({
						label: strings.PMPCMN_WALLET_USED,
						price: `- ${walletCreditsAsString}`,
						textColor: colors.GREEN_3,
						textMargin: 1.5,
					})}
				</Conditional>

				<Conditional if={promoCodeDiscount}>
					{this.renderPricingInfo({
						label: promoCodeLabel,
						price: `- ${discountAsString}`,
						textColor: colors.GREEN_3,
						textMargin: 1.5,
					})}
				</Conditional>

				{this.isCombo ? <BookingFeeSection /> : this.renderFeesBlock()}

				<Conditional if={showTwoSeparators && !this.isCombo}>
					<Separator className='mt-2.5' />
				</Conditional>

				{this.renderPricingInfo({
					label: strings.CP_TOTAL_PAYABLE,
					price: priceAsString,
					labelTypeSetLabel: TYPE_LABELS.HEADING_SMALL,
					valueTypeSetLabel: TYPE_LABELS.HEADING_SMALL,
					...(showTwoSeparators && { topMargin: 2.5 }),
				})}
				<Conditional if={billableCurrency?.code !== currency?.code}>
					<StyledContainer
						marginTop={2}
						className='align-items-center'
					>
						<StyledContainerItem>
							<Text
								color={colors.GREY['44']}
								typeSetLabel={TYPE_LABELS.UI_LABEL_MEDIUM}
								className='block'
							>
								{billableCurrency
									? strings.formatString(
											strings.CP_YOU_PAY,
											billablePriceAsString,
									  )
									: null}
							</Text>
						</StyledContainerItem>

						<StyledContainerItem>
							<BreakupItemTooltip
								tooltipHTML={
									<LP className='block'>
										{billableCurrency
											? strings.formatString(
													strings.CP_BILLABLE
														.DESCRIPTION,
													<b>{currency?.code}</b>,
													<b>
														{billableCurrency?.code}
													</b>,
											  )
											: null}
									</LP>
								}
								disableToolTipIcon={false}
								tooltipType='billable currency'
							>
								{this.helpIcon}
							</BreakupItemTooltip>
						</StyledContainerItem>
					</StyledContainer>
				</Conditional>

				<Conditional
					if={
						pricesWithSelections.length === 0 &&
						this.showErrorFlag &&
						!this.isCombo
					}
				>
					<Text size='2' color='rhapsody' tailwind='mt-3'>
						<LSpan>{strings.CP_VALIDATION_TEXT.SINGULAR}</LSpan>
					</Text>
				</Conditional>

				<Conditional
					if={
						showCashbackOnBookingSummary(productTags) &&
						isNormalUser(cookies) &&
						showCashbackInfo &&
						cashbackAmount > 0 &&
						pricesWithSelections.length !== 0 &&
						(!isOnSelectPage || isPaxOnSelectPage)
					}
				>
					{this.renderCashbackBlock()}
				</Conditional>
			</PricingBlockWrapper>
		);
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
				editSectionText = `${day}, ${formattedDate}, ${formatTime(
					selectedTourTime,
				)}`;
			}
		}
		return editSectionText;
	};

	getPaxBreakupSection = (tourId, selectionState) => {
		const {
			booking,
			pricing,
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
			return Object.entries(tourSelectionMap ?? {}).map(
				([paxType, paxNum]) => {
					const person = persons.find(
						person => person?.type === paxType,
					);
					if (person) {
						const { displayName } = person;
						const name =
							(Number(paxNum) > 1
								? strings.CP_PERSON_TYPES[paxType]?.plural
								: strings.CP_PERSON_TYPES[paxType]?.singular) ||
							displayName;
						const price =
							priceBreakupByPaxType?.[paxType]?.retailPrice;
						if (!price) return null;
						const paxSelectionText = `${paxNum} ${name}`;
						const priceText = formatPrice(price, currency);
						return (
							<Conditional key={paxType} if={Number(paxNum) > 0}>
								<PaxDetails>
									<PaxSelection>
										{paxSelectionText}
									</PaxSelection>
									<PaxPrice>{priceText}</PaxPrice>
								</PaxDetails>
							</Conditional>
						);
					}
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
							tourGroupSize,
						)}
					</PaxSelection>
					<PaxPrice>{formatPrice(groupPrice, currency)}</PaxPrice>
				</PaxDetails>
			</Conditional>
		);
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
		this.sendAnalyticsEvent('Combo Product');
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
						<TourNumber>
							<span className='tour-number-text'>
								{index + 1}
							</span>
						</TourNumber>
						<TourName>
							<LSpan className='tour-name-text'>
								{truncateWithEllipsis({
									text: getPrefixedTourName(tour),
									limit: 34,
								})}
							</LSpan>
						</TourName>
						<Conditional if={!isOnSelectPage}>
							<EditButton
								onClick={() => this.editSelection(tourId)}
							>
								<div className='edit-text'>
									{strings.CMN_EDIT}
								</div>
							</EditButton>
						</Conditional>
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

	getComboBreakupSection = () => {
		const { pricing } = this.props;
		const { tourIds } = pricing;
		const comboBreakupSection = tourIds.map((tourId, index) =>
			this.getTourBreakupSection(tourId, index),
		);
		return (
			<ComboBreakupSectionWrapper>
				{comboBreakupSection}
			</ComboBreakupSectionWrapper>
		);
	};

	renderSelectPageSelections = () => {
		const { booking, pricing, product, lang = 'en' } = this.props;
		const { selectedTourId, selectedTime } = booking;
		const { ticketDesc } = this.getBookingCardInfo();
		const { time: displayTime, date: displayDate } = getSelectSlotDateTime(
			booking,
			pricing,
			product,
			lang,
		);

		return (
			<IconTextWrapper>
				<IconTextItem>
					<CalendarSvg />
					<IconLabel>{displayDate ? displayDate : '-'}</IconLabel>
				</IconTextItem>
				<Conditional
					if={!selectedTourId || (selectedTourId && ticketDesc)}
				>
					<IconTextItem>
						<TicketSvg />
						<IconLabel>
							{selectedTourId ? ticketDesc : '-'}
						</IconLabel>
					</IconTextItem>
				</Conditional>
				<Conditional
					if={!selectedTime || (selectedTime && displayTime)}
				>
					<IconTextItem>
						<ClockIcon />
						<IconLabel>
							{selectedTime && displayTime ? displayTime : '-'}
						</IconLabel>
					</IconTextItem>
				</Conditional>
			</IconTextWrapper>
		);
	};

	renderMiddleSection = () => {
		const {
			isOnSelectPage,
			isPaxOnSelectPage,
			product,
			booking,
			checkoutMetadata,
			experienceTimeZone,
		} = this.props;
		const { selectedTourId } = booking;
		const { id } = product;

		const isOpenDated = isTourGroupOpenDated(product);
		if (this.isCombo) {
			return this.getComboBreakupSection();
		}
		const ticketValidity = getTicketValidityByTourId({
			checkoutMetadata,
			tourId: selectedTourId,
		});
		const isMembershipProduct = id === MEMBERSHIP.PRODUCT_TGID;

		return (
			<>
				<Conditional if={!(isOnSelectPage && isPaxOnSelectPage)}>
					<Conditional if={isOpenDated && !isMembershipProduct}>
						<BookNowTravelLaterBanner
							validity={getFormattedValidUntilDate({
								ticketValidity,
								creationDateTime:
									getCurrentDateInTimezone(
										experienceTimeZone,
									),
							})}
						/>
					</Conditional>

					<Conditional if={!isOpenDated}>
						{this.renderEventTimeInfo()}
					</Conditional>
					{this.renderTourInfo()}
				</Conditional>
				<Conditional if={isOnSelectPage && isPaxOnSelectPage}>
					{this.renderSelectPageSelections()}
				</Conditional>
				<Separator className='mt-2.5' />
				{this.renderSidebarBoosterInfo()}
			</>
		);
	};

	renderFootnote = () => {
		const {
			host,
			checkboxState,
			onCheckboxToggle,
			productTags,
			bookButtonText,
			isOnSelectPage,
		} = this.props;

		if (isOnSelectPage) return null;

		return (
			<CheckoutFootnote
				onCheckboxToggle={onCheckboxToggle}
				host={host}
				checkboxState={checkboxState}
				productTags={productTags}
				bookButtonText={bookButtonText}
				isBookingCard
			/>
		);
	};

	renderCheckoutBookButton = () => {
		const {
			lang,
			bookingStatus,
			onBookNowClick,
			bookButtonLockStatus,
			bookButtonText,
			isOnSelectPage,
			paymentMethod,
			flowType,
			minNumberofPax,
			hasInvalidComboSelections,
			booking,
			isPaxOnSelectPage,
			pricing,
		} = this.props;
		let deactivated;
		if (this.isCombo) {
			deactivated = hasInvalidComboSelections;
		} else {
			const priceProfile = getPriceProfile(pricing, booking);
			const { selectionMap, groupSize } = booking;
			const profileType = priceProfile?.priceProfileType;
			const selectedPaxCount = Object.values(selectionMap ?? {}).reduce(
				(people, total) => total + people,
				0,
			);

			if (profileType === PROFILE_TYPE.PER_PERSON)
				deactivated = selectedPaxCount < minNumberofPax;
			else if (profileType === PROFILE_TYPE.PER_GROUP)
				deactivated = groupSize <= 0;
		}

		return (
			<StyledContainer
				className='full-width bg-white'
				marginTop={isPaxOnSelectPage ? 2 : 5}
			>
				<CheckoutBookButton
					lang={lang}
					className='product-checkout-button'
					bookingStatus={bookingStatus}
					onBookNowClick={onBookNowClick}
					bookButtonLockStatus={bookButtonLockStatus}
					bookButtonText={bookButtonText}
					showLock={!isOnSelectPage}
					paymentMethod={paymentMethod}
					flowType={flowType}
					deactivated={
						deactivated ||
						(isPaxOnSelectPage && !this.areSelectionsValid())
					}
				/>
			</StyledContainer>
		);
	};

	getLtdFaceValue = price => Math.ceil((price / 1.2) * 4) / 4;

	getBreakupInfo = () => {
		const { breakup, booking } = this.props;
		const currency = getCurrency(breakup);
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
		const priceSaved = getPriceSaved(breakup);
		const discountAsString = formatPrice(promoCodeDiscount, currency);
		const priceSavedAsString = formatPrice(priceSaved, currency);
		const inventoryDiscountAsString = formatPrice(
			inventoryDiscount,
			currency,
		);
		const { localSymbol } = billableCurrency ?? {};
		const cashbackAmount = getCashbackAmount(breakup);
		const cashbackAsString = formatPrice(cashbackAmount, currency);
		const walletCreditsUsed = getWalletCreditsUsedForBooking(breakup);
		const walletCreditsAsString = formatPrice(walletCreditsUsed, currency);
		const peopleDisplayDesc = getPeopleDisplayDescription(booking);
		const originalPrice = getOriginalPrice(breakup);
		const originalPriceAsString = formatPrice(originalPrice, currency);
		const creditAndPurchaseDiscount = formatPrice(
			cashbackAmount - pricePayable,
			currency,
		);
		return {
			currency,
			priceAsString,
			billableCurrency,
			billablePriceAsString,
			currencySymbol: localSymbol,
			conversionString,
			promoCodeDiscount,
			discountAsString,
			inventoryDiscount,
			inventoryDiscountAsString,
			cashbackAmount,
			cashbackAsString,
			walletCreditsUsed,
			walletCreditsAsString,
			selectionText: peopleDisplayDesc,
			originalPriceAsString,
			priceSaved,
			priceSavedAsString,
			creditAndPurchaseDiscount,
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
						<div className='breakup-item' key={`extra-${index}`}>
							<span className='breakup-item-left'>
								{itemName}
							</span>
							<span className='breakup-item-right'>
								{valueAsString}
							</span>
						</div>
					);
			  })
			: null;
	};

	hasUserChanged = prevProps => this.props.user !== prevProps.user;

	hasCustomerCountChanged = prevProps => {
		const { booking } = this.props;
		const { booking: prevBooking } = prevProps;
		return (
			booking?.selectionMap !== prevBooking?.selectionMap ||
			booking?.groupSize !== prevBooking?.groupSize
		);
	};

	haveComboSelectionsChanged = prevProps => {
		if (!this.isCombo) return false;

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

	shallApplyPromoCode = props =>
		props.booking?.promoObject?.shallApplyPromoCode;

	render() {
		const { isPaxOnSelectPage, isOnSelectPage } = this.props;

		return (
			<>
				<Sticky buffer={isOnSelectPage ? -24 : -32}>
					<StickyElementContainer className='w-full p-2.5 border-default border border-chalk rounded-lg'>
						{this.renderTopSection()}
						{this.renderMiddleSection()}
						{this.areSelectionsValid()
							? this.renderPricingBlock()
							: null}
						{isPaxOnSelectPage ? (
							<PromocodeSubtext>
								{strings.SELECT_SCREEN_PROMOCODE_NOTE}
							</PromocodeSubtext>
						) : (
							this.renderFootnote()
						)}
						{isPaxOnSelectPage
							? null
							: this.renderCheckoutBookButton()}
					</StickyElementContainer>
				</Sticky>
			</>
		);
	}
}

const mapStateToProps = (state, ownProps) => {
	const { id, lang } = ownProps.router.query;
	const product = getProduct(state, id);
	const pricing = getPricing(state, id);
	const booking = getBooking(state, id);
	const user = getUser(state);
	const selectedDate = getSelectedDate(state, id);
	const selectedTime = getSelectedTime(state, id);
	const breakup = getBreakup(state, id);
	const fetchingStatus = getBreakupFetchingStatus(state, id);
	const host = getHost(state);
	const checkoutMetadata = getCheckoutMetadataById({ state, id });
	const experienceTimeZone = getCurrentCityTimeZone(state);
	const { showCashbackInfo } = getDomainConfig(state);
	return {
		id,
		lang,
		product,
		pricing,
		booking,
		user,
		breakup,
		fetchingStatus,
		selectedDate,
		selectedTime,
		host,
		showCashbackInfo,
		checkoutMetadata,
		experienceTimeZone,
	};
};

const mapDispatchToProps = {
	onFetchBreakup: fetchBreakup,
	onFetchSeatmapBreakup: fetchSeatmapBreakup,
	changeTourId: setBookingTourId,
	changeVariantId: setBookingVariantId,
};

export default withCookies(
	withRouter(
		connect(mapStateToProps, mapDispatchToProps)(BookingCardCheckout),
	),
);
