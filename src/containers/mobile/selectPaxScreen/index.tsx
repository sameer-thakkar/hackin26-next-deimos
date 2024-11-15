import React, { useCallback, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useRouter } from 'next/router';

import Text from '@headout/aer/src/atoms/TextBlock';

import BottomBar from 'Containers/mobile/bottomBar';
import GroupSelection from 'Containers/mobile/groupSelection';
import PersonSelection from 'Containers/mobile/personSelection';

import BookPageBanner from 'Components/common/bookPageBanner';
import Conditional from 'Components/common/conditional';
import LivePriceDisclaimer from 'Components/common/livePriceDisclaimer';
import NewBookPageBanner from 'Components/common/newBookPageBanner';
import RenderOneOf from 'Components/common/renderOneOf';
import BookingFlowHeader from 'Components/mobile/bookingFlowHeader';
import CustomHeader from 'Components/mobile/customHeader';
import SlideUpPopup from 'Components/mobile/slideUpPopup';

import { LightningSvg } from 'Assets/svg/desktop/lightning';
import { RightArrowSvg } from 'Assets/svg/product';

import { trackEvent, trackMwebDrawer } from 'Utils/analytics';
import {
	bookingFlowReplace,
	getAnalyticsFlowType,
	getCheckoutMetadataRequestObject,
	getCurrentBookingStage,
} from 'Utils/bookingFlowUtils';
import { getPriceProfile, getSelectedInventory } from 'Utils/bookingUtils';
import { getCurrency } from 'Utils/breakupUtils';
import { getPaxSelectionDataByTourId } from 'Utils/checkoutMetadata';
import { getCartExperimentName } from 'Utils/crossSell/baseUtils';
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
	getSelectionMap,
} from 'Utils/stateUtils';
import { getLocationObjectFromRouter } from 'Utils/urlUtils';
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
} from 'Constants/constants';
import { EXPERIMENT_NAMES, VARIANTS } from 'Constants/experiments';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

import {
	PaxSelectionHeading,
	PaxSelectionWrapper,
	RemainingPaxCount,
	SelectPaxScreenWrapper,
} from './styles';
import useRouteFinder from './useRouteFinder';

interface ISelectPaxPageProps {
	params?: {
		lang?: string;
		couponCode?: string;
	};
	isOpenDated?: boolean;
	disableBottomBar?: boolean;
	isRouteToRecommendationsPage?: boolean;
	shouldShowRemainingAvailabilityText?: boolean;
	showInFullPage?: boolean;
	isCombo?: boolean;
	mbName?: string;
	isInFullPage?: boolean;
}

const SelectPaxPage: React.FC<ISelectPaxPageProps> = ({
	params,
	isOpenDated,
	disableBottomBar,
	isRouteToRecommendationsPage,
	shouldShowRemainingAvailabilityText = true,
	showInFullPage,
	isCombo = false,
	mbName,
	isInFullPage = false,
}) => {
	const router = useRouter();
	const dispatch = useDispatch();

	const { lang, couponCode } = params ?? {};
	const { id } = router.query as any;
	const location = getLocationObjectFromRouter(
		router.query,
		router.pathname,
		router.asPath,
	);

	const {
		product,
		pricing,
		booking,
		selectionMap,
		groupSize,
		host,
		breakup,
		checkoutMetadata,
		hsid,
		productFeatureFlags,
	} = useSelector((state: any) => ({
		product: getProduct(state, id),
		pricing: getPricing(state, id),
		booking: getBooking(state, id),
		selectionMap: getSelectionMap(state, id),
		groupSize: getGroupSize(state, id),
		host: getHost(state),
		breakup: getBreakup(state),
		checkoutMetadata: getCheckoutMetadataById({ state, id }),
		hsid: getSandboxID(state),
		domainConfig: getDomainConfig(state),
		productFeatureFlags: getProductFeatureFlags(state, id),
	}));

	const { selectedDate, selectedTime, selectedTourId, instantCheckout } =
		booking;

	const priceProfile = getPriceProfile(pricing, booking);
	const profileType = priceProfile?.priceProfileType;
	const currencyCode = getCurrency(breakup)?.code;
	const paxSelectionInfo = getPaxSelectionDataByTourId({
		checkoutMetadata,
		tourId: selectedTourId,
	});
	const { crossSellEnabled, addOnEnabled } = productFeatureFlags ?? {};

	const hasPaxSelectionInfo = !!paxSelectionInfo;
	const isSharedAirportTransferFlow =
		product?.flowType === BOOKING_FLOW_TYPE.SHARED_AIRPORT_TRANSFER;

	const { nextRoute, nextUrl, onPaxSelectionClose } = useRouteFinder({
		lang,
		booking,
		couponCode,
		isRouteToRecommendationsPage,
		id,
		currencyCode,
		isOpenDated,
		mbName,
		addOnEnabled,
	});

	const sendAnalyticsEvent = useCallback(() => {
		const isMultiVariant = hasMultipleAvailableVariants(product);
		const flowType = isMultiVariant
			? TOUR_FLOW_TYPE.MULTI_TOUR_FLOW
			: TOUR_FLOW_TYPE.SINGLE_TOUR_FLOW;

		if (!showInFullPage) {
			trackMwebDrawer({
				isOpen: true,
				type: MWEB_DRAWER_TYPES.PAX_DRAWER,
				flowType: getAnalyticsFlowType(product),
				tgid: id,
			});
		}

		trackEvent({
			eventName: 'Pax Viewed',
			'Tour Group ID': id,
			date: selectedDate,
			time: selectedTime,
			tourId: selectedTourId,
			'Flow Type': flowType,
		});
	}, [
		product,
		showInFullPage,
		id,
		selectedDate,
		selectedTime,
		selectedTourId,
	]);

	const getPaxError = useCallback(() => {
		let paxError = '';
		if (getCustomerCount({ selectionMap, groupSize }) < 1) {
			paxError = strings.CP_VALIDATION_TEXT.SINGULAR;
		}
		return paxError;
	}, [selectionMap, groupSize]);

	useEffect(() => {
		if (!id) return;
		if (!selectedDate || !selectedTime || !selectedTourId) {
			bookingFlowReplace({ id, lang, stage: BOOKING_FLOW_STAGE.SELECT });
		}

		sendAnalyticsEvent();

		const checkoutMetadataRequestObject = getCheckoutMetadataRequestObject({
			booking,
			pricing,
		});
		dispatch(fetchCheckoutMetadata({ ...checkoutMetadataRequestObject }));

		if (validateAllSelections({ booking, pricing })) {
			if (
				(booking?.selectionMap &&
					Object?.keys(booking?.selectionMap)?.length) ||
				booking?.groupSize
			) {
				dispatch(
					fetchBreakup({
						id,
						booking,
						pricing,
						applyingPromo: false,
					}),
				);
			}
		}
	}, [id]);

	useEffect(() => {
		if (
			validateAllSelections({ booking, pricing }) &&
			booking &&
			pricing &&
			id &&
			(selectionMap || groupSize)
		) {
			dispatch(
				fetchBreakup({ id, booking, pricing, applyingPromo: false }),
			);
		}
	}, [pricing, selectionMap, groupSize, id]);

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

	const renderContents = useCallback(() => {
		const stage = getCurrentBookingStage(location);
		const { name: headerTitle, livePricingSupported } = product;
		const inventory = getSelectedInventory(pricing, booking);
		const { paxAvailability } = inventory || {};

		const isLivePricingEnabled = checkIsLivePricingEnabled(
			PAGE_TYPE.CHECKOUT,
			livePricingSupported,
		);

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
						<CustomHeader
							onSVGClick={onPaxSelectionClose}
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
						<RenderOneOf
							positionalConditions={[
								profileType === PROFILE_TYPE.PER_PERSON,
								profileType !== PROFILE_TYPE.PER_PERSON,
							]}
						>
							{/* @ts-expect-error TS(2769): No overload matches this call. */}
							<PersonSelection isCombo={isCombo} />
							<GroupSelection />
						</RenderOneOf>
					</div>
				</SelectPaxScreenWrapper>
			</>
		);
	}, [
		location,
		product,
		pricing,
		booking,
		paxSelectionInfo,
		shouldShowRemainingAvailabilityText,
		instantCheckout,
		onPaxSelectionClose,
		isInFullPage,
		isCombo,
		breakup,
		profileType,
		host,
	]);

	if (!selectedDate || !selectedTime) {
		return null;
	}

	return (
		<>
			<Conditional if={!!paxSelectionInfo && booking?.isExperimentalFlow}>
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
					positionalConditions={[showInFullPage, !showInFullPage]}
				>
					renderContents()
					<SlideUpPopup
						visible={true}
						heading={strings.CP_SELECT_NUMBER_OF_TIX}
						onClose={onPaxSelectionClose}
						headerPaddingBottom={
							hasPaxSelectionInfo || isSharedAirportTransferFlow
								? 1
								: 0.5
						}
						showCloseButton={!isOpenDated}
					>
						{renderContents()}
					</SlideUpPopup>
				</RenderOneOf>
				<Conditional if={!disableBottomBar}>
					<BottomBar
						id={id}
						show={!!selectedTourId}
						nextRoute={nextRoute}
						nextUrl={nextUrl}
						replaceUrl={true}
						instantCheckout={instantCheckout}
						error={getPaxError()}
						drawerType={MWEB_DRAWER_TYPES.PAX_DRAWER}
						deactivateNextButton={
							getCustomerCount({ selectionMap, groupSize }) < 1
						}
						isOpenDated={isOpenDated}
						selectSubStage={BOOKING_FLOW_SUBSTAGE.PAX}
						tourId={selectedTourId}
						isPaxStage
						onTrackNextClicked={trackCartPageExperiment}
					/>
				</Conditional>
			</PaxSelectionWrapper>
		</>
	);
};

export default SelectPaxPage;
