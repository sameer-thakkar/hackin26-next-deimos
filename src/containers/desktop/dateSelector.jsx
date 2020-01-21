import React from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'react-router';
import PropTypes from 'prop-types';
import StateUtils from 'Utils/stateUtils';
import Analytics from 'Utils/analytics';
import { setBookingDate } from 'Actions/booking';
import DualMonthCalendar from './dualMonthBookingCalendar';
import LSpan from 'Components/core/common/localizedTags/localizedSpan';
import EmbedSvg from 'Components/core/common/embedSVG';
import { strings } from 'Constants/strings';
import DateUtils from 'Utils/dateUtils';
import { BOOKING_FLOW_TYPE } from 'Constants/constants';

class DateSelectorElement extends React.PureComponent {
	static propTypes = {
		id: PropTypes.string.isRequired,
		selectedDate: PropTypes.string,
		pricing: PropTypes.object.isRequired,
		booking: PropTypes.object.isRequired,
		onDateChange: PropTypes.func.isRequired,
		isSeatMap: PropTypes.bool,
	};

	state = {
		isCalendarOpen: false,
	};

	componentDidMount() {
		this.dropdownArrowSolid = (
			<EmbedSvg
				className='dropdown-svg'
				path={this.productPageSvg}
				symbolID='dropdown-arrow-solid'
			/>
		);
		const { selectedDate } = this.props.booking;
		if (!selectedDate) {
			this.setState({
				isCalendarOpen: true,
			});
			this.sendDateSelectorAnalyticsEvent();
		}
	}

	onClickDateSelector = () => {
		this.setState({ isCalendarOpen: !this.state.isCalendarOpen });
		this.sendDateSelectorAnalyticsEvent();
	};

	getBookingCalendarHTML = () => (
		<DualMonthCalendar
			id={this.props.id}
			onClose={() => this.setState({ isCalendarOpen: false })}
			excludedClassesForClosingCalendar={[
				'date-selection-wrapper',
				'date-selection-button',
				'dropdown-div',
				'dropdown-svg',
			]}
		/>
	);

	getDateSelector = () => {
		const { isCalendarOpen } = this.state;
		const { isSeatMap } = this.props;
		const { selectedDate } = this.props.booking;
		const selectDateText = isSeatMap
			? strings.BBC_CTA_PICK_DATE
			: strings.BBC_CTA_SELECT_DATE;
		const text = selectedDate
			? DateUtils.formatUsingMoment(selectedDate, 'ddd, MMM D YYYY')
			: selectDateText;
		return (
			<div
				className='date-selection-wrapper'
				onClick={this.onClickDateSelector}
			>
				<LSpan className='date-selection-button'>{text}</LSpan>
				<div className='dropdown-div'>
					{isSeatMap ? (
						<EmbedSvg
							className={`dropdown-svg ${
								isCalendarOpen ? 'open-calendar' : ''
							}`}
							path={this.arrowSvg}
							symbolID='down-no-tail-arrow'
						/>
					) : (
						this.dropdownArrowSolid
					)}
				</div>
			</div>
		);
	};

	sendDateSelectorAnalyticsEvent = () => {
		const { booking } = this.props;
		const { id } = booking;
		// Analytics Mobile Events # Calendar Viewed: SeatMap FLOW
		Analytics.trackEvent({
			eventName: 'Calendar Viewed',
			tourGroupId: id,
			calendarType: 'popup',
			flowType: BOOKING_FLOW_TYPE.SEATMAP,
		});
	};

	selectFirstAvailableDate = () => {
		const { id, pricing, onDateChange } = this.props;
		const { sortedInventoryDates } = pricing;
		onDateChange({
			id,
			date: sortedInventoryDates.get(0),
		});
	};

	productPageSvg = require('../../../static/svg/product-page.svg');

	arrowSvg = require('../../../static/svg/tour-list-page.svg');

	render() {
		const { isSeatMap } = this.props;
		const { isCalendarOpen } = this.state;
		return (
			<div className={`date-selector${isSeatMap ? '-seatmap' : ''}`}>
				{this.getDateSelector()}
				{isCalendarOpen ? this.getBookingCalendarHTML() : null}
			</div>
		);
	}
}

const mapStateToProps = (state, ownProps) => ({
	id: ownProps.params.id,
	product: StateUtils.getProduct(state, ownProps.params.id),
	booking: StateUtils.getBooking(state, ownProps.params.id),
	pricing: StateUtils.getPricing(state, ownProps.params.id),
});

const mapDispatchToProps = dispatch => ({
	onDateChange({ id, date }) {
		dispatch(setBookingDate({ id, date }));
	},
});

const dateSelector = withRouter(
	connect(
		mapStateToProps,
		mapDispatchToProps,
	)(DateSelectorElement),
);

export default dateSelector;
