import React from 'react';
import { withRouter } from 'next/router';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { getBooking, getPricing, getProduct } from 'Utils/stateUtils';
import { trackEvent, trackPageView } from 'Utils/analytics';
import {
	setBookingTime,
	setBookingTourId,
	setBookingVariantId,
} from 'Actions/booking';
import { fetchPricing } from 'Thunks/pricing';
import LeftRightContent from 'Components/mobile/leftRightContent';
import BookingFlowTitle from 'Components/common/bookingFlowTitle';
import SingleDateBlock from 'Containers/common/singleDate';
import TimeList from './timeList';
import PageLoader from 'Components/common/pageLoader';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import DateList from './horizontalDateList';
import SeatmapBottomBar from './seatmapBottomBar';
import { strings } from 'Constants/strings';
import { BOOKING_FLOW_TYPE, PAGE_TYPE } from 'Constants/constants';
import {
	getAnalyticsFlowType,
	isSingleDateProduct as isSingleDateProductFromBookingUtils,
	isUnavailableProduct,
} from 'Utils/bookingFlowUtils';

import { CalendarIconSvg } from 'Assets/svg/mobile/bookingPage';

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
		inventoryList: PropTypes.object.isRequired,
		sortedInventoryDates: PropTypes.object.isRequired,
		tourMap: PropTypes.object.isRequired,
		setBookingTour: PropTypes.func.isRequired,
		setBookingVariant: PropTypes.func.isRequired,
	};

	constructor(props) {
		super(props);
		const { id, preMountDispatch } = this.props;
		this.setDefaultTour();
		preMountDispatch(id);
	}

	state = {
		isCalendarOpen: false,
		calendarComp: null,
		showLoader: false,
	};

	componentDidMount() {
		const { id, onMountDispatch, pricing } = this.props;
		onMountDispatch(id);
		const flowType = getAnalyticsFlowType(pricing);
		trackPageView({
			pageType: PAGE_TYPE.SELECT,
			'Flow Type': flowType,
		});
	}

	onMoreDatesClick = () => {
		const { id } = this.props;
		this.setState({ showLoader: true });
		import(
			/* webpackChunkName: 'MobileBookingCalendar' */ './moreDatesPopup'
		).then(component => {
			this.setState({
				isCalendarOpen: true,
				calendarComp: component.default,
				showLoader: false,
			});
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
			inventoryList,
			sortedInventoryDates,
			setBookingTour,
			setBookingVariant,
		} = this.props;
		// For page to function, need to set tourId if single tour product
		if (inventoryList.size > 0) {
			const firstDate = sortedInventoryDates.first();
			const { tourId } = inventoryList
				.filter(inv => inv.get('startDate') === firstDate)
				.first();
			const tour = tourMap.getIn([String(tourId), 0]);
			const variantId = tour?.get('variantId');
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
		const {
			calendarComp: BookingCalendar,
			isCalendarOpen,
			showLoader,
		} = this.state;
		const { inventoryStructure, id } = this.props;
		const isSingleDateProduct = isSingleDateProductFromBookingUtils(
			inventoryStructure,
		);
		return (
			<div className='select-screen-page-wrapper m-b-50'>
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
					right={isSingleDateProduct ? null : this.getMoreDatesHTML()}
					className={'p-t-30 p-b-20 p-lr-20'}
				/>
				{!isSingleDateProduct ? (
					<DateList
						id={id}
						onClickMoreDates={this.onMoreDatesClick}
						isCalendarOpen={isCalendarOpen}
						isSeatMap={true}
						inventoryStructure={inventoryStructure}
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
				{isCalendarOpen && BookingCalendar ? (
					<BookingCalendar id={id} onClose={this.onCalendarClose} />
				) : null}
				{showLoader && !isCalendarOpen ? (
					<PageLoader className={'more-date-loader'} />
				) : null}
			</div>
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
		inventoryList,
		sortedInventoryDates,
		tourMap,
	} = pricing;
	const { selectedTourId } = getBooking(state, id);
	return {
		id,
		product,
		pricing,
		booking,
		selectedTourId,
		inventoryStructure,
		inventoryList,
		tourMap,
		sortedInventoryDates,
	};
};

const mapDispatchToProps = (dispatch, ownProps) => ({
	preMountDispatch(id) {
		dispatch(
			fetchPricing({
				productId: id,
				useSeatmapPrices: true,
				lang: ownProps.router.query.lang,
			}),
		);
	},
	onMountDispatch(id) {
		dispatch(
			fetchPricing({
				productId: id,
				useSeatmapPrices: true,
				lang: ownProps.router.query.lang,
			}),
		);
	},
	onTimeListClose(id) {
		dispatch(setBookingTourId({ id, tourId: null }));
		dispatch(setBookingVariantId({ id, variantId: null }));
		dispatch(setBookingTime({ id, time: null }));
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
