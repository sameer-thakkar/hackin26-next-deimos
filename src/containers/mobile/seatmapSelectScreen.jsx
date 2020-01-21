/* Node modules */
import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
/* Utilities */
import StateUtils from 'Utils/stateUtils';
import Analytics from 'Utils/analytics';
import * as BookingFlowUtils from 'Utils/bookingFlowUtils';
/* Actions */
import { setBookingTime, setBookingTourId } from 'Actions/booking';
import { fetchPricing } from 'Thunks/pricing';
/* Components */
import LeftRightContent from 'Components/mobile/leftRightContent';
import BookingFlowTitle from 'Components/common/bookingFlowTitle';
import SingleDateBlock from '../common/singleDate';
import EmbedSvg from 'Components/core/common/embedSVG';
import TimeList from './timeList';
import PageLoader from 'Components/core/common/pageLoader';
import loaderUntilDeferred from 'Components/core/common/loaderUntilDeferred';
import asMobileServerPage from 'Server/mobile/asMobileServerPage';

import LSpan from 'Components/core/common/localizedTags/localizedSpan';
/* Container */
import DateList from './horizontalDateList';
import SeatmapBottomBar from './seatmapBottomBar';
/* Const */
import { strings } from 'Constants/strings';
import { BOOKING_FLOW_TYPE } from 'Constants/constants';

class seatmapSelectScreen extends React.PureComponent {
	static propTypes = {
		id: PropTypes.string.isRequired,
		product: PropTypes.object.isRequired,
		pricing: PropTypes.object.isRequired,
		booking: PropTypes.object.isRequired,
		preMountDispatch: PropTypes.func.isRequired,
		onMountDispatch: PropTypes.func.isRequired,
		onTimeListClose: PropTypes.func.isRequired,
		selectedTourId: PropTypes.number,
		inventoryStructure: PropTypes.string.isRequired,
		inventoryList: PropTypes.object.isRequired,
		sortedInventoryDates: PropTypes.object.isRequired,
		setBookingVariant: PropTypes.func.isRequired,
	};

	constructor(props) {
		super(props);
		const { id, preMountDispatch } = this.props;
		this.setDefaultVariant();
		preMountDispatch(id);
	}

	state = {
		isCalendarOpen: false,
		calendarComp: null,
		showLoader: false,
	};

	componentDidMount() {
		const { id, onMountDispatch } = this.props;
		Analytics.sendPageView({ pageType: Analytics.PageTypes.SELECT_SCREEN });
		onMountDispatch(id);
	}

	componentDidUpdate(prevProps) {
		const {
			booking: {
				selectedDate: prevSelectedDate,
				selectedTime: prevSelectedTime,
				selectedTourId: prevSelectedTourId,
			},
		} = prevProps;
		const {
			booking: { selectedDate, selectedTime, selectedTourId },
		} = this.props;
		if (
			selectedDate !== prevSelectedDate ||
			selectedTime !== prevSelectedTime
		) {
			this.setDefaultVariant();
			if (selectedTourId !== prevSelectedTourId) {
				this.sendAnalyticsEvent();
			}
		}
	}

	onTimeListClose = () => {
		this.props.onTimeListClose(this.props.id);
	};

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
		Analytics.trackEvent({
			eventName: 'Calendar Viewed',
			tourGroupId: id,
			calendarType: 'popup',
			flowType: BOOKING_FLOW_TYPE.SEATMAP,
		});
	};

	onCalendarClose = () => {
		this.setState({ isCalendarOpen: false });
	};

	setDefaultVariant() {
		// For page to function, need to set tourId if single variant product
		if (this.props.inventoryList.size > 0) {
			const firstDate = this.props.sortedInventoryDates.first();
			const { tourId } = this.props.inventoryList
				.filter(inv => inv.get('startDate') === firstDate)
				.first();
			this.props.setBookingVariant(this.props.id, tourId);
		}
	}

	getMoreDatesHTML = () => {
		const svg = (
			<EmbedSvg path={this.bookingFlowSvgs} symbolID='calendar-icon' />
		);
		return (
			<div className='more-dates-wrapper' onClick={this.onMoreDatesClick}>
				{svg}
				<a className='more-dates-text'>
					<LSpan>{strings.HORIZONTAL_DATE_LIST.MORE_DATES}</LSpan>
				</a>
			</div>
		);
	};

	getVariantTimeSectionHTML = () => {
		const { id, selectedTourId: selectedVariantId } = this.props;
		return (
			<div>
				<div className='p-b-20'>
					<TimeList
						id={id}
						variantId={selectedVariantId}
						isSeatmapFlow={true}
					/>
					<SeatmapBottomBar id={id} show={!!selectedVariantId} />
				</div>
			</div>
		);
	};

	getVariantTimeSectionTitle = () => {
		const { inventoryStructure } = this.props;
		if (BookingFlowUtils.isUnavailableProduct(inventoryStructure)) {
			return null;
		}
		return strings.VP_TITLE_SHOWTIME;
	};

	sendAnalyticsEvent = () => {
		const { booking } = this.props;
		const { id, selectedTime, selectedDate } = booking;
		if (selectedTime && selectedTime) {
			Analytics.trackEvent({
				eventName: 'Experience Selected',
				tourGroupId: id,
				date: selectedDate,
				time: selectedTime,
				seatFilterList: null,
				filters: null,
				flowType: BOOKING_FLOW_TYPE.SEATMAP,
			});
		}
	};

	bookingFlowSvgs = require('../../../static/svg/mobile/booking-page.svg');

	render() {
		const {
			calendarComp: BookingCalendar,
			isCalendarOpen,
			showLoader,
		} = this.state;
		const { inventoryStructure, id } = this.props;
		const isSingleDateProduct = BookingFlowUtils.isSingleDateProduct(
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
							title={this.getVariantTimeSectionTitle()}
						/>
					}
					className={'p-t-30 p-b-20 p-lr-20'}
				/>
				{this.getVariantTimeSectionHTML()}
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
	const id = ownProps.params.id;
	const product = StateUtils.getProduct(state, id);
	const pricing = StateUtils.getPricing(state, id);
	const booking = StateUtils.getBooking(state, id);
	const { inventoryStructure, inventoryList, sortedInventoryDates } = pricing;
	const { selectedTourId } = StateUtils.getBooking(state, id);
	return {
		id,
		product,
		pricing,
		booking,
		selectedTourId,
		inventoryStructure,
		inventoryList,
		sortedInventoryDates,
	};
};

const mapDispatchToProps = (dispatch, ownProps) => ({
	preMountDispatch(id) {
		dispatch(
			fetchPricing({
				productId: id,
				useSeatmapPrices: true,
				lang: ownProps.params.lang,
			}),
		);
	},
	onMountDispatch(id) {
		dispatch(
			fetchPricing({
				productId: id,
				useSeatmapPrices: true,
				lang: ownProps.params.lang,
			}),
		);
	},
	onTimeListClose(id) {
		dispatch(setBookingTourId({ id, tourId: null }));
		dispatch(setBookingTime({ id, time: null }));
	},
	setBookingVariant(id, variantId) {
		dispatch(setBookingTourId({ id, tourId: parseInt(variantId, 10) }));
	},
});

const fetchData = ({ store, params, req }) =>
	Promise.all([
		store.dispatch(
			fetchPricing({
				productId: params.id,
				useSeatmapPrices: true,
				lang: params.lang,
				req,
			}),
		),
	]);

const preRender = pageInfo => fetchData(pageInfo);

const serverPage = asMobileServerPage({
	preRender,
});

const seatmapSelectScreenPage = serverPage(
	connect(
		mapStateToProps,
		mapDispatchToProps,
	)(seatmapSelectScreen),
);
const DeferredPageComp = loaderUntilDeferred(
	seatmapSelectScreenPage,
	PageLoader,
);
export default DeferredPageComp;
