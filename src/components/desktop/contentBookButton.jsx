import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';
import { routeToBookingFlow } from 'Utils/bookingFlowUtils';
import { getBooking, getPricing, getProduct } from 'Utils/stateUtils';
/* Comps */
import LSpan from '../common/localizedTags/localizedSpan';
/* Constants */
import { strings } from 'Constants/strings';

class ContentBookButton extends React.Component {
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
		const {
			product: { listingPrice },
		} = this.props;
		return Boolean(listingPrice);
	};

	goToNextStage = () => {
		const {
			product,
			pricing,
			booking,
			openDateCalendar,
			lang,
		} = this.props;
		const id = product.get('id');
		const { selectedDate } = booking;
		if (pricing) {
			if (selectedDate) {
				routeToBookingFlow(
					id,
					pricing,
					booking,
					{
						lang,
					},
					true,
				);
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
						? strings.CBB_BOOK_NOW
						: strings.CMN_UNAVAILABLE}
				</LSpan>
			</div>
		);
	}
}

const mapStateToProps = (state, ownProps) => {
	const { id, lang } = ownProps.router.query;
	return {
		product: getProduct(state, id),
		pricing: getPricing(state, id),
		booking: getBooking(state, id),
		location: ownProps.router,
		lang,
	};
};

export default withRouter(connect(mapStateToProps)(ContentBookButton));
