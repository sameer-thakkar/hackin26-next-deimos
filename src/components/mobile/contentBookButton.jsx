import React from 'react';
import PropTypes from 'prop-types';
import { Link, withRouter } from 'react-router';
import { connect } from 'react-redux';
import { getBookingFlowUrl } from 'Utils/bookingFlowUtils';
import StateUtils from 'Utils/stateUtils';
import LSpan from 'Components/core/common/localizedTags/localizedSpan';
import { strings } from 'Constants/strings';

class ContentBookButtonElements extends React.Component {
	static propTypes = {
		product: PropTypes.object.isRequired,
		pricing: PropTypes.object,
		booking: PropTypes.object.isRequired,
		location: PropTypes.object.isRequired,
		params: PropTypes.object.isRequired,
	};

	displayName = 'ContentBookButton';

	isProductAvailable = () => {
		const {
			product: { listingPrice },
		} = this.props;
		return Boolean(listingPrice);
	};

	render() {
		const {
			product: { id },
			params: { lang },
		} = this.props;
		const isProductAvailable = this.isProductAvailable();
		return isProductAvailable ? (
			<Link
				className='book-now-wrapper block'
				rel='nofollow noreferrer noopener'
				to={getBookingFlowUrl({ productId: id, lang })}
			>
				<div className='book-now available'>
					<LSpan>{strings.CBB_CTA}</LSpan>
				</div>
			</Link>
		) : (
			<div className='book-now-wrapper block'>
				<div className='book-now not-available'>
					<LSpan>{strings.CMN_UNAVAILABLE}</LSpan>
				</div>
			</div>
		);
	}
}

const mapStateToProps = (state, ownProps) => ({
	product: StateUtils.getProduct(state, ownProps.params.id),
	pricing: StateUtils.getPricing(state, ownProps.params.id),
	booking: StateUtils.getBooking(state, ownProps.params.id),
	location: ownProps.location,
	params: ownProps.params,
});

const ContentBookButton = withRouter(
	connect(mapStateToProps)(ContentBookButtonElements),
);

export default ContentBookButton;
