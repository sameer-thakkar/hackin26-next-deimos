import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { withRouter } from 'react-router';
import StateUtils from 'Utils/stateUtils';
import Analytics from 'Utils/analytics';
import ProductUtils from 'Utils/productUtils';
import * as BookingFlowUtils from 'Utils/bookingFlowUtils';
import { getBookingFlowUrl } from 'Utils/bookingFlowUtils';
import { setBookingTime, setBookingTourId } from 'Actions/booking';
import { fetchPricing } from 'Thunks/pricing';
import LeftRightContent from 'Components/mobile/leftRightContent';
import BookingFlowTitle from 'Components/common/bookingFlowTitle';
import SingleDateBlock from '../common/singleDate';
import EmbedSvg from 'Components/core/common/embedSVG';
import TimeList from './timeList';
import VariantSelectionList from 'Components/mobile/variantSelectionList';
import PageLoader from 'Components/core/common/pageLoader';
import loaderUntilDeferred from 'Components/core/common/loaderUntilDeferred';
import LSpan from 'Components/core/common/localizedTags/localizedSpan';
import DateList from './horizontalDateList';
import BottomBar from './bottomBar';
import { strings } from 'Constants/strings';
import {
	BOOKING_FLOW_STAGE,
	BOOKING_FLOW_SUBSTAGE,
	VARIANT_FLOW_TYPE,
} from 'Constants/constants';

class selectScreen extends React.PureComponent {
	static propTypes = {
		id: PropTypes.string.isRequired,
		children: PropTypes.node,
		params: PropTypes.object.isRequired,
		location: PropTypes.object.isRequired,
		product: PropTypes.object.isRequired,
		pricing: PropTypes.object.isRequired,
		booking: PropTypes.object.isRequired,
		preMountDispatch: PropTypes.func.isRequired,
		onTimeListClose: PropTypes.func.isRequired,
		selectedDate: PropTypes.string,
		selectedTourId: PropTypes.number,
		selectedTime: PropTypes.string,
		inventoryStructure: PropTypes.string.isRequired,
		inventoryList: PropTypes.object.isRequired,
		setBookingVariant: PropTypes.func.isRequired,
		inventory: PropTypes.object,
	};

	state = {
		isCalendarOpen: false,
		calendarComp: null,
		showLoader: false,
		isNextAvailableDateClick: false,
	};

	componentDidMount() {
		const { id, preMountDispatch, inventoryStructure } = this.props;
		preMountDispatch(id);
		if (BookingFlowUtils.isSingleVariantProduct(inventoryStructure)) {
			this.setDefaultVariant();
		}
		Analytics.sendPageView({ pageType: Analytics.PageTypes.SELECT_SCREEN });
	}

	componentDidUpdate(prevProps) {
		const { booking, selectedTourId, inventoryStructure } = this.props;
		const { selectedTime, selectedDate } = booking;
		if (
			selectedTime !== prevProps.booking.get('selectedTime') ||
			selectedDate !== prevProps.booking.get('selectedDate')
		) {
			this.sendAnalyticsEvent();
		}
		if (
			!selectedTourId &&
			BookingFlowUtils.isSingleVariantProduct(inventoryStructure)
		) {
			this.setDefaultVariant();
		}
	}

	onTimeListClose = () => {
		const { onTimeListClose, id } = this.props;
		onTimeListClose(id);
	};

	onMoreDatesClick = () => {
		const { id, inventoryStructure } = this.props;
		const isMultiVariant = !BookingFlowUtils.isSingleVariantProduct(
			inventoryStructure,
		);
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
			tourGroupID: id,
			calendarType: 'popup',
			flowType: isMultiVariant
				? VARIANT_FLOW_TYPE.MULTI_VARIANT_FLOW
				: VARIANT_FLOW_TYPE.SINGLE_VARIANT_FLOW,
		});
	};

	onCalendarClose = () => {
		this.setState({ isCalendarOpen: false });
	};

	onClickNextAvailableDate = val => {
		this.setState({
			isNextAvailableDateClick: val,
		});
	};

	setDefaultVariant() {
		const { inventoryList, setBookingVariant, id } = this.props;
		// For page to function, need to set tourId if single variant products
		if (inventoryList.size > 0) {
			const { tourId } = inventoryList.first();
			setBookingVariant(id, tourId);
		}
	}

	getMoreDatesHTML = () => {
		const svg = (
			<EmbedSvg path={this.bookingFlowSvg} symbolID='calendar-icon' />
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
		const {
			id,
			inventoryStructure,
			selectedDate,
			selectedTime,
			selectedTourId: selectedVariantId,
			params,
		} = this.props;
		const langPrefix = params.lang ? `/${params.lang}` : '';
		const nextUrl = getBookingFlowUrl({
			productId: id,
			lang: langPrefix,
			stage: BOOKING_FLOW_STAGE.SELECT,
			subStage: BOOKING_FLOW_SUBSTAGE.PAX,
			date: selectedDate,
			time: selectedTime,
			variantId: selectedVariantId,
		});
		return !BookingFlowUtils.isSingleVariantProduct(inventoryStructure) ? (
			<div className='p-lr-20 p-b-20'>
				<VariantSelectionList
					id={id}
					onClickNextAvailableDate={this.onClickNextAvailableDate}
				/>
			</div>
		) : (
			<div>
				<div className='p-b-20'>
					<TimeList id={id} variantId={selectedVariantId} />
					<BottomBar
						id={id}
						show={!!selectedVariantId}
						nextUrl={nextUrl}
					/>
				</div>
			</div>
		);
	};

	getVariantTimeSectionTitle = () => {
		const { inventoryStructure } = this.props;
		if (BookingFlowUtils.isUnavailableProduct(inventoryStructure)) {
			return null;
		}
		if (BookingFlowUtils.isSingleVariantProduct(inventoryStructure)) {
			return strings.VP_TITLE_TIME;
		}
		return strings.VP_TITLE_SELECT_VARIANT; // Multi Variant
	};

	sendAnalyticsEvent = () => {
		const {
			id,
			pricing,
			inventoryStructure,
			selectedDate,
			selectedTime,
			selectedTourId,
		} = this.props;
		const isMultiVariant = !BookingFlowUtils.isSingleVariantProduct(
			inventoryStructure,
		);
		if (selectedDate) {
			let structuredVariantList = ProductUtils.getStructuredVariantListMobile(
				selectedDate,
				pricing,
			);
			if (selectedTime) {
				structuredVariantList = structuredVariantList[selectedTourId];
			}
			// Analytics Mobile Events # Experience Selected: VARIANT FLOW
			Analytics.trackEvent({
				eventName: 'Experience Selected',
				tourGroupId: id,
				date: selectedDate,
				time: selectedTime,
				variantList: structuredVariantList,
				flowType: isMultiVariant
					? VARIANT_FLOW_TYPE.MULTI_VARIANT_FLOW
					: VARIANT_FLOW_TYPE.SINGLE_VARIANT_FLOW,
			});
		}
	};

	bookingFlowSvg = require('Static/svg/mobile/booking-page.svg');

	render() {
		const {
			calendarComp: BookingCalendar,
			isCalendarOpen,
			showLoader,
			isNextAvailableDateClick,
		} = this.state;
		const { inventoryStructure, id, children, inventory } = this.props;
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
						onClickNextAvailableDate={this.onClickNextAvailableDate}
						isNextAvailableDateClick={isNextAvailableDateClick}
						isCalendarOpen={isCalendarOpen}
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
				{children}
				{showLoader && !isCalendarOpen && inventory ? (
					<PageLoader className={'more-date-loader'} />
				) : null}
			</div>
		);
	}
}

const mapStateToProps = (state, ownProps) => {
	const id = ownProps.params.id;
	const pricing = StateUtils.getPricing(state, id);
	const product = StateUtils.getProduct(state, id);
	const booking = StateUtils.getBooking(state, id);
	const { inventoryStructure, inventoryList } = StateUtils.getPricing(
		state,
		id,
	);
	const {
		selectedDate,
		selectedTourId,
		selectedTime,
	} = StateUtils.getBooking(state, id);
	return {
		id,
		params: ownProps.params,
		location: ownProps.location,
		product,
		pricing,
		booking,
		selectedDate,
		selectedTourId,
		selectedTime,
		inventoryStructure,
		inventory: StateUtils.getInventory(state, id),
		inventoryList,
	};
};

const mapDispatchToProps = (dispatch, ownProps) => ({
	preMountDispatch(id) {
		dispatch(
			fetchPricing({
				productId: id,
				useSeatmapPrices: false,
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

const selectScreenPage = withRouter(
	connect(mapStateToProps, mapDispatchToProps)(selectScreen),
);
const DeferredPageComp = loaderUntilDeferred(selectScreenPage, PageLoader);
export default DeferredPageComp;
