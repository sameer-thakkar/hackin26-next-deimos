import React from 'react';
import { connect } from 'react-redux';
import Router, { withRouter } from 'next/router';
import cookie from 'nookies';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import Text from '@headout/aer/src/atoms/TextBlock';
import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { Banner } from '@headout/eevee';
import { css } from '@headout/pixie/css';

import withCookies from 'HOC/withCookies';

import BottomBar from 'Containers/mobile/bottomBar';
import GroupSelection from 'Containers/mobile/groupSelection';
import PersonSelection, {
	CorePersonSelection,
	TourPersonSelectionWrapper,
} from 'Containers/mobile/personSelection';

import { StyledBanner } from 'Components/common/bookPageBanner';
import Conditional from 'Components/common/conditional';
import {
	LivePriceStripContainer,
	Title,
} from 'Components/common/iconTextStrip';
import LivePriceDisclaimer from 'Components/common/livePriceDisclaimer';
import NewBookPageBanner from 'Components/common/newBookPageBanner';
import { ReactMarkdownRenderer } from 'Components/common/reactMarkdownRenderer';
import RenderOneOf from 'Components/common/renderOneOf';
import { SwipesheetLevelBooster } from 'Components/common/scarcityBoosters/SwipesheetLevelBooster';
import BookingFlowHeader from 'Components/mobile/bookingFlowHeader';
import CustomHeader from 'Components/mobile/customHeader';
import SlideUpPopup from 'Components/mobile/slideUpPopup';

import { LightningSvg } from 'Assets/svg/desktop/lightning';
import { RightArrowSvg } from 'Assets/svg/product';

import {
	doesCurrentTimeslotHaveLikelyToSellOutBooster,
	doesCurrentTimeslotHaveTicketsRemainingBooster,
	returnScarcityBoostersConfig,
	shouldTriggerScarcityBoosterExperiment,
} from 'Hooks/useScarcityBoosters';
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
import { getCartExperimentName } from 'Utils/crossSell/baseUtils';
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
	getProductFeatureFlags,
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
	COOKIE,
	MWEB_DRAWER_TYPES,
	PAGE_TYPE,
	PROFILE_TYPE,
	TOUR_FLOW_TYPE,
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
		padding-top: 1.5rem;
		padding-bottom: 1rem;
		margin-bottom: 1.25rem;
	}

	&:has(.rnpl-banner) {
		.mobile-person-selection {
			// same as timelist padding bottom
			padding-bottom: 3.875rem;
		}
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
	$showPaxSelectionLevelBooster?: boolean;
	$usingScarcityBoosters?: boolean;
	$showInSwipesheet?: boolean;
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
				$usingScarcityBoosters,
				$showPaxSelectionLevelBooster,
				$paxSelectionInfo,
			}) => {
				return ($experimentalSelectScreen && !$hasBooster) ||
					(!$paxSelectionInfo && !$hasBooster) ||
					($usingScarcityBoosters && !$showPaxSelectionLevelBooster)
					? 'margin-top: 0;'
					: $hasSharedInventory
					? 'margin-top: 1.5rem'
					: 'margin-top: 1rem';
			}}
		}
	}

	${({
		$showPaxSelectionLevelBooster,
		$usingScarcityBoosters,
		$showInSwipesheet,
	}) =>
		$showPaxSelectionLevelBooster &&
		$usingScarcityBoosters &&
		`padding-top: ${$showInSwipesheet ? '2.625rem' : '1.125rem'};`}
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
	mbName?: any;
	selectedTime?: string;
	selectionMap?: any;
	groupSize?: number;
	host?: string;
	isCombo?: boolean;
	cookies: { [key: string]: string };
	onFetchCheckoutMetadata: (...args: any[]) => any;
	showInFullPage?: boolean;
	disableBottomBar?: boolean;
	isRouteToRecommendationsPage?: boolean;
	sandboxId: string;
	selectedSharedAirportTransferTier: string;
	currencyCode?: string;
	isOpenDated?: boolean;
	checkoutMetadata?: any;
	shouldShowRemainingAvailabilityText?: boolean;
	productFeatureFlags?: Record<string, boolean>;
	showInSwipesheet?: boolean;
	shallowRoute?: boolean;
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
			booking: { instantCheckout },
			product,
			mbName,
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

		Router.back();
	};

	sendAnalyticsEvent = () => {
		const { id, booking, product, pricing } = this.props;
		const { selectedDate, selectedTime, selectedTourId } = booking;
		const isMultiVariant = hasMultipleAvailableVariants(product);
		const flowType = isMultiVariant
			? TOUR_FLOW_TYPE.MULTI_TOUR_FLOW
			: TOUR_FLOW_TYPE.SINGLE_TOUR_FLOW;

		const isInFullPage = this.props.showInFullPage;

		const {
			showDateLevelLikelyToSellOutBooster,
			toursWithTopLevelLikelyToSellOut,
		} = returnScarcityBoostersConfig({ pricing, selectedDate });

		const { shouldShowTicketsRemainingBooster, remaining } =
			doesCurrentTimeslotHaveTicketsRemainingBooster({
				pricing,
				selectedDate,
				selectedTourId,
				selectedTime,
			});
		const inventory = getSelectedInventory(pricing, booking);

		let scarcityBoostersProperties: Record<string, string> = {};

		if (
			showDateLevelLikelyToSellOutBooster ||
			toursWithTopLevelLikelyToSellOut.length > 0
		) {
			scarcityBoostersProperties = {
				[ANALYTICS_PROPERTIES.SCARCITY_BOOSTER_TYPE]:
					showDateLevelLikelyToSellOutBooster
						? 'Global Booster'
						: 'Time Booster',
			};
		}
		if (shouldShowTicketsRemainingBooster) {
			scarcityBoostersProperties[ANALYTICS_PROPERTIES.TICKETS_LEFT] =
				remaining;
			scarcityBoostersProperties[
				ANALYTICS_PROPERTIES.TICKETS_LEFT_BOOSTER_TYPE
			] =
				inventory?.paxAvailability?.length <= 1
					? 'Global Booster'
					: 'Pax Booster';
		}

		if (!isInFullPage)
			trackMwebDrawer({
				isOpen: true,
				type: MWEB_DRAWER_TYPES.PAX_DRAWER,
				flowType: getAnalyticsFlowType(product),
				tgid: id,
				...scarcityBoostersProperties,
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
			checkoutMetadata,
			location,
			isCombo,
			shouldShowRemainingAvailabilityText = true,
			showInSwipesheet,
		} = this.props;

		const { instantCheckout, selectedDate, selectedTime } = booking;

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

		const showPaxSelectionLevelBooster =
			doesCurrentTimeslotHaveLikelyToSellOutBooster({
				pricing,
				selectedDate,
				selectedTourId: String(selectedTourId),
				selectedTime,
			});

		const { shouldShowTicketsRemainingBooster } =
			doesCurrentTimeslotHaveTicketsRemainingBooster({
				pricing,
				selectedDate,
				selectedTourId: String(selectedTourId),
				selectedTime,
			});

		const cookies = cookie.get();
		const hsid = cookies[COOKIE.SANDBOX_ID];

		const usingScarcityBoosters =
			getABTestingVariantBySandboxId(
				EXPERIMENT_NAMES.SCARCITY_BOOSTERS,
				hsid,
				true,
			) === VARIANTS.SHOW_SCARCITY_BOOSTERS &&
			shouldTriggerScarcityBoosterExperiment({ pricing, selectedDate });

		const showPaxSelectionLevelTicketsRemainingBooster =
			shouldShowTicketsRemainingBooster &&
			usingScarcityBoosters &&
			inventory?.paxAvailability?.length === 1;

		const hasBoosters =
			remainingText &&
			(hasSharedInventory ||
				(paxAvailability as PaxAvailability[]).every(
					availability => availability.remaining > 20,
				)) &&
			shouldShowRemainingAvailabilityText;

		return (
			<>
				<SelectPaxScreenWrapper
					$hasSharedInventory={
						hasSharedInventory ||
						remainingText === strings.CVRB.SELL_OUT_SOON
					}
					$paxSelectionInfo={!!paxSelectionInfo}
					$experimentalSelectScreen={booking?.isExperimentalFlow}
					$hasBooster={hasBoosters}
					$showPaxSelectionLevelBooster={
						showPaxSelectionLevelBooster ||
						showPaxSelectionLevelTicketsRemainingBooster
					}
					$usingScarcityBoosters={
						usingScarcityBoosters &&
						(showPaxSelectionLevelBooster ||
							showPaxSelectionLevelTicketsRemainingBooster)
					}
					$showInSwipesheet={showInSwipesheet}
				>
					<Conditional if={instantCheckout}>
						<>
							<CustomHeader
								onSVGClick={this.onPaxSelectionClose}
								instantCheckout={instantCheckout}
								className='booking-flow-header'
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
					<Conditional if={!!paxSelectionInfo}>
						<Banner
							variant='default'
							icon={false}
							className={css({
								'&': {
									minWidth: '100%',
								},
							})}
							content={
								<ReactMarkdownRenderer
									markdown={paxSelectionInfo}
									addOnlyListStyles
									listOverideStyles={css({
										'& ul': {
											ml: 'space.16',
										},
										'& li': {
											'&:first-child': {
												marginTop: 'space.4',
											},
										},
									})}
								/>
							}
							size='small'
						/>
					</Conditional>
					<Conditional
						if={
							remainingText &&
							(hasSharedInventory ||
								(paxAvailability as PaxAvailability[]).every(
									availability => availability.remaining > 20,
								)) &&
							!usingScarcityBoosters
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

	renderScarcityContent = ({
		usingScarcityBoosters,
		showPaxSelectionLevelTicketsRemainingBooster,
		showPaxSelectionLevelBooster,
		remaining,
	}: {
		usingScarcityBoosters: boolean;
		showPaxSelectionLevelTicketsRemainingBooster: boolean;
		showPaxSelectionLevelBooster: boolean;
		remaining: number;
	}) => {
		return (
			<Conditional if={usingScarcityBoosters}>
				<RenderOneOf
					positionalConditions={[
						showPaxSelectionLevelTicketsRemainingBooster,
						showPaxSelectionLevelBooster,
					]}
					noDefault
				>
					<SwipesheetLevelBooster
						boosterType='xTicketsLeft'
						ticketCount={remaining}
					/>
					<SwipesheetLevelBooster
						boosterType='likelyToSellOut'
						ticketCount={undefined}
					/>
				</RenderOneOf>
			</Conditional>
		);
	};

	render() {
		const {
			id,
			pricing,
			params: { lang, couponCode },
			selectedDate,
			selectedTourId,
			selectedVariantId,
			selectedTime,
			selectionMap,
			groupSize,
			booking,
			checkoutMetadata,
			isOpenDated,
			disableBottomBar,
			product,
			isRouteToRecommendationsPage,
			currencyCode,
			productFeatureFlags,
			showInSwipesheet = true,
			shallowRoute = false,
			isCombo,
		} = this.props;
		const { instantCheckout } = booking;
		const { crossSellEnabled, addOnEnabled } = productFeatureFlags ?? {};

		const variants = product?.variants?.find(
			(variant: any) => variant.id === selectedVariantId,
		);

		const tour = variants?.tours?.find(
			(tour: any) => tour.id === selectedTourId,
		);

		const minNumberofPax = tour?.minPax ?? 0;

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
				...(isRouteToRecommendationsPage && addOnEnabled
					? { isAddOnFlow: true }
					: {}),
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
				...(isRouteToRecommendationsPage && addOnEnabled
					? { isAddOnFlow: true }
					: {}),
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
			product?.flowType === BOOKING_FLOW_TYPE.SHARED_AIRPORT_TRANSFER ||
			product?.flowType === BOOKING_FLOW_TYPE.POINT_TO_POINT_TRANSPORT;

		const trackCartPageExperiment = () => {
			if (!crossSellEnabled && !addOnEnabled) return;

			const experimentName = getCartExperimentName(
				crossSellEnabled,
				addOnEnabled,
			);

			trackEvent({
				eventName: SELECT_PAGE.EXPERIMENT_VIEWED,
				[ANALYTICS_PROPERTIES.EXPERIMENT_NAME]: experimentName,
				[ANALYTICS_PROPERTIES.EXPERIMENT_VARIANT]:
					isRouteToRecommendationsPage
						? VARIANTS.TREATMENT
						: VARIANTS.CONTROL,
			});
		};

		const showPaxSelectionLevelBooster =
			doesCurrentTimeslotHaveLikelyToSellOutBooster({
				pricing,
				selectedDate,
				selectedTourId: String(selectedTourId),
				selectedTime,
			});

		const { shouldShowTicketsRemainingBooster, remaining } =
			doesCurrentTimeslotHaveTicketsRemainingBooster({
				pricing,
				selectedDate,
				selectedTourId: String(selectedTourId),
				selectedTime,
			});
		const inventory = getSelectedInventory(pricing, booking);

		const showPaxSelectionLevelTicketsRemainingBooster =
			shouldShowTicketsRemainingBooster &&
			inventory?.paxAvailability?.length === 1;
		const cookies = cookie.get();
		const hsid = cookies[COOKIE.SANDBOX_ID];

		const usingScarcityBoosters =
			getABTestingVariantBySandboxId(
				EXPERIMENT_NAMES.SCARCITY_BOOSTERS,
				hsid,
				true,
			) === VARIANTS.SHOW_SCARCITY_BOOSTERS &&
			shouldTriggerScarcityBoosterExperiment({ pricing, selectedDate });

		let maxPaxException = null;

		const priceProfile = getPriceProfile(pricing, booking);
		const profileType = priceProfile?.priceProfileType;
		const selectedPaxCount = Object.values(selectionMap ?? {}).reduce(
			(people, total) => (total as any) + (people as any),
			0,
		) as unknown as number;

		if (
			profileType === PROFILE_TYPE.PER_PERSON &&
			selectedPaxCount < Number(minNumberofPax) &&
			!isCombo
		)
			maxPaxException = strings.formatString(
				strings.MIN_PAX_ERROR,
				minNumberofPax,
			);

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
					<RenderOneOf
						positionalConditions={[
							Boolean(this.props.showInFullPage),
							Boolean(showInSwipesheet),
							!showInSwipesheet,
						]}
					>
						{this.renderContents()}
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
							headerStyles={
								(showPaxSelectionLevelBooster ||
									showPaxSelectionLevelTicketsRemainingBooster) &&
								usingScarcityBoosters
									? { marginBottom: 0 }
									: undefined
							}
						>
							{this.renderScarcityContent({
								usingScarcityBoosters,
								showPaxSelectionLevelTicketsRemainingBooster,
								showPaxSelectionLevelBooster,
								remaining,
							})}
							{this.renderContents()}
						</SlideUpPopup>
						<>
							{this.renderScarcityContent({
								usingScarcityBoosters,
								showPaxSelectionLevelTicketsRemainingBooster,
								showPaxSelectionLevelBooster,
								remaining,
							})}
							{this.renderContents()}
						</>
					</RenderOneOf>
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
							onTrackNextClicked={trackCartPageExperiment}
							shouldRenderRnplBanner
							shallowRoute={shallowRoute}
							maxPaxException={maxPaxException}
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
	const productFeatureFlags = getProductFeatureFlags(state, id);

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
		productFeatureFlags,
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
