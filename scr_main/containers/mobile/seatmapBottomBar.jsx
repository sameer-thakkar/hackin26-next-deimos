import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import moment from 'moment';
import { browserHistory, withRouter } from 'react-router';
/* Utils */
import StateUtils from 'Utils/stateUtils';
import {
	getBookingFlowUrl,
	isFlexiStart,
	isSingleVariantProduct,
} from 'Utils/bookingFlowUtils';
/* Components */
import Button from 'Components/core/common/button';
import LSpan from 'Components/core/common/localizedTags/localizedSpan';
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
		browserHistory.push(
			getBookingFlowUrl({
				productId: id,
				lang,
				stage: BOOKING_FLOW_STAGE.SEATMAP_VARIANT,
				date: selectedDate,
				time: selectedTime,
			}),
		);
	};

	/* Subtitle displays: 1. Date time in Fixed start case & MV. Only time in Fixed start & SV case.
	 * Dont display anything if flexi start and SV.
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
	// Title displays: 1. Variant name in MV case, 2. Date in SV case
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
		const isSingleVariant = isSingleVariantProduct(inventoryStructure);
		if (isFlexStart) {
			return null;
		}
		const localDateTime = moment(`${selectedDate} ${selectedTime || ''}`);
		return isSingleVariant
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
					<LSpan>{strings.NEXT}</LSpan>
				</Button>
			</div>
		);
	}
}

const mapStateToProps = (state, ownProps) => ({
	id: ownProps.id,
	booking: StateUtils.getBooking(state, ownProps.id),
	pricing: StateUtils.getPricing(state, ownProps.id),
});

const SeatmapBottomBar = withRouter(
	connect(mapStateToProps)(SeatmapBottomBarElements),
);
export default SeatmapBottomBar;
