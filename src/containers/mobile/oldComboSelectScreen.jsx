import React, { useEffect } from 'react';
import PropTypes from 'prop-types';
import styled from 'styled-components';
import { connect } from 'react-redux';
import Router, { withRouter } from 'next/router';
import dynamic from 'next/dynamic';
import {
	getBooking,
	getCheckoutMetadataById,
	getHost,
	getPricing,
	getProduct,
} from 'Utils/stateUtils';
import PageLoader from 'Components/common/pageLoader';
import {
	getTourSelectionState,
	triggerSelectPageEvents,
} from 'Utils/bookingUtils';
import TourSelectionSummary from 'Containers/mobile/oldTourSelectionSummary';
import TourDetailsSelection from 'Components/mobile/oldTourDetailsSelection';
import BookPageBanner from 'Components/common/bookPageBanner';
import { getBookPageInstructions } from 'Utils/productUtils';
import { removePageQuery } from 'Utils/urlUtils';
import {
	ANALYTICS_FLOW_TYPE,
	COMBO_SUBSTEP,
	FLEXIBLE_START_TIME,
	PAGE_TYPE,
	QUERY_PARAM,
} from 'Constants/constants';
import { strings } from 'Constants/strings';
import Conditional from 'Components/common/conditional';
import { trackPageLoaded } from 'Utils/analytics';
import { getAnalyticsFlowType } from 'Utils/bookingFlowUtils';
import { getPaxSelectionDataByTourId } from 'Utils/checkoutMetadata';
import { getTourTimeFromInventory } from 'Utils/checkoutScreenUtils';
import { fetchCheckoutMetadata } from 'Thunks/checkoutMetadata';

const PromoBanner = dynamic(() => import('Components/common/promoBanner'));

const ComboSelectScreenWrapper = styled.div`
	.instructions-banner {
		margin: 1.6rem 0 3.2rem;
	}
`;

const TourSelections = styled.div`
	padding: 2.4rem 2.4rem 7.2rem;
`;

const ComboSelectScreen = ({
	pricing,
	product,
	booking,
	startingStep,
	startingSubstep,
	onFetchCheckoutMetadata,
	checkoutMetadata,
}) => {
	const [pageLoadTracked, setPageLoaded] = React.useState(false);
	const [currentStep, jumpToStep] = React.useState(startingStep || 1);
	const [currentSubstep, jumpToSubstep] = React.useState(
		startingSubstep || COMBO_SUBSTEP.DATE_TIME,
	);
	const [showPromoBanner, setShowPromoBanner] = React.useState(false);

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
				'Flow Type': getAnalyticsFlowType(pricing),
			});
			setPageLoaded(true);
		}
	}, [pageLoadTracked, pricing, product, booking]);

	useEffect(() => {
		if (!pricing || !product) return;

		const { listingPrice } = product;

		if (!listingPrice) return;

		const { tours } = pricing;
		const toursCount = tours?.length;
		const { finalPrice, currencyCode } = listingPrice;

		triggerSelectPageEvents({
			flowType: ANALYTICS_FLOW_TYPE.COMBO,
			finalPrice,
			currencyCode,
			toursCount,
		});
	}, [pricing, product]);

	const closePromoBanner = () => {
		setShowPromoBanner(false);
	};

	useEffect(() => {
		/* Dummy logic because we don't have the complete booking
		object at this step */
		const checkoutMetadataRequestArray = [];
		const { tourIds = [] } = pricing;
		tourIds.forEach(tourId => {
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
			requestArray: checkoutMetadataRequestArray,
		});
	}, [pricing]);

	if (!pricing || !product || !booking) {
		return <PageLoader />;
	}

	const { id } = product;
	const { tourIds } = pricing;

	// early return if tour details section is not ready.
	if (!pricing?.sortedInventoryDatesByTour?.[tourIds?.[0]]?.length)
		return <PageLoader />;

	const tourId = tourIds?.[currentStep - 1];
	const bookPageInstructions = getBookPageInstructions(product);
	const hasBookPageInstructions = !!bookPageInstructions;

	return (
		<ComboSelectScreenWrapper>
			<Conditional if={showPromoBanner}>
				<PromoBanner
					bannerNotification={strings.CPCD_PROMO_CODE_APPLIED}
					isComboSelectScreen={true}
					onClickCloseBanner={closePromoBanner}
				/>
			</Conditional>
			{(currentStep === 1 || currentStep === startingStep) &&
				currentSubstep === COMBO_SUBSTEP.DATE_TIME &&
				hasBookPageInstructions && (
					<BookPageBanner
						shouldClampText
						markdown={bookPageInstructions}
					/>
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
					selectionState={getTourSelectionState(booking, tourId)}
					isLastStep={tourIds.length === currentStep}
					currentStep={currentStep}
					jumpToStep={jumpToStep}
					currentSubstep={currentSubstep}
					jumpToSubstep={jumpToSubstep}
					paxSelectionInfo={getPaxSelectionDataByTourId({
						checkoutMetadata,
						tourId,
					})}
				/>
			</TourSelections>
		</ComboSelectScreenWrapper>
	);
};

ComboSelectScreen.propTypes = {
	product: PropTypes.object,
	pricing: PropTypes.object,
	booking: PropTypes.object,
	setTime: PropTypes.func.isRequired,
	host: PropTypes.string.isRequired,
	startingStep: PropTypes.number,
	startingSubstep: PropTypes.string,
};

const mapDispatchToProps = {
	onFetchCheckoutMetadata: fetchCheckoutMetadata,
};

const mapStateToProps = (state, ownProps) => {
	const { id } = ownProps.router.query;

	return {
		pricing: getPricing(state, id),
		product: getProduct(state, id),
		booking: getBooking(state, id),
		host: getHost(state),
		checkoutMetadata: getCheckoutMetadataById({ state, id }),
	};
};

const ComboSelectPage = withRouter(
	connect(mapStateToProps, mapDispatchToProps)(ComboSelectScreen),
);

export default ComboSelectPage;
