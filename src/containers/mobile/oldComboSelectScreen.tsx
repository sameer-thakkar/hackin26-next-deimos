import React, { useEffect, useLayoutEffect, useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import Router, { withRouter } from 'next/router';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import TourSelectionSummary from 'Containers/mobile/oldTourSelectionSummary';

import BookPageBanner from 'Components/common/bookPageBanner';
import { BrandLoader } from 'Components/common/brandLoader';
import Conditional from 'Components/common/conditional';
import { LiveInventoryModal } from 'Components/common/liveInventoryModal';
import TourDetailsSelection from 'Components/mobile/oldTourDetailsSelection';

import { useAppDispatch } from 'Hooks/useAppDispatch';
import { useAppSelector } from 'Hooks/useAppSelector';
import { useLiveInventoryPopup } from 'Hooks/useLiveInventoryPopup';
import { trackPageLoaded } from 'Utils/analytics';
import {
	getAnalyticsFlowType,
	getTourTimeFromInventory,
} from 'Utils/bookingFlowUtils';
import {
	getTourSelectionState,
	triggerSelectPageEvents,
} from 'Utils/bookingUtils';
import { getPaxSelectionDataByTourId } from 'Utils/checkoutMetadata';
import { checkIsLivePricingEnabled } from 'Utils/livePricingUtils';
import { getBookPageInstructions } from 'Utils/productUtils';
import {
	getBooking,
	getBookingTgids,
	getCheckoutMetadataById,
	getHost,
	getPricing,
	getProduct,
} from 'Utils/stateUtils';
import { removePageQuery } from 'Utils/urlUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { fetchCheckoutMetadata } from 'Thunks/checkoutMetadata';

import {
	ANALYTICS_FLOW_TYPE,
	COMBO_SUBSTEP,
	FLEXIBLE_START_TIME,
	PAGE_TYPE,
	QUERY_PARAM,
} from 'Constants/constants';

const PromoBanner = dynamic(() => import('Components/common/promoBanner'));

const ComboSelectScreenWrapper = styled.div`
	.instructions-banner {
		margin: 1rem 0 2rem;
		.markdown-container {
			margin-left: 0 !important;
			margin-right: 0 !important;
			width: 100%;
		}
	}
`;

const PromoBannerWrapper = styled.div`
	width: 100%;
	padding: 0 1rem;
`;

const TourSelections = styled.div`
	padding: 1.5rem 1rem 4.5rem;
`;

type ComboSelectScreenProps = {
	product?: any;
	pricing?: any;
	booking?: any;
	setTime: (...args: any[]) => any;
	host: string;
	startingStep?: number;
	startingSubstep?: string;
	onFetchCheckoutMetadata?: any;
	checkoutMetadata?: any;
};

const ComboSelectScreen = ({
	pricing,
	product,
	booking,
	startingStep,
	startingSubstep,
	onFetchCheckoutMetadata,
	checkoutMetadata,
}: ComboSelectScreenProps) => {
	const intl = useIntlAdapter();
	const [pageLoadTracked, setPageLoaded] = useState(false);
	const [currentStep, jumpToStep] = useState(startingStep || 1);
	const [currentSubstep, jumpToSubstep] = useState(
		startingSubstep || COMBO_SUBSTEP.DATE_TIME,
	);
	const [showPromoBanner, setShowPromoBanner] = useState(false);
	const [showLiveInventoryPopup, toggleLiveInventoryPopup] =
		useLiveInventoryPopup();

	useLayoutEffect(() => {
		const { navigateToStep } = Router.query;
		if (navigateToStep) jumpToStep(Number(navigateToStep));
	}, []);

	useEffect(() => {
		const { couponCode } = Router.query;

		setShowPromoBanner(!!couponCode);
		removePageQuery(QUERY_PARAM.EDIT_VARIANT_ID);
	}, []);

	useEffect(() => {
		if (!pricing || !product || !booking) return; // pageLoader condition.
		if (!pageLoadTracked) {
			trackPageLoaded({
				pageType: PAGE_TYPE.SELECT,
				'Flow Type': getAnalyticsFlowType(product),
			});
			setPageLoaded(true);
		}
	}, [pageLoadTracked, pricing, product, booking]);

	useEffect(() => {
		if (!pricing || !product) return;

		const { listingPrice, livePricingSupported } = product;

		if (!listingPrice) return;

		const { tours } = pricing;
		const toursCount = tours?.length;
		const { finalPrice, currencyCode } = listingPrice;
		const isLivePricingEnabled = checkIsLivePricingEnabled(
			PAGE_TYPE.BOOKING,
			livePricingSupported,
		);

		triggerSelectPageEvents({
			flowType: ANALYTICS_FLOW_TYPE.COMBO,
			finalPrice,
			currencyCode,
			toursCount,
			isLivePricingEnabled,
			id: product?.id,
		});
	}, [pricing, product]);

	const closePromoBanner = () => {
		setShowPromoBanner(false);
	};
	const onLiveInventoryModalClose = () => toggleLiveInventoryPopup(false);

	useEffect(() => {
		/* Dummy logic because we don't have the complete booking
		object at this step */
		// @ts-expect-error TS(7034): Variable 'checkoutMetadataRequestArray' implicitly... Remove this comment to see the full error message
		const checkoutMetadataRequestArray = [];
		const { tourIds = [] } = pricing;
		tourIds.forEach((tourId: any) => {
			const firstDate = Object.keys({
				...pricing.inventoryMapByTourDate[tourId],
			})?.[0];
			const startTime = getTourTimeFromInventory({
				pricing,
				tourId,
				selectedTourDate: firstDate,
				selectedTourTime: FLEXIBLE_START_TIME,
			});
			const tourSelections = {
				tourId: Number(tourId),
				date: firstDate,
				time: startTime,
			};
			checkoutMetadataRequestArray.push(tourSelections);
		});
		onFetchCheckoutMetadata({
			id,
			// @ts-expect-error TS(7005): Variable 'checkoutMetadataRequestArray' implicitly... Remove this comment to see the full error message
			requestArray: checkoutMetadataRequestArray,
		});
	}, [pricing]);

	if (!pricing || !product || !booking) {
		return <BrandLoader isLoading />;
	}

	const { id } = product;
	const { tourIds } = pricing;

	// early return if tour details section is not ready.
	if (!pricing?.sortedInventoryDatesByTour?.[tourIds?.[0]]?.length)
		return <BrandLoader isLoading />;

	const tourId = tourIds?.[currentStep - 1];
	const bookPageInstructions = getBookPageInstructions(product);
	const hasBookPageInstructions = !!bookPageInstructions;

	return (
		<>
			<ComboSelectScreenWrapper>
				<Conditional if={showPromoBanner}>
					<PromoBanner
						bannerNotification={intl.t('CPCD_PROMO_CODE_APPLIED')}
						isComboSelectScreen={true}
						onClickCloseBanner={closePromoBanner}
					/>
				</Conditional>
				{(currentStep === 1 || currentStep === startingStep) &&
					currentSubstep === COMBO_SUBSTEP.DATE_TIME &&
					hasBookPageInstructions && (
						<PromoBannerWrapper>
							<BookPageBanner
								shouldClampText
								markdown={bookPageInstructions}
								disableXMargin
							/>
						</PromoBannerWrapper>
					)}
				<TourSelectionSummary
					booking={booking}
					pricing={pricing}
					currentStep={currentStep}
					jumpToStep={jumpToStep}
					jumpToSubstep={jumpToSubstep}
				/>
				<TourSelections>
					<TourDetailsSelection
						id={id}
						tourId={tourId}
						pricing={pricing}
						booking={booking}
						selectionState={getTourSelectionState(booking, tourId)}
						isLastStep={tourIds.length === currentStep}
						currentStep={currentStep}
						jumpToStep={jumpToStep}
						currentSubstep={currentSubstep}
						jumpToSubstep={jumpToSubstep}
						tourIds={tourIds}
						paxSelectionInfo={getPaxSelectionDataByTourId({
							checkoutMetadata,
							tourId,
						})}
					/>
				</TourSelections>
			</ComboSelectScreenWrapper>
			<Conditional if={showLiveInventoryPopup}>
				<LiveInventoryModal
					isMobile
					onClick={onLiveInventoryModalClose}
					onClose={onLiveInventoryModalClose}
				/>
			</Conditional>
		</>
	);
};

const mapDispatchToProps = {
	onFetchCheckoutMetadata: fetchCheckoutMetadata,
};

const mapStateToProps = (state: any, ownProps: any) => {
	const { id: routeId } = ownProps.router.query;
	const id = ownProps.id ?? routeId ?? getBookingTgids(state)?.[0];

	return {
		pricing: getPricing(state, id),
		product: getProduct(state, id),
		booking: getBooking(state, id),
		host: getHost(state),
		checkoutMetadata: getCheckoutMetadataById({ state, id }),
	};
};

const ConnectedComboSelectScreen = (ownProps: any) => {
	const stateProps = useAppSelector((state: any) =>
		mapStateToProps(state, ownProps),
	);
	const dispatch = useAppDispatch();
	const dispatchProps = useMemo(() => {
		const bound: any = {};
		for (const key of Object.keys(mapDispatchToProps)) {
			bound[key] = (...args: any[]) =>
				dispatch((mapDispatchToProps as any)[key](...args));
		}
		return bound;
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [dispatch]);
	return (
		<ComboSelectScreen {...ownProps} {...stateProps} {...dispatchProps} />
	);
};

const ComboSelectPage = withRouter(ConnectedComboSelectScreen);

export default ComboSelectPage;
