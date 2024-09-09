import React from 'react';
import { connect } from 'react-redux';
import Router, { withRouter } from 'next/router';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import Text from '@headout/aer/src/atoms/TextBlock';
import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import withCookies from 'HOC/withCookies';

import BottomBar from 'Containers/mobile/bottomBar';
import GroupSelection from 'Containers/mobile/groupSelection';
import PersonSelection, {
	CorePersonSelection,
	TourPersonSelectionWrapper,
} from 'Containers/mobile/personSelection';

import BookPageBanner, { StyledBanner } from 'Components/common/bookPageBanner';
import Conditional from 'Components/common/conditional';
import {
	LivePriceStripContainer,
	Title,
} from 'Components/common/iconTextStrip';
import LivePriceDisclaimer from 'Components/common/livePriceDisclaimer';
import NewBookPageBanner from 'Components/common/newBookPageBanner';
import BookingFlowHeader from 'Components/mobile/bookingFlowHeader';
import CustomHeader from 'Components/mobile/customHeader';
import SlideUpPopup from 'Components/mobile/slideUpPopup';

import { LightningSvg } from 'Assets/svg/desktop/lightning';
import { RightArrowSvg } from 'Assets/svg/product';

import { checkIsMicroband, trackEvent, trackMwebDrawer } from 'Utils/analytics';
import {
	bookingFlowReplace,
	getAnalyticsFlowType,
	getBookingFlowRoute,
	getBookingFlowUrl,
	getCheckoutMetadataRequestObject,
	getCurrentBookingStage,
} from 'Utils/bookingFlowUtils';
import {
	getPriceProfile,
	getSelectedInventory,
	hasCustomerCountChanged,
} from 'Utils/bookingUtils';
import { getCurrency } from 'Utils/breakupUtils';
import { getPaxSelectionDataByTourId } from 'Utils/checkoutMetadata';
import { getABTestingVariantBySandboxId } from 'Utils/experiments/experimentUtils';
import { checkIsLivePricingEnabled } from 'Utils/livePricingUtils';
import { getSharedRemainingAvailabilityText } from 'Utils/pricingUtils';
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

import { ANALYTICS_PROPERTIES, SELECT_PAGE } from 'Constants/analytics';
import {
	BOOKING_FLOW_STAGE,
	BOOKING_FLOW_SUBSTAGE,
	BOOKING_FLOW_TYPE,
	MWEB_DRAWER_TYPES,
	PAGE_TYPE,
	PROFILE_TYPE,
	TOUR_FLOW_TYPE,
	TOURID_WITH_FEES,
} from 'Constants/constants';
import { EXPERIMENT_NAMES, VARIANTS } from 'Constants/experiments';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const PaxSelectionWrapper = styled.div<{
	$hasPaxSelectionInfo: boolean;
	$isExperimentalCard: boolean;
}>`
	padding: ${({ $isExperimentalCard }) =>
		$isExperimentalCard ? '1rem' : 'auto'};
	padding-top: ${({ $isExperimentalCard, $hasPaxSelectionInfo }) =>
		$isExperimentalCard && ($hasPaxSelectionInfo ? '0' : '1rem')};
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

	.popup-header {
		padding-bottom: ${({ $hasPaxSelectionInfo }) =>
			$hasPaxSelectionInfo ? '1.6rem' : '0.8rem'};
	}
`;

export const PaxSelectionHeading = styled.h3<{
	$isExperimentalSelectScreen?: boolean;
}>`
	${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
	margin-bottom: ${({ $isExperimentalSelectScreen }) =>
		$isExperimentalSelectScreen ? '1rem' : '1.25rem'};
`;

const RemainingPaxCount = styled.div<{ $isExperimentalCard?: boolean }>`
	display: flex;
	justify-content: start;
	align-items: center;
	margin-top: ${({ $isExperimentalCard }) =>
		$isExperimentalCard ? '1rem' : '1.25rem'};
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
	$experimentalSelectScreen?: boolean;
	$hasBooster?: any;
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
			${({
				$hasSharedInventory,
				$experimentalSelectScreen,
				$hasBooster,
			}) =>
				$experimentalSelectScreen && !$hasBooster
					? 'margin-top: 0;'
					: $hasSharedInventory
					? 'margin-top: 1.5rem'
					: 'margin-top: 1rem'}
		}
	}
`;

type selectPaxScreenProps = {
	id: string;
	hsid: string;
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
	isRouteToRecommendationsPage: boolean;
	sandboxId: string;
	selectedSharedAirportTransferTier: string;
	currencyCode?: string;
	shouldShowRemainingAvailabilityText?: boolean;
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
		const { id, booking, product, hsid } = this.props;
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

		const shouldTrackFeesExperiment = TOURID_WITH_FEES.includes(
			Number(selectedTourId),
		);

		if (shouldTrackFeesExperiment) {
			getABTestingVariantBySandboxId(
				EXPERIMENT_NAMES.REMOVE_BOOKING_FEES_EXPERIMENT,
				hsid,
				false,
				{
					'Tour ID': selectedTourId,
				},
			);
		}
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
			location,
			isCombo,
			sandboxId,
			shouldShowRemainingAvailabilityText = true,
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
		const hasSharedInventory = paxAvailability?.length <= 1;

		return (
			<>
				<SelectPaxScreenWrapper
					$hasSharedInventory={
						hasSharedInventory ||
						remainingText === strings.CVRB.SELL_OUT_SOON
					}
					$paxSelectionInfo={!!paxSelectionInfo}
					$experimentalSelectScreen={booking?.isExperimentalFlow}
					$hasBooster={
						remainingText &&
						(hasSharedInventory ||
							(paxAvailability as PaxAvailability[]).every(
								availability => availability.remaining > 20,
							)) &&
						shouldShowRemainingAvailabilityText
					}
				>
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

					<Conditional
						if={isInFullPage && !booking?.isExperimentalFlow}
					>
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

					<Conditional
						if={!!paxSelectionInfo && !booking?.isExperimentalFlow}
					>
						<BookPageBanner
							markdown={paxSelectionInfo}
							showHeading={false}
							isExperimentalSelectPage={
								booking?.isExperimentalFlow
							}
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
						<RemainingPaxCount
							$isExperimentalCard={booking?.isExperimentalFlow}
						>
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
			</>
		);
	};

	render() {
		const {
			id,
			params: { lang, couponCode, showCustomCheckoutCTA },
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
			isRouteToRecommendationsPage,
			currencyCode,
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
				...(isRouteToRecommendationsPage ? { id, currencyCode } : {}),
				showCustomCheckoutCTA,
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
				currencyCode,
				showCustomCheckoutCTA,
			});

		const nextRoute = getNextRoute(
			isRouteToRecommendationsPage
				? BOOKING_FLOW_STAGE.RECOMMENDATIONS
				: BOOKING_FLOW_STAGE.CHECKOUT,
		);
		const nextUrl = getNextUrl(
			isRouteToRecommendationsPage
				? BOOKING_FLOW_STAGE.RECOMMENDATIONS
				: BOOKING_FLOW_STAGE.CHECKOUT,
		);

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

		const trackCrossSellExperiment = () => {
			if (!product.crossSellEnabled) return;
			trackEvent({
				eventName: SELECT_PAGE.EXPERIMENT_VIEWED,
				[ANALYTICS_PROPERTIES.EXPERIMENT_NAME]:
					EXPERIMENT_NAMES.CROSS_SELL_EXPERIMENT,
				[ANALYTICS_PROPERTIES.EXPERIMENT_VARIANT]:
					isRouteToRecommendationsPage
						? VARIANTS.TREATMENT
						: VARIANTS.CONTROL,
			});
		};

		return (
			<>
				<Conditional
					if={!!paxSelectionInfo && booking?.isExperimentalFlow}
				>
					<NewBookPageBanner
						markdown={paxSelectionInfo}
						isExperimentalSelectPage={booking?.isExperimentalFlow}
					/>
				</Conditional>

				<PaxSelectionWrapper
					$isExperimentalCard={booking?.isExperimentalFlow}
					$hasPaxSelectionInfo={hasPaxSelectionInfo}
				>
					{this.props.showInFullPage ? (
						this.renderContents()
					) : (
						<SlideUpPopup
							visible={true}
							heading={strings.CP_SELECT_NUMBER_OF_TIX}
							onClose={this.onPaxSelectionClose}
							headerPaddingBottom={
								hasPaxSelectionInfo ||
								isSharedAirportTransferFlow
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
							nextRoute={nextRoute}
							nextUrl={nextUrl}
							replaceUrl={true}
							instantCheckout={instantCheckout}
							error={paxError}
							drawerType={MWEB_DRAWER_TYPES.PAX_DRAWER}
							deactivateNextButton={
								getCustomerCount({ selectionMap, groupSize }) <
								1
							}
							isOpenDated={isOpenDated}
							selectSubStage={BOOKING_FLOW_SUBSTAGE.PAX}
							tourId={selectedTourId}
							isPaxStage
							onTrackNextClicked={trackCrossSellExperiment}
						/>
					</Conditional>
				</PaxSelectionWrapper>
			</>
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
	const breakup = getBreakup(state);
	const currencyCode = getCurrency(breakup)?.code;
	const { name } = getDomainConfig(state) ?? {};
	const checkoutMetadata = getCheckoutMetadataById({ state, id });
	const hsid = getSandboxID(state);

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
		hsid,
		currencyCode,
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
