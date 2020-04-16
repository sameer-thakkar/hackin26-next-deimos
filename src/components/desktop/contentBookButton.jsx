import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';
import * as BookingFlowUtils from 'Utils/bookingFlowUtils';
import StateUtils from 'Utils/stateUtils';
/* Comps */
import LSpan from '../core/common/localizedTags/localizedSpan';
/* Constants */
import { strings } from 'Constants/strings';

class ContentBookButton extends React.PureComponent {
	static propTypes = {
		product: PropTypes.object.isRequired,
		pricing: PropTypes.object,
		booking: PropTypes.object.isRequired,
		openDateCalendar: PropTypes.func.isRequired,
		onClick: PropTypes.func,
	};

	onClick = () => {
		this.goToNextStage();
	};

	isProductAvailable = () => {
		const listingPrice = this.props.product.get('listingPrice');
		return Boolean(listingPrice);
	};

	goToNextStage = () => {
		const { product, pricing, booking, openDateCalendar } = this.props;
		const id = product.get('id');
		const { selectedDate } = booking;
		if (pricing) {
			if (selectedDate) {
				BookingFlowUtils.routeToBookingFlow(id, pricing, booking);
			} else {
				openDateCalendar();
			}
		}
	};

	render() {
		const isProductAvailable = this.isProductAvailable();
		return (
			<div
				className={`book-now ${
					isProductAvailable ? 'available' : 'not-available'
				}`}
				onClick={isProductAvailable ? this.onClick : null}
			>
				<LSpan>
					{isProductAvailable
						? strings.CBB_CHECK_AVAIL
						: strings.CMN_UNAVAILABLE}
				</LSpan>
			</div>
		);
	}
}

const mapStateToProps = (state, ownProps) => {
	const id = ownProps.router.query.id;
	return {
		product: StateUtils.getProduct(state, id),
		pricing: StateUtils.getPricing(state, id),
		booking: StateUtils.getBooking(state, id),
		location: ownProps.router,
	};
};

export default withRouter(connect(mapStateToProps)(ContentBookButton));
