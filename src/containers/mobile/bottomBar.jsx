import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import moment from 'moment';
import { browserHistory } from 'react-router';
import StateUtils from 'Utils/stateUtils';
import {
	getBookingFlowUrl,
	isFlexiStart,
	isSingleVariantProduct,
	hasSeatingChart,
} from 'Utils/bookingFlowUtils';
import Button from 'Components/core/common/button';
import LSpan from 'Components/core/common/localizedTags/localizedSpan';
import { strings } from 'Constants/strings';
import { BOOKING_FLOW_STAGE } from 'Constants/constants';

class BottomBarElements extends React.PureComponent {
	static propTypes = {
		id: PropTypes.string.isRequired,
		booking: PropTypes.object.isRequired,
		pricing: PropTypes.object.isRequired,
		nextUrl: PropTypes.string,
		replaceUrl: PropTypes.bool,
		show: PropTypes.bool,
		onClick: PropTypes.func,
	};

	static defaultProps = {
		replaceUrl: false,
	};

	state = {
		show: false,
	};

	componentWillUpdate() {
		const { booking, show } = this.props;
		if (show) {
			const { selectedTourId: tourId } = booking;
			this.variantName = this.getTourFromTourId(tourId).get('name');
		}
	}

	onClick = () => {
		const { replaceUrl, id, nextUrl, pricing } = this.props;
		const routeChange = replaceUrl
			? browserHistory.replace
			: browserHistory.push;
		if (nextUrl) {
			routeChange(nextUrl);
		} else {
			routeChange(
				getBookingFlowUrl({
					productId: id,
					stage: hasSeatingChart(pricing)
						? BOOKING_FLOW_STAGE.SVG_CHECKOUT
						: BOOKING_FLOW_STAGE.CHECKOUT,
				}),
			);
		}
	};

	/* Subtitle displays: 1. Date time in Fixed start case & MV. Only time in Fixed start & SV case.
	 * Don't display anything if flexi start and SV.
	 * */
	getSubtitleText = () => {
		const { booking, pricing } = this.props;
		const { selectedDate, selectedTime, selectedTourId } = booking;
		if (!selectedDate || !selectedTime || !selectedTourId) {
			return '--:-- --';
		}
		const isFlexStart = isFlexiStart(
			this.getTourFromTourId(selectedTourId),
		);
		const isSingleVariant = isSingleVariantProduct(
			pricing.get('inventoryStructure'),
		);
		if (isFlexStart) {
			return null;
		}
		const localDateTime = moment(`${selectedDate} ${selectedTime || ''}`);
		return isSingleVariant
			? localDateTime.format('hh:mm A')
			: localDateTime.format('MMM D, hh:mm A');
	};

	getTourFromTourId = tourId =>
		this.props.pricing.getIn(['tourMap', String(tourId), 0]);

	/**
	 * Title displays:
	 * 1. Variant name in MV case
	 * 2. Date in SV case
	 */
	getTitleText = () => {
		const { pricing, booking } = this.props;
		const { selectedDate, selectedTourId } = booking;
		if (!selectedTourId) {
			return null;
		}
		if (isSingleVariantProduct(pricing.get('inventoryStructure'))) {
			return selectedDate
				? moment(selectedDate).format('ddd, MMM D, YYYY')
				: null;
		}
		return this.getTourFromTourId(selectedTourId).get('name');
	};

	render() {
		const { show } = this.props;
		return (
			/* Note: Fix: Always append wrapper in class-name for top level div class */
			<div
				className={`bottom-bar-wrapper ${
					show ? 'bottom-bar-show' : ''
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

const BottomBar = connect(mapStateToProps)(BottomBarElements);

export default BottomBar;
