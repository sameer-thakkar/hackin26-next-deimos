import React from 'react';
import { connect } from 'react-redux';
import Router, { withRouter } from 'next/router';
import styled, { css } from 'styled-components';

import Text from '@headout/aer/src/atoms/TextBlock';
import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { COLORS } from '@headout/fresh-aer';

import withCookies from 'HOC/withCookies';

import BottomBar from 'Containers/mobile/bottomBar';
import GroupSelection from 'Containers/mobile/groupSelection';
import PersonSelection, {
	CorePersonSelection,
	TourPersonSelectionWrapper,
} from 'Containers/mobile/personSelection';

import { getTicketLabel } from 'Components/common/airportTransfers/sharedTransfersSelectPage/classCards/utils';
import BookPageBanner, { StyledBanner } from 'Components/common/bookPageBanner';
import Conditional from 'Components/common/conditional';
import {
	LivePriceStripContainer,
	Title,
} from 'Components/common/iconTextStrip';
import LivePriceDisclaimer from 'Components/common/livePriceDisclaimer';
import BookingFlowHeader from 'Components/mobile/bookingFlowHeader';
import CustomHeader from 'Components/mobile/customHeader';
import SlideUpPopup from 'Components/mobile/slideUpPopup';

import { LightningSvg } from 'Assets/svg/desktop/lightning';
import { RightArrowSvg } from 'Assets/svg/product';
import { ClockMin, HourGlass } from 'Assets/svg/selectScreen';

import { checkIsMicroband, trackEvent, trackMwebDrawer } from 'Utils/analytics';
import {
	bookingFlowReplace,
	getAnalyticsFlowType,
	getBookingFlowRoute,
	getBookingFlowUrl,
	getCheckoutMetadataRequestObject,
	getCurrentBookingStage,
	hasSingleTimeSlot,
} from 'Utils/bookingFlowUtils';
import {
	getPriceProfile,
	getSelectedInventory,
	hasCustomerCountChanged,
} from 'Utils/bookingUtils';
import { getPaxSelectionDataByTourId } from 'Utils/checkoutMetadata';
import {
	formatDurationToHoursMinutes,
	getHumanReadableTime,
} from 'Utils/dateUtils';
import { getABTestingVariantBySandboxId } from 'Utils/experiments/experimentUtils';
import { checkIsLivePricingEnabled } from 'Utils/livePricingUtils';
import {
	getSharedRemainingAvailabilityText,
	getTour,
} from 'Utils/pricingUtils';
import { hasMultipleAvailableVariants } from 'Utils/productUtils';
import {
	getBooking,
	getBreakup,
	getCheckoutMetadataById,
	getDomainConfig,
	getGroupSize,
	getHost,
	getPricing,
	getProduct,
	getSandboxID,
	getSelectedDate,
	getSelectedTime,
	getSelectedTourId,
	getSelectedVariantId,
	getSelectionMap,
} from 'Utils/stateUtils';
import {
	getLocationObjectFromRouter,
	getSanitizedPaxQuery,
} from 'Utils/urlUtils';
import { getCustomerCount, validateAllSelections } from 'Utils/validationUtils';

import { fetchBreakup } from 'Thunks/breakup';
import { fetchCheckoutMetadata } from 'Thunks/checkoutMetadata';

import { ANALYTICS_PROPERTIES } from 'Constants/analytics';
import {
	BOOKING_FLOW_STAGE,
	BOOKING_FLOW_SUBSTAGE,
	BOOKING_FLOW_TYPE,
	MWEB_DRAWER_TYPES,
	PAGE_TYPE,
	PAX_TYPES,
	PROFILE_TYPE,
	TOUR_FLOW_TYPE,
} from 'Constants/constants';
import { EXPERIMENT_NAMES, VARIANTS } from 'Constants/experiments';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const PaxSelectionWrapper = styled.div<{
	$hasPaxSelectionInfo: boolean;
	$applySharedATExperimentStyles: boolean;
}>`
	${CorePersonSelection} {
		grid-row-gap: 1rem;
		.person-profile {
			margin: 0;
			width: 100%;
			padding-bottom: 1.25rem;
			border-bottom: 1px dashed ${colors.GREY_DS.G6};
		}
		.person-profile:last-child {
			border-bottom: none;
			padding-bottom: 0;
		}
		.action-handle {
			svg:not(.disabled-icon) {
				circle {
					fill: ${colors.PURPS_LEVEL[10]};
				}
				line {
					stroke: ${colors.PURPS};
				}
			}
		}
	}
	${LivePriceStripContainer} {
		margin: 0 -1.5rem 1.5rem;
		padding: 0.75rem 1.5rem;
		background-color: ${colors.GREY_DS.G8};
	}
	${Title} {
		color: ${colors.PURPS_DARK};
	}
	.total-price-wrapper {
		padding: 1rem 0;
	}

	.instructions-banner {
		margin-bottom: 1.5rem;
	}

	${({ $applySharedATExperimentStyles }) =>
		$applySharedATExperimentStyles &&
		css`
			.slideup-popup-content-wrapper {
				overflow: hidden;

				.popup-header {
					border-bottom: 1px solid ${COLORS.GRAY.G6};
				}

				.slideup-popup-slide-body {
					max-height: calc(100% - 5rem);
				}
			}
		`};
`;

const PaxSelectionHeading = styled.h3<{
	$isExperimentalSelectScreen?: boolean;
}>`
	${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
	margin-bottom: ${({ $isExperimentalSelectScreen }) =>
		$isExperimentalSelectScreen ? '1rem' : '1.25rem'};
`;

const RemainingPaxCount = styled.div`
	display: flex;
	justify-content: start;
	align-items: center;
	margin-top: 1.25rem;
	${getFontDetailsByLabel(TYPE_LABELS.MISC_TAG_REGULAR)};
	color: ${colors.GREY_DS.G2};
	grid-column: span 2;
	.lightning {
		svg {
			height: 0.75rem;
			width: 0.75rem;
		}
		margin-right: 0.25rem;
		height: 0.75rem;
		width: 0.75rem;
		display: flex;
		align-items: center;
		justify-content: center;
		background-color: ${colors.FADED_PALE};
		border-radius: 100%;
	}
`;

const SelectPaxScreenWrapper = styled.div<{
	$paxSelectionInfo?: boolean;
	$hasSharedInventory?: boolean;
	$applySharedATExperimentStyles?: boolean;
}>`
	${StyledBanner} {
		margin: 0;
		.markdown-container {
			margin: 0;
			width: 100%;
			.markdown-wrapper {
				ul {
					margin-left: 0.75rem;
				}
			}
		}
	}
	${RemainingPaxCount} {
		${({ $paxSelectionInfo }) => !$paxSelectionInfo && 'margin-top: 0'}
	}
	#selection-wrapper {
		${TourPersonSelectionWrapper} {
			${({ $hasSharedInventory }) =>
				$hasSharedInventory ? 'margin-top: 1.5rem' : 'margin-top: 1rem'}
		}
	}

	.select-pax-text {
		margin-block: 1rem;
	}
`;

const SharedAirportTransferTimeInfo = styled.div`
	padding: 1rem 1.5rem;
	margin-inline: -1.5rem;
	border-bottom: 4px solid ${COLORS.GRAY.G8};

	h4 {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_PRODUCT_CARD)};
		color: ${COLORS.GRAY.G2};
		margin-bottom: 0.5rem;
	}

	span {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
	}

	span:first-of-type {
		margin-bottom: 0.375rem;
	}

	svg {
		margin-top: 0.125rem;
	}

	.clock-min-svg {
		height: 0.75rem;
		width: 0.75rem;

		path {
			stroke-width: 1px;
			stroke: ${COLORS.GRAY.G2};
		}
	}

	.hourglass-svg {
		height: 1rem;
		width: 1rem;
		margin-left: -0.125rem;
		margin-right: -0.0938rem;

		path {
			fill: ${COLORS.GRAY.G2};
		}
	}
`;

type selectPaxScreenProps = {
	id: string;
	params: any;
	location: any;
	product: any;
	pricing: any;
	booking: any;
	breakup: any;
	onFetchBreakup: (...args: any[]) => any;
	profileType: string;
	availabilities: any;
	selectedDate?: string;
	selectedTourId?: number;
	selectedVariantId?: number;
	selectedTime?: string;
	selectionMap?: any;
	groupSize?: number;
	host?: string;
	isCombo?: boolean;
	cookies: { [key: string]: string };
	onFetchCheckoutMetadata: (...args: any[]) => any;
	showInFullPage?: boolean;
	disableBottomBar?: boolean;
	sandboxId: string;
	selectedSharedAirportTransferTier: string;
};

class selectPaxScreen extends React.PureComponent<selectPaxScreenProps> {
	static defaultProps = {
		showInFullPage: false,
	};
	componentDidMount() {
		const {
			id,
			booking,
			pricing,
			onFetchBreakup,
			onFetchCheckoutMetadata,
			params: { lang },
			profileType,
		} = this.props;
		const { selectedDate, selectedTime, selectedTourId } = booking;
		if (!selectedDate || !selectedTime || !selectedTourId) {
			const stage = BOOKING_FLOW_STAGE.SELECT;
			bookingFlowReplace({
				id,
				lang,
				stage,
			});
		}
		this.sendAnalyticsEvent();
		const checkoutMetadataRequestObject = getCheckoutMetadataRequestObject({
			booking,
			pricing,
		});
		onFetchCheckoutMetadata({ ...checkoutMetadataRequestObject });

		if (validateAllSelections({ booking, pricing })) {
			if (
				(booking?.selectionMap &&
					Object?.keys(booking?.selectionMap)?.length) ||
				booking?.groupSize
			) {
				onFetchBreakup({ id, booking, pricing, applyingPromo: false });
			}
		}
	}

	componentDidUpdate(prevProps: selectPaxScreenProps) {
		const { id, booking, pricing, onFetchBreakup } = this.props;
		if (
			validateAllSelections({ booking, pricing }) &&
			hasCustomerCountChanged(booking, prevProps.booking)
		) {
			onFetchBreakup({ id, booking, pricing, applyingPromo: false });
		}
	}

	onPaxSelectionClose = () => {
		const {
			id,
			params: { lang, couponCode },
			selectedDate,
			booking: { instantCheckout },
			product,
			// @ts-expect-error TS(2339): Property 'mbName' does not exist on type 'Readonly... Remove this comment to see the full error message
			mbName,
			// @ts-expect-error TS(2339): Property 'isOpenDated' does not exist on type 'Rea... Remove this comment to see the full error message
			isOpenDated,
		} = this.props;
		if (instantCheckout) {
			Router.back();
		}
		trackMwebDrawer({
			isOpen: false,
			flowType: getAnalyticsFlowType(product),
			tgid: Number(id),
			type: MWEB_DRAWER_TYPES.PAX_DRAWER,
			[ANALYTICS_PROPERTIES.MB_NAME]: checkIsMicroband(mbName),
		});

		const stage = isOpenDated
			? BOOKING_FLOW_STAGE.CHECKOUT
			: BOOKING_FLOW_STAGE.SELECT;
		bookingFlowReplace({
			id,
			lang,
			stage,
			date: selectedDate,
			couponCode,
		});
	};

	sendAnalyticsEvent = () => {
		const { id, booking, product } = this.props;
		const { selectedDate, selectedTime, selectedTourId } = booking;
		const isMultiVariant = hasMultipleAvailableVariants(product);
		const flowType = isMultiVariant
			? TOUR_FLOW_TYPE.MULTI_TOUR_FLOW
			: TOUR_FLOW_TYPE.SINGLE_TOUR_FLOW;

		const isInFullPage = this.props.showInFullPage;

		if (!isInFullPage)
			trackMwebDrawer({
				isOpen: true,
				type: MWEB_DRAWER_TYPES.PAX_DRAWER,
				flowType: getAnalyticsFlowType(product),
				tgid: id,
			});

		trackEvent({
			eventName: 'Pax Viewed',
			'Tour Group ID': id,
			date: selectedDate,
			time: selectedTime,
			tourId: selectedTourId,
			'Flow Type': flowType,
		});
	};

	renderContents = () => {
		const {
			profileType,
			selectedTourId,
			product,
			pricing,
			booking,
			host,
			breakup,
			// @ts-expect-error TS(2339): Property 'checkoutMetadata' does not exist on type... Remove this comment to see the full error message
			checkoutMetadata,
			selectedDate,
			location,
			isCombo,
			sandboxId,
		} = this.props;

		const { instantCheckout } = booking;

		const stage = getCurrentBookingStage(location);

		const { name: headerTitle, livePricingSupported } = product;
		const inventory = getSelectedInventory(pricing, booking);
		const { paxAvailability } = inventory || {};

		const isLivePricingEnabled = checkIsLivePricingEnabled(
			PAGE_TYPE.CHECKOUT,
			livePricingSupported,
		);

		const paxSelectionInfo = getPaxSelectionDataByTourId({
			checkoutMetadata,
			tourId: selectedTourId,
		});

		const isInFullPage = this.props.showInFullPage;

		const remainingText =
			getSharedRemainingAvailabilityText(paxAvailability);
		const hasSharedInventory = paxAvailability.length <= 1;

		const timeSlots = selectedDate
			? pricing?.inventoryMap?.[selectedDate]?.[String(selectedTourId)]
			: null;

		const isSharedAirportTransferFlow =
			product?.flowType === BOOKING_FLOW_TYPE.SHARED_AIRPORT_TRANSFER;

		const abTestingVariant = getABTestingVariantBySandboxId(
			EXPERIMENT_NAMES.SHARED_AT_AUTO_SELECT_TIER_AND_SINGLE_TIME_ON_PAX_DRAWER,
			sandboxId,
			true,
		);

		const isSingleTime = hasSingleTimeSlot(
			pricing?.inventoryMap,
			selectedDate,
			selectedTourId,
		);

		const showSharedAirportTransferTimeInfo =
			isSharedAirportTransferFlow &&
			timeSlots &&
			isSingleTime &&
			abTestingVariant === 'Treatment';

		const { startTime, endTime } = timeSlots?.[0] || {};

		const duration = formatDurationToHoursMinutes(
			getTour(pricing, selectedTourId)?.duration,
		);

		return (
			<SelectPaxScreenWrapper
				$hasSharedInventory={
					hasSharedInventory ||
					remainingText === strings.CVRB.SELL_OUT_SOON
				}
				$paxSelectionInfo={!!paxSelectionInfo}
				$applySharedATExperimentStyles={
					showSharedAirportTransferTimeInfo
				}
			>
				<Conditional if={showSharedAirportTransferTimeInfo}>
					<SharedAirportTransferTimeInfo>
						<h4>
							{strings.SHARED_AIRPORT_TRANSFER.TRAVEL_ANY_TIME}
						</h4>
						<span>
							<ClockMin className='clock-min-svg' />
							{strings.OPERATING_HOURS} :{' '}
							{strings.formatString(
								'{0} - {1}',
								getHumanReadableTime(startTime),
								getHumanReadableTime(endTime),
							)}
						</span>
						<span>
							<HourGlass className='hourglass-svg' />
							{strings.formatString(strings.VPVD_FIXED, duration)}
						</span>
					</SharedAirportTransferTimeInfo>
				</Conditional>

				<Conditional if={instantCheckout}>
					<>
						<CustomHeader
							onSVGClick={this.onPaxSelectionClose}
							instantCheckout={instantCheckout}
							className='booking-flow-header'
							// @ts-expect-error TS(2769): No overload matches this call.
							icon={<RightArrowSvg />}
						>
							<BookingFlowHeader
								title={headerTitle}
								stage={stage}
								pricing={pricing}
								booking={booking}
								host={host}
								product={product}
							/>
						</CustomHeader>
					</>
				</Conditional>

				<Conditional if={isInFullPage}>
					<PaxSelectionHeading
						$isExperimentalSelectScreen={
							booking?.isExperimentalFlow
						}
					>
						{booking?.isExperimentalFlow
							? strings.NEW_SELECT_PAGE.SELECT_PAX
							: strings.CP_SELECT_NUMBER_OF_TIX}
					</PaxSelectionHeading>
				</Conditional>

				<Conditional if={showSharedAirportTransferTimeInfo}>
					<Text
						as='h5'
						className='select-pax-text'
						color={colors.GREY_DS.G2}
						typeSetLabel={TYPE_LABELS.HEADING_PRODUCT_CARD}
					>
						{strings.CP_SELECT_NUMBER_OF_TIX}
					</Text>
				</Conditional>

				<Conditional if={!!paxSelectionInfo}>
					<BookPageBanner
						markdown={paxSelectionInfo}
						showHeading={false}
						isExperimentalSelectPage={booking?.isExperimentalFlow}
					/>
				</Conditional>

				<Conditional
					if={
						remainingText &&
						(hasSharedInventory ||
							(paxAvailability as PaxAvailability[]).every(
								availability => availability.remaining > 20,
							))
					}
				>
					<RemainingPaxCount>
						<span className='lightning'>
							<LightningSvg />
						</span>
						<Text
							className='block'
							color={colors.GREY_DS.G2}
							typeSetLabel={TYPE_LABELS.UI_LABEL_XS}
						>
							{remainingText}
						</Text>
					</RemainingPaxCount>
				</Conditional>
				<Conditional if={isLivePricingEnabled}>
					<LivePriceDisclaimer breakup={breakup} />
				</Conditional>
				<div id='selection-wrapper'>
					{profileType === PROFILE_TYPE.PER_PERSON ? (
						// @ts-expect-error TS(2769): No overload matches this call.
						<PersonSelection isCombo={isCombo} />
					) : (
						<GroupSelection />
					)}
				</div>
			</SelectPaxScreenWrapper>
		);
	};

	render() {
		const {
			id,
			params: { lang, couponCode },
			selectedDate,
			selectedTourId,
			selectedVariantId,
			selectedTime,
			selectionMap,
			groupSize,
			booking,
			// @ts-expect-error TS(2339): Property 'checkoutMetadata' does not exist on type... Remove this comment to see the full error message
			checkoutMetadata,
			// @ts-expect-error TS(2339): Property 'isOpenDated' does not exist on type 'Rea... Remove this comment to see the full error message
			isOpenDated,
			disableBottomBar,
			product,
			sandboxId,
			pricing,
			selectedSharedAirportTransferTier,
		} = this.props;
		const { instantCheckout } = booking;

		const getNextRoute = (nextStage: string) =>
			getBookingFlowRoute({
				lang,
				stage: nextStage,
				date: selectedDate,
				time: selectedTime,
				tourId: selectedTourId,
				variantId: selectedVariantId,
				pax: getSanitizedPaxQuery({ selectionMap, groupSize }),
				couponCode,
			});

		const getNextUrl = (nextStage: string) =>
			getBookingFlowUrl({
				id,
				lang,
				stage: nextStage,
				date: selectedDate,
				time: selectedTime,
				tourId: selectedTourId,
				variantId: selectedVariantId,
				pax: getSanitizedPaxQuery({ selectionMap, groupSize }),
				couponCode,
			});

		const checkoutRoute = getNextRoute(BOOKING_FLOW_STAGE.CHECKOUT);
		const checkoutUrl = getNextUrl(BOOKING_FLOW_STAGE.CHECKOUT);
		const comboUpsellRoute = getNextRoute(BOOKING_FLOW_STAGE.COMBO_UPSELL);
		const comboUpsellUrl = getNextUrl(BOOKING_FLOW_STAGE.COMBO_UPSELL);

		if (!selectedDate || !selectedTime) {
			return null;
		}

		let paxError = '';
		if (getCustomerCount({ selectionMap, groupSize }) < 1) {
			paxError = strings.CP_VALIDATION_TEXT.SINGULAR;
		}
		const paxSelectionInfo = getPaxSelectionDataByTourId({
			checkoutMetadata,
			tourId: selectedTourId,
		});
		const hasPaxSelectionInfo = !!paxSelectionInfo;

		const isSharedAirportTransferFlow =
			product?.flowType === BOOKING_FLOW_TYPE.SHARED_AIRPORT_TRANSFER;

		const abTestingVariant = getABTestingVariantBySandboxId(
			EXPERIMENT_NAMES.SHARED_AT_AUTO_SELECT_TIER_AND_SINGLE_TIME_ON_PAX_DRAWER,
			sandboxId,
			true,
		);

		const isSingleTime = hasSingleTimeSlot(
			pricing?.inventoryMap,
			selectedDate,
			selectedTourId,
		);

		const showSharedTransferTimeInfo =
			isSharedAirportTransferFlow &&
			isSingleTime &&
			abTestingVariant ===
				VARIANTS.SHARED_AT_AUTO_SELECT_TIER_AND_SINGLE_TIME_ON_PAX_DRAWER_TREATMENT;
		return (
			<PaxSelectionWrapper
				$hasPaxSelectionInfo={hasPaxSelectionInfo}
				$applySharedATExperimentStyles={showSharedTransferTimeInfo}
			>
				{this.props.showInFullPage ? (
					this.renderContents()
				) : (
					<SlideUpPopup
						visible={true}
						heading={
							showSharedTransferTimeInfo
								? getTicketLabel({
										tier: selectedSharedAirportTransferTier,
										isFullWidth: false,
										isAvailable: true,
										strings: strings,
										variantName: '',
								  })
								: strings.CP_SELECT_NUMBER_OF_TIX
						}
						onClose={this.onPaxSelectionClose}
						headerPaddingBottom={
							hasPaxSelectionInfo || isSharedAirportTransferFlow
								? 1
								: 0.5
						}
						showCloseButton={!isOpenDated}
					>
						{this.renderContents()}
					</SlideUpPopup>
				)}
				<Conditional if={!disableBottomBar}>
					<BottomBar
						id={id}
						show={!!selectedTourId}
						nextRoute={checkoutRoute}
						nextUrl={checkoutUrl}
						replaceUrl={true}
						instantCheckout={instantCheckout}
						error={paxError}
						drawerType={MWEB_DRAWER_TYPES.PAX_DRAWER}
						deactivateNextButton={
							getCustomerCount({ selectionMap, groupSize }) < 1
						}
						isOpenDated={isOpenDated}
						selectSubStage={BOOKING_FLOW_SUBSTAGE.PAX}
						comboUpsellRoute={comboUpsellRoute}
						comboUpsellUrl={comboUpsellUrl}
						tourId={selectedTourId}
						isPaxStage
					/>
				</Conditional>
			</PaxSelectionWrapper>
		);
	}
}

const mapStateToProps = (state: any, ownProps: any) => {
	const { id } = ownProps.router.query;
	const product = getProduct(state, id);
	const pricing = getPricing(state, id);
	const booking = getBooking(state, id);
	const { availabilities } = getPricing(state, id);
	const selectedDate = getSelectedDate(state, id);
	const selectedTourId = getSelectedTourId(state, id);
	const selectedVariantId = getSelectedVariantId(state, id);
	const selectedTime = getSelectedTime(state, id);
	const selectionMap = getSelectionMap(state, id);
	const groupSize = getGroupSize(state, id);
	const priceProfile = getPriceProfile(pricing, booking);
	const profileType = priceProfile?.priceProfileType;
	const host = getHost(state);
	const breakup = getBreakup(state, id);
	const { name } = getDomainConfig(state) ?? {};
	const checkoutMetadata = getCheckoutMetadataById({ state, id });
	const sandboxId = getSandboxID(state);

	const selectedSharedAirportTransferTier = getTour(
		pricing,
		selectedTourId,
	)?.additionalProperties.find((p: any) => p.type === 'TIER')?.value;

	return {
		id,
		params: ownProps.router.query,
		location: getLocationObjectFromRouter(
			ownProps.router.query,
			ownProps.router.pathname,
			ownProps.router.asPath,
		),
		product,
		pricing,
		booking,
		host,
		selectedDate,
		selectedTourId,
		selectedVariantId,
		selectedTime,
		selectionMap,
		groupSize,
		availabilities,
		profileType,
		breakup,
		mbName: name,
		checkoutMetadata,
		sandboxId,
		selectedSharedAirportTransferTier,
	};
};

const mapDispatchToProps = {
	onFetchBreakup: fetchBreakup,
	onFetchCheckoutMetadata: fetchCheckoutMetadata,
};

const SelectPaxPage = withCookies(
	withRouter(connect(mapStateToProps, mapDispatchToProps)(selectPaxScreen)),
);

export default SelectPaxPage;
