import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import moment from 'moment';
import { withRouter } from 'next/router';
/* Utils */
import { getBooking, getPricing } from 'Utils/stateUtils';
import {
	bookingFlowPush,
	isFlexiStart,
	isSingleTourProduct,
} from 'Utils/bookingFlowUtils';
/* Components */
import Button from 'Components/common/button';
import LSpan from 'Components/common/localizedTags/localizedSpan';
/* Constant */
import { strings } from 'Constants/strings';
import { BOOKING_FLOW_STAGE } from 'Constants/constants';

class SeatmapBottomBarElements extends React.PureComponent {
	static propTypes = {
		id: PropTypes.string.isRequired,
		params: PropTypes.object.isRequired,
		booking: PropTypes.object.isRequired,
		pricing: PropTypes.object.isRequired,
		show: PropTypes.bool,
		onClick: PropTypes.func,
	};

	state = {
		show: false,
	};

	onClick = () => {
		const {
			id,
			params: { lang },
			booking: { selectedDate, selectedTime },
		} = this.props;
		bookingFlowPush({
			id,
			lang,
			stage: BOOKING_FLOW_STAGE.SEATMAP_VARIANT,
			date: selectedDate,
			time: selectedTime,
		});
	};

	/* Subtitle displays: 1. Date time in Fixed start case & Mt. Only time in Fixed start & St case.
	 * Dont display anything if flexi start and St.
	 */
	getSubtitleText = () => {
		const {
			booking: { selectedDate, selectedTime, selectedTourId },
		} = this.props;
		if (!selectedDate || !selectedTime || !selectedTourId) {
			return '--:-- --';
		}
		if (isFlexiStart(this.getTourFromTourId(selectedTourId))) {
			return null;
		}
		const localDateTime = moment(`${selectedDate} ${selectedTime || ''}`);
		return localDateTime.format('hh:mm A');
	};

	getTourFromTourId = tourId =>
		this.props.pricing.getIn(['tourMap', String(tourId), 0]);
	// Title displays: 1. Tour name in Mt case, 2. Date in St case
	getTitleText = () => {
		const {
			booking: { selectedDate, selectedTime, selectedTourId },
			pricing: { inventoryStructure },
		} = this.props;
		if (!selectedDate || !selectedTime || !selectedTourId) {
			return '--:-- --';
		}
		const isFlexStart = isFlexiStart(
			this.getTourFromTourId(selectedTourId),
		);
		const hasSingleTour = isSingleTourProduct(inventoryStructure);
		if (isFlexStart) {
			return null;
		}
		const localDateTime = moment(`${selectedDate} ${selectedTime || ''}`);
		return hasSingleTour
			? localDateTime.format('hh:mm A')
			: localDateTime.format('ddd, MMM D, YYYY');
	};

	render() {
		return (
			<div
				className={`bottom-bar-wrapper ${
					this.props.show ? 'bottom-bar-show' : ''
				}`}
			>
				<div className='info'>
					<LSpan className='tour'>{this.getTitleText()}</LSpan>
					<LSpan className='date-time'>
						{this.getSubtitleText()}
					</LSpan>
				</div>
				<Button
					styleClassName='call-to-action call-to-action-button'
					onClick={this.onClick}
				>
					<LSpan>{strings.CMN_NEXT}</LSpan>
				</Button>
			</div>
		);
	}
}

const mapStateToProps = (state, ownProps) => ({
	id: ownProps.id,
	params: ownProps.router.query,
	booking: getBooking(state, ownProps.id),
	pricing: getPricing(state, ownProps.id),
});

const SeatmapBottomBar = withRouter(
	connect(mapStateToProps)(SeatmapBottomBarElements),
);
export default SeatmapBottomBar;
