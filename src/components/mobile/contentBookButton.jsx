import React from 'react';
import PropTypes from 'prop-types';
import { withRouter } from 'next/router';
import { connect } from 'react-redux';
import { getBookingFlowUrl } from 'Utils/bookingFlowUtils';
import StateUtils from 'Utils/stateUtils';
import LSpan from 'Components/core/common/localizedTags/localizedSpan';
import { strings } from 'Constants/strings';

class ContentBookButtonElements extends React.Component {
	displayName = 'ContentBookButton';

	static propTypes = {
		product: PropTypes.object.isRequired,
		pricing: PropTypes.object,
		booking: PropTypes.object.isRequired,
		location: PropTypes.object.isRequired,
		params: PropTypes.object.isRequired,
	};

	isProductAvailable = () => {
		const {
			product: { listingPrice },
		} = this.props;
		return Boolean(listingPrice);
	};

	routeToBookingFlow = () => {
		const {
			product: { id },
			params: { lang },
		} = this.props;
		const { protocol, hostname } = window.location;
		window.location = `${protocol}//${hostname}${getBookingFlowUrl({
			productId: id,
			lang,
		})}`;
	};

	render() {
		const isProductAvailable = this.isProductAvailable();
		return isProductAvailable ? (
			<div
				className='book-now-wrapper block'
				onClick={this.routeToBookingFlow}
			>
				<a
					className='book-now-wrapper block'
					target={'_blank'}
					onClick={this.routeToBookingFlow}
				>
					<div className='book-now available'>
						<LSpan>{strings.CBB_CTA}</LSpan>
					</div>
				</a>
			</div>
		) : (
			<div className='book-now-wrapper block'>
				<div className='book-now not-available'>
					<LSpan>{strings.CMN_UNAVAILABLE}</LSpan>
				</div>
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
		params: ownProps.router.query,
	};
};

const ContentBookButton = withRouter(
	connect(mapStateToProps)(ContentBookButtonElements),
);

export default ContentBookButton;
