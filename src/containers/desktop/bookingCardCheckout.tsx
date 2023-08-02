import React from 'react';
import { connect } from 'react-redux';
import Link from 'next/link';
import Router, { withRouter } from 'next/router';
import isEqual from 'lodash.isequal';
import styled from 'styled-components';

import { getFontDetailsByLabel, TextBlock as Text } from '@headout/aer';

import withCookies from 'HOC/withCookies';

import BookingFeeSection from 'Containers/common/bookingFeeSection';
import CheckoutFootnote from 'Containers/common/checkoutFootnote';

import { BookNowTravelLaterBanner } from 'Components/common/bookNowTravelLaterBanner';
import Conditional from 'Components/common/conditional';
import { RenderShowPartDetails } from 'Components/common/customHarryPotter';
import { LivePriceStripContainer } from 'Components/common/iconTextStrip';
import Image from 'Components/common/image';
import LivePriceDisclaimer from 'Components/common/livePriceDisclaimer';
import LP from 'Components/common/localizedTags/localizedParagraph';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import LoginWrapper from 'Components/common/loginWrapper';
import BreakupItemTooltip from 'Components/common/priceBreakupItemWithTooltip';
import RenderOneOf from 'Components/common/renderOneOf';
import Sticky from 'Components/common/sticky';
import CheckoutBookButton from 'Components/desktop/checkoutBookButton';

import { ClockIcon } from 'Assets/svg/bookingPage';
import { SavedMoneySvg } from 'Assets/svg/checkout';
import { TicketClockSvg } from 'Assets/svg/confirmationPageCta';
import {
	CalendarSvg,
	HelpBlackSvg,
	StarSvg,
	TicketSvg,
	TickSvg,
} from 'Assets/svg/desktop/checkoutPage';

import { trackEvent } from 'Utils/analytics';
import {
	checkIfGrandPrixProduct,
	getBookingFlowRoute,
	getBookingFlowRoutes,
	getBookingFlowUrl,
	isComboVariant,
	isTourGroupOpenDated,
} from 'Utils/bookingFlowUtils';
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
import {
	getBillableCurrency,
	getBillablePrice,
	getBookingPriceBreakup,
	getBookingPriceBreakupByPaxType,
	getBreakupObject,
	getCashbackAmount,
	getConversionString,
	getCurrency,
	getDiscount,
	getExtraChargesList,
	getInventoryDiscount,
	getOriginalPrice,
	getPricePayable,
	getPriceSaved,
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
} from 'Utils/dateUtils';
import dayjs from 'Utils/dayjsUtil';
import { formatPrice, truncateWithEllipsis } from 'Utils/gen';
import { isNonHeadoutWhitelabel } from 'Utils/hostUtils';
import { getImgixUrl } from 'Utils/imageUtils';
import { checkIsLivePricingEnabled } from 'Utils/livePricingUtils';
import { getAvailableInventory, getTour } from 'Utils/pricingUtils';
import {
	getAddressAsString,
	getFormattedValidUntilDate,
} from 'Utils/productUtils';
import { isCouponTypeBOGO } from 'Utils/promoUtils';
import {
	getPricesWithSelections as getPricesWithSelectionsfromSeatmapUtils,
	getTicketDescription as getTicketDescriptionfromSeatmapUtils,
} from 'Utils/seatmapUtils';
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
import { capitalizeOnlyFirstLetter } from 'Utils/stringUtils';
import { getPrefixedTourName } from 'Utils/tourUtils';
import { getQueryObjectFromUrl } from 'Utils/urlUtils';
import { isNormalUser } from 'Utils/userUtils';
import { validateAllSelections } from 'Utils/validationUtils';

import { fetchBreakup, fetchSeatmapBreakup } from 'Thunks/breakup';
import { setBookingTourId, setBookingVariantId } from 'Actions/booking';

import {
	BOOKING_FLOW_STAGE,
	BOOKING_FLOW_TYPE,
	FLEXIBLE_START_TIME,
	HARRY_POTTER_CURSED_CHILD_TGID,
	LIVE_PRICING,
	PAGE_TYPE,
	PROFILE_TYPE,
	QUERY_PARAM,
	VALIDITY_TYPES,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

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

const TourTitle = styled.div<{ $selectionState?: boolean }>`
	display: grid;
	grid-template-areas: 'tour-number tour-name edit';
	grid-template-columns: min-content auto min-content;
	align-items: center;
	padding-bottom: 0.6rem;
	border-bottom: ${({ $selectionState }) =>
		$selectionState ? `1px dashed ${colors.GREY.E2}` : 'none'};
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

const SlotDetails = styled.div<{ $selectionState?: boolean }>`
	display: ${({ $selectionState }) => ($selectionState ? 'block' : 'none')};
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
	padding-top: ${props => ((props as any).isCombo ? '0.8rem' : '0')};

	${LivePriceStripContainer} {
		margin: 1.2rem -2rem;
		padding: 1.2rem 2rem;
		background-color: ${colors.GREY_DS.G8};
	}
`;

const Separator = styled.div`
	border-top: 1px
		${({
			// @ts-expect-error TS(2339): Property 'dashed' does not exist on type 'Pick<Det... Remove this comment to see the full error message
			dashed,
		}) => (dashed ? 'dashed' : 'solid') + ' ' + colors.GREY['E2']};
`;

const CVRBoosterContainer = styled.div`
	display: grid;
	grid-row-gap: 1.2rem;
	margin: 2rem 0;
`;

const StyledContainer = styled.div<{ marginTop?: number }>`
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

	.money-gif {
		height: 2.4rem;
		width: 2.4rem;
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

	${({
		// @ts-expect-error TS(2339): Property 'itemWidth' does not exist on type 'Pick<... Remove this comment to see the full error message
		itemWidth,
	}) => itemWidth && `width: ${itemWidth * 100}%;`}

	${({
		// @ts-expect-error TS(2339): Property 'marginLeft' does not exist on type 'Pick... Remove this comment to see the full error message
		marginLeft,
	}) => marginLeft && `margin-left: ${marginLeft}rem;`}
`;

const SlotDescription = styled.div`
	margin-left: 0.8rem;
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

	${({
		// @ts-expect-error TS(2339): Property '$color' does not exist on type 'Pick<Det... Remove this comment to see the full error message
		$color,
	}) => $color && `color: ${$color};`}
	${({
		// @ts-expect-error TS(2339): Property '$justifyItems' does not exist on type 'P... Remove this comment to see the full error message
		$justifyItems,
	}) => $justifyItems && `justify-items: ${$justifyItems};`}
	svg {
		height: 1.6rem;
		width: 1.6rem;
	}
`;

const IconLabel = styled.div`
	${({
		// @ts-expect-error TS(2339): Property '$typeLabel' does not exist on type 'Pick... Remove this comment to see the full error message
		$typeLabel,
	}) => getFontDetailsByLabel($typeLabel ?? TYPE_LABELS.PARAGRAPH_MEDIUM)};
`;

const StickyElementContainer = styled.div`
	padding: 2rem;
	border-width: 0.1rem;
	border-radius: 0.5rem;
	border-color: ${colors.GREY_DS.G6};

	.mt-2 {
		margin-top: 20px !important;
	}

	.h-3 {
		height: 24px !important;
	}

	.w-3 {
		height: 24px !important;
	}
`;

const SelectDate = styled.button<{ $isOnSelectPage: boolean }>`
	display: ${({ $isOnSelectPage }) => ($isOnSelectPage ? 'block' : 'none')};
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)};
	text-decoration: underline;
	color: ${colors.BEACH};
`;

type BookingCardCheckoutProps = {
	lang?: string;
	product?: any;
	pricing?: any;
	booking?: any;
	user?: any;
	onEditClick?: (...args: any[]) => any;
	bookingStatus?: string;
	onBookNowClick?: (...args: any[]) => any;
	breakup?: any;
	fetchingStatus?: boolean;
	onFetchBreakup?: (...args: any[]) => any;
	bookButtonLockStatus?: boolean;
	getProcessedData?: (...args: any[]) => any;
	cookies: any;
	host: string;
	checkboxState: boolean;
	onCheckboxToggle: (...args: any[]) => any;
	bookButtonText?: string;
	changeTourId: (...args: any[]) => any;
	changeVariantId: (...args: any[]) => any;
	minNumberofPax?: number;
	seatNumbers?: string[];
	flowType?: string;
	id?: string | number;
	scrollToTour?: (index: number) => void;
	unchosenTourDateIndexes?: number[];
};

class BookingCardCheckout extends React.Component<BookingCardCheckoutProps> {
	showErrorFlag = false;

	componentDidMount() {
		const {
			booking,
			pricing,
			fetchingStatus,
			breakup,
			onFetchBreakup,
			// @ts-expect-error TS(2339): Property 'onFetchSeatmapBreakup' does not exist on... Remove this comment to see the full error message
			onFetchSeatmapBreakup,
			flowType,
			// @ts-expect-error TS(2339): Property 'onBookingSummaryCardMount' does not exis... Remove this comment to see the full error message
			onBookingSummaryCardMount,
		} = this.props;
		const { id, selectedVariantId } = booking;
		(this as any).isCombo = isComboVariant(pricing, selectedVariantId);
		const isSeatmap = flowType === BOOKING_FLOW_TYPE.SEATMAP;

		if (!breakup && !fetchingStatus && this.areSelectionsValid()) {
			isSeatmap
				? onFetchSeatmapBreakup({ id, booking, pricing })
				: // @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
				  onFetchBreakup({ id, booking, pricing });
		}

		if (onBookingSummaryCardMount) {
			onBookingSummaryCardMount();
		}
	}

	areSelectionsValid() {
		const { pricing, booking } = this.props;
		return validateAllSelections({ booking, pricing });
	}

	componentDidUpdate(prevProps: BookingCardCheckoutProps) {
		const {
			booking,
			pricing,
			onFetchBreakup,
			// @ts-expect-error TS(2339): Property 'onFetchSeatmapBreakup' does not exist on... Remove this comment to see the full error message
			onFetchSeatmapBreakup,
			flowType,
		} = this.props;
		const { id } = booking;
		const isSeatmap = flowType === BOOKING_FLOW_TYPE.SEATMAP;

		if (
			this.hasUserChanged(prevProps) ||
			this.shallApplyPromoCode(this.props) ||
			this.haveComboSelectionsChanged(prevProps)
		) {
			if (!this.areSelectionsValid()) return;

			isSeatmap
				? onFetchSeatmapBreakup({ id, booking, pricing })
				: // @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
				  onFetchBreakup({ id, booking, pricing });
		}
	}

	helpIcon = (
		<StyledContainer className='align-items-center'>
			{/* @ts-expect-error TS(2769): No overload matches this call. */}
			<StyledContainerItem marginLeft={1}>
				<HelpBlackSvg className='cursor-pointer w-2 h-2' />
			</StyledContainerItem>
		</StyledContainer>
	);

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
		const slotDesc = getSelectSlotDateTimeString(booking, pricing, lang);

		const ticketDesc =
			flowType === BOOKING_FLOW_TYPE.SEATMAP
				? getTicketDescriptionfromSeatmapUtils(booking)
				: getTicketDescriptionfromBookingUtils(booking, pricing);
		const scheduleInfo = getScheduleInfo(booking, pricing);
		const priceProfile = getPriceProfile(pricing, booking);
		const pricesWithSelections =
			flowType === BOOKING_FLOW_TYPE.SEATMAP
				? getPricesWithSelectionsfromSeatmapUtils(booking)
				: getPricesWithSelectionsfromBookingUtils(
						booking,
						priceProfile,
				  );
		const profileType = priceProfile?.priceProfileType;
		// @ts-expect-error TS(2532): Object is possibly 'undefined'.
		if (pricesWithSelections.length >= minNumberofPax) {
			this.showErrorFlag = true;
		}
		const { reviewsDetails } = product;
		const { ratingsCount } = reviewsDetails ?? {};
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
			ratingsCount,
			hasFreeCancellation,
		};
	};

	renderTopSection = () => {
		const { breakup } = this.props;
		const { name, imageUrl } = this.getBookingCardInfo();
		const priceSavedAmount = getPriceSaved(breakup);
		const currency = getCurrency(breakup);
		const priceSavedAsString = formatPrice(priceSavedAmount, currency);
		const Title = ({ name }: any) => (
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
				// @ts-expect-error TS(2769): No overload matches this call.
				<StyledContainerItem marginLeft={1 / 2} className='flex-column'>
					<Title name={name} />
				</StyledContainerItem>
			);
		}

		return (
			<StyledContainer className='justify-content-between'>
				{/* @ts-expect-error TS(2769): No overload matches this call. */}
				<StyledContainerItem itemWidth={2 / 3} className='flex-column'>
					<Title name={name} />
				</StyledContainerItem>
				{/* @ts-expect-error TS(2769): No overload matches this call. */}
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
						width={106}
						height={66}
						fit='cover'
						alt={`${name} poster`}
					/>
				</StyledContainerItem>
			</StyledContainer>
		);
	};

	renderEventTimeInfo = () => {
		let { slotDesc } = this.getBookingCardInfo();
		const {
			// @ts-expect-error TS(2339): Property 'router' does not exist on type 'Readonly... Remove this comment to see the full error message
			router: {
				query: { lang },
			},
			product: { id },
			booking: { instantCheckout },
			flowType,
		} = this.props;
		let stage;

		const splitSlotDesc = slotDesc.split(',');
		const hpSlotDesc = splitSlotDesc
			.slice(0, splitSlotDesc.length - 1)
			.join(',');

		if (String(id) === HARRY_POTTER_CURSED_CHILD_TGID) {
			slotDesc = hpSlotDesc;
		}

		switch (flowType) {
			case BOOKING_FLOW_TYPE.SEATMAP:
				stage = BOOKING_FLOW_STAGE.SEATMAP_VARIANT;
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
			<Conditional if={!instantCheckout}>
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

					<Conditional if={!checkIfGrandPrixProduct(id)}>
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
					</Conditional>
				</StyledContainer>
			</Conditional>
		);
	};

	renderTourInfo = () => {
		const { ticketDesc } = this.getBookingCardInfo();

		if (!ticketDesc || ticketDesc.length < 1) return null;

		const {
			product: { id },
			// @ts-expect-error TS(2339): Property 'router' does not exist on type 'Readonly... Remove this comment to see the full error message
			router: {
				query: { lang },
			},
			// @ts-expect-error TS(2339): Property 'selectedDate' does not exist on type 'Re... Remove this comment to see the full error message
			selectedDate,
			// @ts-expect-error TS(2339): Property 'selectedTime' does not exist on type 'Re... Remove this comment to see the full error message
			selectedTime,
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
					<Conditional if={!instantCheckout}>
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
		);
	};

	trackEditTour = () => {
		this.sendAnalyticsEvent('Tour');
	};

	renderRatingInfo = () => {
		const { ratingsCount, avgRating } = this.getBookingCardInfo();
		return (
			<Conditional if={ratingsCount > 20}>
				<StyledContainer className='align-items-center'>
					<StyledContainerItem>
						<StarSvg className='w-2 h-2' />
					</StyledContainerItem>
					{/* @ts-expect-error TS(2769): No overload matches this call. */}
					<StyledContainerItem marginLeft={1}>
						<Text
							color={colors.GREY['44']}
							typeSetLabel={TYPE_LABELS.UI_LABEL_MEDIUM}
							className='block'
						>
							{strings.formatString(
								strings.PMPCMN_RATING,
								avgRating,
								ratingsCount,
							)}
						</Text>
					</StyledContainerItem>
				</StyledContainer>
			</Conditional>
		);
	};

	renderCancellationInfo = () => {
		// @ts-expect-error TS(2339): Property 'checkoutMetadata' does not exist on type... Remove this comment to see the full error message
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
					{/* @ts-expect-error TS(2769): No overload matches this call. */}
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

	renderPricingInfo = (paramsObject: any) => {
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
		return extraChargesList?.map((item: any, _index: any) => {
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
							// @ts-expect-error TS(2322): Type 'string' is not assignable to type 'null | un... Remove this comment to see the full error message
							position='br'
							tooltipType='service fee'
						>
							{/* @ts-expect-error TS(2322): Type 'Element' is not assignable to type 'null | u... Remove this comment to see the full error message */}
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
				{/* @ts-expect-error TS(2769): No overload matches this call. */}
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

	getValidityDetails = ({ ticketValidity }: any) => {
		// @ts-expect-error TS(2339): Property 'experienceTimeZone' does not exist on ty... Remove this comment to see the full error message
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
					{/* @ts-expect-error TS(2769): No overload matches this call. */}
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
		// @ts-expect-error TS(2339): Property 'checkoutMetadata' does not exist on type... Remove this comment to see the full error message
		const { checkoutMetadata, booking, product } = this.props;
		const { selectedTourId } = booking;
		const ticketValidity = getTicketValidityByTourId({
			checkoutMetadata,
			tourId: selectedTourId,
		});
		const { ticketValidityType: validityType } = ticketValidity;
		const { ratingsCount, hasFreeCancellation } = this.getBookingCardInfo();
		const noFeesBooster = this.renderNoFeesBooster();
		const isOpenDated = isTourGroupOpenDated(product);
		return (
			<Conditional
				if={
					ratingsCount > 20 ||
					hasFreeCancellation ||
					noFeesBooster ||
					validityType === VALIDITY_TYPES.UNTIL_DATE ||
					validityType === VALIDITY_TYPES.UNTIL_DAYS_FROM_PURCHASE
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
				<Separator className='mt-2' />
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
							className='money-gif'
						/>
					</StyledContainerItem>
					<BreakupItemTooltip
						tooltipHTML={loginPromptSection}
						disableToolTipIcon={false}
						tooltipType='cashback'
					>
						{/* @ts-expect-error TS(2322): Type 'Element' is not assignable to type 'null | u... Remove this comment to see the full error message */}
						<StyledContainer>
							{/* @ts-expect-error TS(2769): No overload matches this call. */}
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
		const { breakup, product, seatNumbers } = this.props;
		const currency = getCurrency(breakup);
		const { pricesWithSelections } = this.getBookingCardInfo();
		if (pricesWithSelections.length === 0) {
			return this.renderPricingInfo({
				label: ` ${strings.PMPCMN_NO_TICKETS_MESSAGE}`,
				price: ` ${formatPrice(0, currency)}`,
			});
		}

		const { booking, pricing, flowType } = this.props;
		const {
			selectedDate,
			selectedTime,
			selectedTourId,
			selectionMap,
			groupSize,
		} = booking;
		const priceBreakupByPaxType = getBookingPriceBreakupByPaxType(
			breakup,
			selectedTourId,
		);
		const inventory = getAvailableInventory(
			{
				date: selectedDate,
				time: selectedTime,
				tourId: selectedTourId,
			},
			pricing,
		);
		const priceProfile = inventory?.priceProfile;
		if (!priceProfile) return null;

		const { priceProfileType, persons } = priceProfile;
		const isSeatmap = flowType === BOOKING_FLOW_TYPE.SEATMAP;

		if (isSeatmap) {
			return pricesWithSelections.map(
				(
					{ number, price, originalPrice, displayName, type },
					index,
				) => {
					const priceToShow =
						price > originalPrice ? price : originalPrice;
					const totalPriceForSelection =
						priceToShow *
						(priceProfileType === 'PER_GROUP' ? 1 : number);
					const priceText = formatPrice(
						totalPriceForSelection,
						currency,
					);
					const paxSelectionText = `${number} ${displayName || type}`;

					return (
						<PaxDetails key={index}>
							<PaxSelection>{paxSelectionText}</PaxSelection>
							<PaxPrice>{priceText}</PaxPrice>
						</PaxDetails>
					);
				},
			);
		}

		if (priceProfileType === PROFILE_TYPE.PER_PERSON) {
			return Object.entries(selectionMap ?? {}).map(
				([paxType, paxNum]) => {
					const person = persons.find(
						(person: { type?: string }) => person?.type === paxType,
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
						if (typeof price !== 'number') return null;
						const paxSelectionText =
							isBroadwayShow(product) && seatNumbers
								? seatNumbers?.join?.(', ')
								: `${paxNum} ${name}`;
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

		const groupPrice = getBookingPriceBreakup(
			breakup,
			selectedTourId,
		)?.finalPrice;

		return (
			<Conditional if={Number(groupSize) > 0 && groupPrice}>
				<PaxDetails>
					<PaxSelection>
						{strings.formatString(
							strings.PPD_GROUP_SIZE,
							groupSize,
						)}
					</PaxSelection>
					<PaxPrice>{formatPrice(groupPrice, currency)}</PaxPrice>
				</PaxDetails>
			</Conditional>
		);
	};
	renderPricingBlock = () => {
		const {
			host,
			breakup,
			cookies,
			// @ts-expect-error TS(2339): Property 'isOnSelectPage' does not exist on type '... Remove this comment to see the full error message
			isOnSelectPage,
			// @ts-expect-error TS(2339): Property 'isPaxOnSelectPage' does not exist on typ... Remove this comment to see the full error message
			isPaxOnSelectPage,
			booking,
			product,
			unchosenTourDateIndexes,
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
		const { livePricingSupported } = product;
		const isLivePricingEnabled = checkIsLivePricingEnabled(
			PAGE_TYPE.CHECKOUT,
			livePricingSupported,
		);
		const { pricesWithSelections } = this.getBookingCardInfo();
		const extraChargesList = getExtraChargesList(breakup);
		const showTwoSeparators =
			extraChargesList?.length > 0 ||
			breakup?.usingCoupon ||
			// @ts-expect-error TS(2533): Object is possibly 'null' or 'undefined'.
			walletCreditsUsed > 0 ||
			// @ts-expect-error TS(2531): Object is possibly 'null'.
			inventoryDiscount >= 0;
		const discountLabel = isNonHeadoutWhitelabel({ host })
			? strings.CP_BREAKUP_SECTION_TYPES.DISCOUNT
			: strings.CMN_HEADOUT_DISCOUNT;
		const promoCodeLabel = isCouponTypeBOGO(booking)
			? strings.B1G1
			: strings.CMN_PROMO_CODE;
		const hasFeeDiscountSection =
			// @ts-expect-error TS(2531): Object is possibly 'null'.
			inventoryDiscount > 0 || walletCreditsUsed > 0 || promoCodeDiscount;

		const hidePriceBlock =
			(this as any).isCombo &&
			isOnSelectPage &&
			unchosenTourDateIndexes?.length !== 0;

		if (hidePriceBlock) {
			return null;
		}

		return (
			<PricingBlockWrapper>
				<Conditional if={!(this as any).isCombo}>
					{this.renderPricePerUserSelection()}
				</Conditional>

				<Conditional if={hasFeeDiscountSection}>
					{/* @ts-expect-error TS(2769): No overload matches this call. */}
					<Separator dashed className='mt-2 mb-2.5' />
				</Conditional>

				{/* @ts-expect-error TS(2531): Object is possibly 'null'. */}
				<Conditional if={inventoryDiscount > 0}>
					{this.renderPricingInfo({
						label: discountLabel,
						price: `- ${inventoryDiscountAsString}`,
						textColor: colors.GREEN_3,
						textMargin: 1.5,
					})}
				</Conditional>

				{/* @ts-expect-error TS(2533): Object is possibly 'null' or 'undefined'. */}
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

				{(this as any).isCombo ? (
					<BookingFeeSection />
				) : (
					this.renderFeesBlock()
				)}

				<Conditional if={showTwoSeparators && !(this as any).isCombo}>
					<Separator className='mt-2' />
				</Conditional>

				{this.renderPricingInfo({
					label: strings.CP_TOTAL_PAYABLE,
					price: priceAsString,
					labelTypeSetLabel: TYPE_LABELS.HEADING_SMALL,
					valueTypeSetLabel: TYPE_LABELS.HEADING_SMALL,
					...(showTwoSeparators && { topMargin: 2.5 }),
				})}
				<Conditional if={isLivePricingEnabled}>
					<LivePriceDisclaimer breakup={breakup} />
				</Conditional>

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
								{/* @ts-expect-error TS(2322): Type 'Element' is not assignable to type 'null | u... Remove this comment to see the full error message */}
								{this.helpIcon}
							</BreakupItemTooltip>
						</StyledContainerItem>
					</StyledContainer>
				</Conditional>

				<Conditional
					if={
						pricesWithSelections.length === 0 &&
						this.showErrorFlag &&
						!(this as any).isCombo
					}
				>
					<Text size='2' color='rhapsody' tailwind='mt-3'>
						<LSpan>{strings.CP_VALIDATION_TEXT.SINGULAR}</LSpan>
					</Text>
				</Conditional>

				<Conditional
					if={
						isNormalUser(cookies) &&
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

	getTourSlotDetails = (selectionState: any) => {
		let editSectionText = '';
		if (selectionState) {
			const { selectedTourDate, selectedTourTime } = selectionState;
			const dayjsDate = dayjs(selectedTourDate);
			const day = getDayName(dayjsDate);
			const formattedDate = dayjsDate.format('D MMMM, YYYY');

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

	getPaxBreakupSection = (tourId: any, selectionState: any) => {
		if (!selectionState) return;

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
						(person: any) => person?.type === paxType,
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
							tourGroupSize || 0,
						)}
					</PaxSelection>
					<PaxPrice>{formatPrice(groupPrice, currency)}</PaxPrice>
				</PaxDetails>
			</Conditional>
		);
	};

	editSelection = (tourId: any, index: string) => {
		const {
			product: { id },
		} = this.props;
		const url = window?.location.href || Router.asPath;
		const query = getQueryObjectFromUrl(url);
		const modifiedQuery = {
			...query,
			[QUERY_PARAM.EDIT_VARIANT_ID]: tourId,
			navigateToStep: index,
		};
		// @ts-expect-error TS(2345): Argument of type '{ id: any; query: { [x: string]:... Remove this comment to see the full error message
		const { calculatedRoute, calculatedPagesRoute } = getBookingFlowRoutes({
			id,
			query: modifiedQuery,
			stage: BOOKING_FLOW_STAGE.SELECT,
		});
		Router.push(calculatedPagesRoute, calculatedRoute);
		this.sendAnalyticsEvent('Combo Product');
	};

	getTourBreakupSection = (tourId: any, index: any) => {
		// @ts-expect-error TS(2339): Property 'isOnSelectPage' does not exist on type '... Remove this comment to see the full error message
		const { pricing, booking, isOnSelectPage, scrollToTour } = this.props;
		const tour = getTour(pricing, tourId);
		const selectionState = getTourSelectionState(booking, tourId);

		if (!tour) return null;

		return (
			<TourBreakupSection key={tourId}>
				<TourDetails>
					<TourTitle $selectionState={selectionState}>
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
								onClick={() =>
									this.editSelection(tourId, index)
								}
							>
								<div className='edit-text'>
									{strings.CMN_EDIT}
								</div>
							</EditButton>
						</Conditional>
					</TourTitle>
					<SlotDetails $selectionState={selectionState}>
						<span className='slot-details'>
							{this.getTourSlotDetails(selectionState)}
						</span>
					</SlotDetails>
				</TourDetails>
				<RenderOneOf
					positionalConditions={[!selectionState, selectionState]}
					noDefault
				>
					<TourPaxBreakupSection>
						<SelectDate
							$isOnSelectPage={isOnSelectPage}
							onClick={() => {
								scrollToTour?.(index);
							}}
						>
							{strings.SELECT_A_DATE}
						</SelectDate>
					</TourPaxBreakupSection>
					<TourPaxBreakupSection>
						{this.getPaxBreakupSection(tourId, selectionState)}
					</TourPaxBreakupSection>
				</RenderOneOf>
			</TourBreakupSection>
		);
	};

	getComboBreakupSection = () => {
		const { pricing } = this.props;
		const { tourIds } = pricing;
		const comboBreakupSection = tourIds.map((tourId: any, index: any) =>
			this.getTourBreakupSection(tourId, index),
		);
		return (
			<ComboBreakupSectionWrapper>
				{comboBreakupSection}
			</ComboBreakupSectionWrapper>
		);
	};

	renderSelectPageSelections = () => {
		const { booking, pricing, lang = 'en' } = this.props;
		const { selectedTourId, selectedTime } = booking;
		const { ticketDesc } = this.getBookingCardInfo();
		const { time: displayTime, date: displayDate } = getSelectSlotDateTime(
			booking,
			pricing,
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
			// @ts-expect-error TS(2339): Property 'isOnSelectPage' does not exist on type '... Remove this comment to see the full error message
			isOnSelectPage,
			// @ts-expect-error TS(2339): Property 'isPaxOnSelectPage' does not exist on typ... Remove this comment to see the full error message
			isPaxOnSelectPage,
			product,
			booking,
			// @ts-expect-error TS(2339): Property 'checkoutMetadata' does not exist on type... Remove this comment to see the full error message
			checkoutMetadata,
			// @ts-expect-error TS(2339): Property 'experienceTimeZone' does not exist on ty... Remove this comment to see the full error message
			experienceTimeZone,
		} = this.props;
		const { selectedTourId, selectedTime } = booking;
		const { id } = product;

		const isOpenDated = isTourGroupOpenDated(product);
		if ((this as any).isCombo) {
			return this.getComboBreakupSection();
		}
		const ticketValidity = getTicketValidityByTourId({
			checkoutMetadata,
			tourId: selectedTourId,
		});

		return (
			<>
				<Conditional if={!(isOnSelectPage && isPaxOnSelectPage)}>
					<Conditional if={isOpenDated}>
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

					<Conditional
						if={String(id) === HARRY_POTTER_CURSED_CHILD_TGID}
					>
						{<RenderShowPartDetails selectedTime={selectedTime} />}
					</Conditional>
					{this.renderTourInfo()}
				</Conditional>

				<Conditional if={isOnSelectPage && isPaxOnSelectPage}>
					{this.renderSelectPageSelections()}
				</Conditional>
				<Separator className='mt-2' />
				{this.renderSidebarBoosterInfo()}
			</>
		);
	};

	renderFootnote = () => {
		const {
			host,
			checkboxState,
			onCheckboxToggle,
			// @ts-expect-error TS(2339): Property 'productTags' does not exist on type 'Rea... Remove this comment to see the full error message
			productTags,
			bookButtonText,
			// @ts-expect-error TS(2339): Property 'isOnSelectPage' does not exist on type '... Remove this comment to see the full error message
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
			// @ts-expect-error TS(2339): Property 'isOnSelectPage' does not exist on type '... Remove this comment to see the full error message
			isOnSelectPage,
			// @ts-expect-error TS(2339): Property 'paymentMethod' does not exist on type 'R... Remove this comment to see the full error message
			paymentMethod,
			flowType,
			minNumberofPax,
			// @ts-expect-error TS(2339): Property 'hasInvalidComboSelections' does not exis... Remove this comment to see the full error message
			hasInvalidComboSelections,
			booking,
			// @ts-expect-error TS(2339): Property 'isPaxOnSelectPage' does not exist on typ... Remove this comment to see the full error message
			isPaxOnSelectPage,
			pricing,
		} = this.props;
		let deactivated;
		if ((this as any).isCombo) {
			deactivated = hasInvalidComboSelections;
		} else {
			const priceProfile = getPriceProfile(pricing, booking);
			const { selectionMap, groupSize } = booking;
			const profileType = priceProfile?.priceProfileType;
			const selectedPaxCount = Object.values(selectionMap ?? {}).reduce(
				(people, total) => (total as any) + (people as any),
				0,
			);

			if (profileType === PROFILE_TYPE.PER_PERSON)
				// @ts-expect-error TS(2532): Object is possibly 'undefined'.
				deactivated = (selectedPaxCount as any) < minNumberofPax;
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

	getLtdFaceValue = (price: any) => Math.ceil((price / 1.2) * 4) / 4;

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
			? extraChargesList.map((item: any, index: any) => {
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

	hasUserChanged = (prevProps: any) => this.props.user !== prevProps.user;

	hasCustomerCountChanged = (prevProps: any) => {
		const { booking } = this.props;
		const { booking: prevBooking } = prevProps;
		return (
			!isEqual(booking?.selectionMap, prevBooking?.selectionMap) ||
			!isEqual(booking?.groupSize, prevBooking?.groupSize)
		);
	};

	haveComboSelectionsChanged = (prevProps: any) => {
		if (!(this as any).isCombo) return false;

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
				!isEqual(
					getTourSelectionState(booking, tourId)?.selectedTourDate,
					getTourSelectionState(prevBooking, tourId)
						?.selectedTourDate,
				),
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
				!isEqual(
					getTourSelectionState(booking, tourId)?.selectedTourTime,
					getTourSelectionState(prevBooking, tourId)
						?.selectedTourTime,
				),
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
				!isEqual(
					getTourSelectionState(booking, tourId)?.[
						'tourSelectionMap'
					],
					getTourSelectionState(prevBooking, tourId)?.[
						'tourSelectionMap'
					],
				),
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
				!isEqual(
					getTourSelectionState(booking, tourId)?.tourGroupSize,
					getTourSelectionState(prevBooking, tourId)?.tourGroupSize,
				),
		);
	};

	shallApplyPromoCode = (props: any) =>
		props.booking?.promoObject?.shallApplyPromoCode;
	render() {
		// @ts-expect-error TS(2339): Property 'isPaxOnSelectPage' does not exist on typ... Remove this comment to see the full error message
		const { isPaxOnSelectPage, isOnSelectPage } = this.props;
		return (
			<>
				<Sticky buffer={isOnSelectPage ? -24 : -32}>
					<StickyElementContainer>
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

const mapStateToProps = (state: any, ownProps: any) => {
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
