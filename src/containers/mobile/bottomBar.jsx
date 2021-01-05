import React from 'react';
import PropTypes from 'prop-types';
import Router from 'next/router';
import { connect } from 'react-redux';
import moment from 'moment';
import {
	getBooking,
	getPricing,
	isDigitalExperienceCity,
} from 'Utils/stateUtils';
import { isFlexiStart, isSingleVariantProduct } from 'Utils/bookingFlowUtils';
import Button from 'Components/common/button';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import { strings } from 'Constants/strings';
import { BOOKING_FLOW_STAGE } from 'Constants/constants';
import { getLocalTimezoneSuffix } from 'Utils/dateUtils';
import Conditional from 'Components/common/conditional';

class BottomBarElements extends React.Component {
	static propTypes = {
		id: PropTypes.string.isRequired,
		booking: PropTypes.object.isRequired,
		pricing: PropTypes.object.isRequired,
		nextUrl: PropTypes.string,
		nextRoute: PropTypes.string,
		replaceUrl: PropTypes.bool,
		show: PropTypes.bool,
		onClick: PropTypes.func,
		isDigitalExperienceCity: PropTypes.bool,
		isDiscountedFutureProduct: PropTypes.bool,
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
		const { id, nextUrl, nextRoute } = this.props;
		if (nextUrl) {
			Router.push(nextRoute, nextUrl);
		} else {
			const stage = BOOKING_FLOW_STAGE.CHECKOUT;
			Router.push({ id, stage });
		}
	};

	/* Subtitle displays: 1. Date time in Fixed start case & MV. Only time in Fixed start & SV case.
	 * Don't display anything if flexi start and SV.
	 * */
	getSubtitleText = () => {
		const { booking, pricing, isDigitalExperienceCity } = this.props;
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
		const timeZone = isDigitalExperienceCity
			? getLocalTimezoneSuffix()
			: '';
		const localDateTime = moment(`${selectedDate} ${selectedTime || ''}`);
		return isSingleVariant
			? localDateTime.format(`hh:mm A [${timeZone}]`)
			: localDateTime.format(`MMM D, hh:mm A [${timeZone}]`);
	};

	getTourFromTourId = tourId =>
		this.props.pricing.getIn(['tourMap', String(tourId), 0]);

	/**
	 * Title displays:
	 * 1. Variant name in MV case
	 * 2. Date in SV case
	 */
	getTitleText = () => {
		const {
			pricing,
			booking,
			isDiscountedFutureProduct,
			instantCheckout,
		} = this.props;
		const { selectedDate, selectedTourId } = booking;
		if (!selectedTourId) {
			return null;
		}
		if (
			isSingleVariantProduct(pricing.get('inventoryStructure')) &&
			!isDiscountedFutureProduct
		) {
			return selectedDate && !instantCheckout
				? moment(selectedDate).format('ddd, MMM D, YYYY')
				: null;
		}
		return this.getTourFromTourId(selectedTourId).get('name');
	};

	render() {
		const { show, isDiscountedFutureProduct, instantCheckout } = this.props;
		return (
			/* Note: Fix: Always append wrapper in class-name for top level div class */
			<div
				className={`bottom-bar-wrapper ${
					show ? 'bottom-bar-show' : ''
				}`}
			>
				<div className='info'>
					<LSpan className='tour'>{this.getTitleText()}</LSpan>
					<Conditional
						if={!(isDiscountedFutureProduct || instantCheckout)}
					>
						<LSpan className='date-time'>
							{this.getSubtitleText()}
						</LSpan>
					</Conditional>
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
	booking: getBooking(state, ownProps.id),
	pricing: getPricing(state, ownProps.id),
	isDigitalExperienceCity: isDigitalExperienceCity(state),
});

const BottomBar = connect(mapStateToProps)(BottomBarElements);

export default BottomBar;
