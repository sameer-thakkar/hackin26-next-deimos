import React from 'react';
import PropTypes from 'prop-types';
import styled from 'styled-components';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';
import { getBooking, getHost, getPricing, getProduct } from 'Utils/stateUtils';
import PageLoader from 'Components/common/pageLoader';
import TourDetailsSelection from 'Components/desktop/tourDetailsSelection';
import BookingFlowHeader from 'Containers/desktop/bookingFlowHeader';
import { getTourSelectionState } from 'Utils/bookingUtils';
import { removePageQuery } from 'Utils/urlUtils';
import { QUERY_PARAM } from 'Constants/constants';

const ComboSelectScreenWrapper = styled.div``;

const TourSelections = styled.div`
	margin: 4.8rem 0 6rem;
`;

const ComboSelectScreen = ({ pricing, product, booking, startingStep }) => {
	const [currentStep, jumpToStep] = React.useState(startingStep || 1);

	React.useEffect(() => {
		removePageQuery(QUERY_PARAM.EDIT_VARIANT_ID);
	}, []);

	if (!pricing || !product || !booking) {
		return <PageLoader />;
	}

	const { id } = product;
	const { tourIds } = pricing;

	// early return if tour details section is not ready.
	if (
		!pricing?.getIn(['sortedInventoryDatesByTour', tourIds?.first()])
			?.length
	)
		return <PageLoader />;

	const tourLevelSelections = tourIds.map((tourId, index) => (
		<TourDetailsSelection
			id={id}
			tourId={tourId}
			key={tourId}
			pricing={pricing}
			selectionState={getTourSelectionState(booking, tourId)}
			index={index}
			currentStep={currentStep}
			jumpToStep={jumpToStep}
		/>
	));

	return (
		<ComboSelectScreenWrapper>
			<BookingFlowHeader />
			<TourSelections>{tourLevelSelections}</TourSelections>
		</ComboSelectScreenWrapper>
	);
};

ComboSelectScreen.propTypes = {
	product: PropTypes.object,
	pricing: PropTypes.object,
	booking: PropTypes.object,
	setTime: PropTypes.func.isRequired,
	host: PropTypes.string.isRequired,
	startingStep: PropTypes.number.isRequired,
};

const mapStateToProps = (state, ownProps) => ({
	pricing: getPricing(state, ownProps.router.query.id),
	product: getProduct(state, ownProps.router.query.id),
	booking: getBooking(state, ownProps.router.query.id),
	host: getHost(state),
});

const ComboSelectPage = withRouter(connect(mapStateToProps)(ComboSelectScreen));

export default ComboSelectPage;
