import React from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';

import { getSlotDescription, getTicketDescription } from 'Utils/seatmapUtils';
import { getBooking, getPricing, getProduct } from 'Utils/stateUtils';

type BookingSummarySeatmapElementsProps = {
	product?: any;
	pricing?: any;
	booking?: any;
};

class BookingSummarySeatmapElements extends React.Component<BookingSummarySeatmapElementsProps> {
	getProductName = () => this.props.product?.name;
	getSlotDesc = () =>
		getSlotDescription(this.props.booking, this.props.pricing);
	getTicketDesc = () => getTicketDescription(this.props.booking);
	render() {
		return (
			<div className='booking-summary-wrapper'>
				<div className='product-name'>
					<span>{this.getProductName()}</span>
				</div>
				<div className='ticket-desc'>
					<span>{this.getSlotDesc()}</span>
				</div>
				<div className='ticket-desc'>
					<span>Seats: {this.getTicketDesc()}</span>
				</div>
			</div>
		);
	}
}

const mapStateToProps = (state: any, ownProps: any) => ({
	product: getProduct(state, ownProps.router.query.id),
	pricing: getPricing(state, ownProps.router.query.id),
	booking: getBooking(state, ownProps.router.query.id),
});

const BookingSummarySeatmap = withRouter(
	connect(mapStateToProps)(BookingSummarySeatmapElements),
);

export default BookingSummarySeatmap;
