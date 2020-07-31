import React from 'react';
import PropTypes from 'prop-types';
import { withRouter } from 'next/router';
import { connect } from 'react-redux';
import BookingUtils from 'Utils/bookingUtils';
import StateUtils from 'Utils/stateUtils';
/* Const */
import LSpan from '../common/localizedTags/localizedSpan';

class BookingSummaryElements extends React.Component {
	static propTypes = {
		product: PropTypes.object.isRequired,
		pricing: PropTypes.object.isRequired,
		booking: PropTypes.object.isRequired,
	};
	getProductName = () => this.props.product.get('name');
	getTicketDesc = () =>
		BookingUtils.getTicketDescription(
			this.props.booking,
			this.props.pricing,
		);
	getDateTime = () => {
		const { booking, pricing } = this.props;
		const constructedDateTimeData = BookingUtils.getConstructedDateTimeData(
			booking,
			pricing,
		);
		return constructedDateTimeData.timeWithoutSeconds
			? `${constructedDateTimeData.timeWithoutSeconds}, ${constructedDateTimeData.expandedDate}`
			: `${constructedDateTimeData.expandedDate}`;
	};
	render() {
		return (
			<div className='booking-summary-wrapper'>
				<div className='product-name'>
					<LSpan>{this.getProductName()}</LSpan>
				</div>
				<div className='ticket-desc'>
					<LSpan>{this.getTicketDesc()}</LSpan>
				</div>
				<div className='ticket-desc'>
					<span>{this.getDateTime()}</span>
				</div>
			</div>
		);
	}
}

const mapStateToProps = (state, ownProps) => ({
	product: StateUtils.getProduct(state, ownProps.router.query.id),
	pricing: StateUtils.getPricing(state, ownProps.router.query.id),
	booking: StateUtils.getBooking(state, ownProps.router.query.id),
});

const BookingSummary = withRouter(
	connect(mapStateToProps)(BookingSummaryElements),
);

export default BookingSummary;
