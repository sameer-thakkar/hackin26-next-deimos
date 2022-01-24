import React from 'react';
import PropTypes from 'prop-types';
import styled from 'styled-components';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';
import { getBooking, getHost, getPricing, getProduct } from 'Utils/stateUtils';
import PageLoader from 'Components/common/pageLoader';
import {
	getTourSelectionState,
	triggerSelectPageEvents,
} from 'Utils/bookingUtils';
import TourSelectionSummary from 'Containers/mobile/oldTourSelectionSummary';
import TourDetailsSelection from 'Components/mobile/oldTourDetailsSelection';
import { removePageQuery } from 'Utils/urlUtils';
import { COMBO_SUBSTEP, QUERY_PARAM } from 'Constants/constants';
import { getAnalyticsFlowType } from 'Utils/bookingFlowUtils';

const ComboSelectScreenWrapper = styled.div``;

const TourSelections = styled.div`
	padding: 2.4rem 2.4rem 7.2rem;
`;

const ComboSelectScreen = ({
	pricing,
	product,
	booking,
	startingStep,
	startingSubstep,
}) => {
	const [currentStep, jumpToStep] = React.useState(startingStep || 1);
	const [currentSubstep, jumpToSubstep] = React.useState(
		startingSubstep || COMBO_SUBSTEP.DATE_TIME,
	);

	React.useEffect(() => {
		removePageQuery(QUERY_PARAM.EDIT_VARIANT_ID);
	}, []);

	React.useEffect(() => {
		if (!pricing || !product) return;

		const { listingPrice } = product;

		if (!listingPrice) return;

		const { tours } = pricing;
		const toursCount = tours?.length;
		const { finalPrice, currencyCode } = listingPrice;
		const flowType = getAnalyticsFlowType(pricing);

		triggerSelectPageEvents({
			flowType,
			finalPrice,
			currencyCode,
			toursCount,
		});
	}, [pricing, product]);

	if (!pricing || !product || !booking) {
		return <PageLoader />;
	}

	const { id } = product;
	const { tourIds } = pricing;

	// early return if tour details section is not ready.
	if (!pricing?.sortedInventoryDatesByTour?.[tourIds?.[0]]?.length)
		return <PageLoader />;

	const tourId = tourIds?.[currentStep - 1];

	return (
		<ComboSelectScreenWrapper>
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

const mapStateToProps = (state, ownProps) => ({
	pricing: getPricing(state, ownProps.router.query.id),
	product: getProduct(state, ownProps.router.query.id),
	booking: getBooking(state, ownProps.router.query.id),
	host: getHost(state),
});

const ComboSelectPage = withRouter(connect(mapStateToProps)(ComboSelectScreen));

export default ComboSelectPage;
