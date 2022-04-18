import React from 'react';
import { withRouter } from 'next/router';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import styled from 'styled-components';
import {
	getBooking,
	getPriceFetchingStatus,
	getPricing,
	getProduct,
} from 'Utils/stateUtils';
import { trackEvent, trackPageView } from 'Utils/analytics';
import {
	setBookingTime,
	setBookingTourId,
	setBookingVariantId,
} from 'Actions/booking';
import LeftRightContent from 'Components/mobile/leftRightContent';
import BookingFlowTitle from 'Components/common/bookingFlowTitle';
import SingleDateBlock from 'Containers/common/singleDate';
import TimeList from './timeList';
import PageLoader from 'Components/common/pageLoader';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import DateList from 'Containers/common/horizontalDateList';
import SeatmapBottomBar from './seatmapBottomBar';
import BookPageBanner from 'Components/common/bookPageBanner';
import { strings } from 'Constants/strings';
import { BOOKING_FLOW_TYPE, PAGE_TYPE } from 'Constants/constants';
import {
	getAnalyticsFlowType,
	isSingleDateProduct as isSingleDateProductFromBookingUtils,
	isUnavailableProduct,
} from 'Utils/bookingFlowUtils';
import { getBookPageInstructions } from 'Utils/productUtils';
import { CalendarIconSvg } from 'Assets/svg/mobile/bookingPage';

const SelectScreenPageWrapper = styled.div`
	.instructions-banner {
		margin: 1.6rem 0 0.2rem;
	}
`;

class SeatmapSelectScreen extends React.Component {
	static propTypes = {
		id: PropTypes.string.isRequired,
		product: PropTypes.object.isRequired,
		pricing: PropTypes.object.isRequired,
		booking: PropTypes.object.isRequired,
		onMountDispatch: PropTypes.func.isRequired,
		onTimeListClose: PropTypes.func.isRequired,
		selectedTourId: PropTypes.number,
		inventoryStructure: PropTypes.string.isRequired,
		availabilities: PropTypes.object.isRequired,
		sortedInventoryDates: PropTypes.object.isRequired,
		tourMap: PropTypes.object.isRequired,
		setBookingTour: PropTypes.func.isRequired,
		setBookingVariant: PropTypes.func.isRequired,
	};

	constructor(props) {
		super(props);
		this.setDefaultTour();
	}

	state = {
		isCalendarOpen: false,
		calendarComp: null,
		showLoader: false,
	};

	componentDidMount() {
		const { pricing } = this.props;
		const flowType = getAnalyticsFlowType(pricing);
		trackPageView({
			pageType: PAGE_TYPE.SELECT,
			'Flow Type': flowType,
		});
	}

	onMoreDatesClick = () => {
		const { id } = this.props;
		this.setState({
			isCalendarOpen: true,
			showLoader: false,
		});
		trackEvent({
			eventName: 'Calendar Viewed',
			'Tour Group ID': id,
			'Calendar Type': 'popup',
			'Flow Type': BOOKING_FLOW_TYPE.SEATMAP,
		});
	};

	onCalendarClose = () => {
		this.setState({ isCalendarOpen: false });
	};

	setDefaultTour = () => {
		const {
			id,
			tourMap,
			availabilities,
			sortedInventoryDates,
			setBookingTour,
			setBookingVariant,
		} = this.props;
		// For page to function, need to set tourId if single tour product
		if (availabilities.length > 0) {
			const firstDate = sortedInventoryDates?.[0];
			const { tourId } = availabilities.find(
				inv => inv?.startDate === firstDate,
			);
			const tour = tourMap?.[String(tourId)]?.[0];
			const variantId = tour?.variantId;
			setBookingTour(id, tourId);
			setBookingVariant({ id, variantId });
		}
	};

	getMoreDatesHTML = () => {
		const svg = <CalendarIconSvg />;
		return (
			<div className='more-dates-wrapper' onClick={this.onMoreDatesClick}>
				{svg}
				<a className='more-dates-text'>
					<LSpan>{strings.HORIZONTAL_DATE_LIST.MORE_DATES}</LSpan>
				</a>
			</div>
		);
	};

	getTourTimeSectionHTML = () => {
		const { id, selectedTourId: selectedTourId } = this.props;
		return (
			<div>
				<div>
					<TimeList
						id={id}
						tourId={selectedTourId}
						isSeatmapFlow={true}
					/>
					<SeatmapBottomBar id={id} show={!!selectedTourId} />
				</div>
			</div>
		);
	};

	getTourTimeSectionTitle = () => {
		const { inventoryStructure } = this.props;
		if (isUnavailableProduct(inventoryStructure)) {
			return null;
		}
		return strings.VP_TITLE_SHOWTIME;
	};

	render() {
		const { isCalendarOpen, showLoader } = this.state;
		const {
			inventoryStructure,
			id,
			isPriceFetchInProgress,
			product,
		} = this.props;
		const isSingleDateProduct = isSingleDateProductFromBookingUtils(
			inventoryStructure,
		);
		const bookPageInstructions = getBookPageInstructions(product);
		const hasBookPageInstructions = !!bookPageInstructions;

		if (isPriceFetchInProgress) return <PageLoader />;

		return (
			<SelectScreenPageWrapper className='select-screen-page-wrapper m-b-50'>
				{hasBookPageInstructions && (
					<BookPageBanner markdown={bookPageInstructions} />
				)}
				<LeftRightContent
					left={
						<BookingFlowTitle
							title={
								isSingleDateProduct
									? strings.VP_TITLE_DATE
									: strings.VP_TITLE_SELECT_DATE
							}
						/>
					}
					className={'p-t-30 p-b-20 p-lr-20'}
				/>
				{!isSingleDateProduct ? (
					<DateList
						id={id}
						onClickMoreDates={this.onMoreDatesClick}
						isCalendarOpen={isCalendarOpen}
						isSeatMap
						inventoryStructure={inventoryStructure}
						onClose={this.onCalendarClose}
					/>
				) : (
					<SingleDateBlock id={id} />
				)}
				<LeftRightContent
					left={
						<BookingFlowTitle
							title={this.getTourTimeSectionTitle()}
						/>
					}
					className={'p-t-30 p-b-20 p-lr-20'}
				/>
				{this.getTourTimeSectionHTML()}
				{showLoader && !isCalendarOpen ? (
					<PageLoader className={'more-date-loader'} />
				) : null}
			</SelectScreenPageWrapper>
		);
	}
}

const mapStateToProps = (state, ownProps) => {
	const { id } = ownProps.router.query;
	const product = getProduct(state, id);
	const pricing = getPricing(state, id);
	const booking = getBooking(state, id);
	const {
		inventoryStructure,
		availabilities,
		sortedInventoryDates,
		tourMap,
	} = pricing;
	const { selectedTourId } = getBooking(state, id);
	const isPriceFetchInProgress = getPriceFetchingStatus(state, id);
	return {
		id,
		product,
		pricing,
		booking,
		selectedTourId,
		inventoryStructure,
		availabilities,
		tourMap,
		sortedInventoryDates,
		isPriceFetchInProgress,
	};
};

const mapDispatchToProps = dispatch => ({
	onTimeListClose(id) {
		dispatch(setBookingTourId({ id, tourId: null }));
		dispatch(setBookingVariantId({ id, variantId: null }));
		dispatch(setBookingTime({ id, time: null, defaultSelection: true }));
	},
	setBookingTour(id, tourId) {
		dispatch(setBookingTourId({ id, tourId: parseInt(tourId, 10) }));
	},
	setBookingVariant({ id, variantId }) {
		dispatch(setBookingVariantId({ id, variantId: Number(variantId) }));
	},
});

const SeatmapSelectPage = connect(
	mapStateToProps,
	mapDispatchToProps,
)(SeatmapSelectScreen);

export default withRouter(SeatmapSelectPage);
