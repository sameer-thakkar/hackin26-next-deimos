import React from 'react';
import PropTypes from 'prop-types';
import {withRouter} from 'next/router';
import Link from 'next/link'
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
		return (
			<Link
				className='book-now-wrapper block'
				rel='nofollow noreferrer noopener'
				href={getBookingFlowUrl({ productId: id, lang })}
			>
				<div
					className={`book-now ${
						isProductAvailable ? 'available' : 'not-available'
					}`}
				>
					<LSpan>
						{isProductAvailable
							? strings.CBB_CTA
							: strings.CMN_UNAVAILABLE}
					</LSpan>
				</div>
			</Link>
		);
	}
}

const mapStateToProps = (state, ownProps) => ({
	product: StateUtils.getProduct(state, ownProps.id),
	pricing: StateUtils.getPricing(state, ownProps.id),
	booking: StateUtils.getBooking(state, ownProps.id),
	location: ownProps.location,
	params: ownProps.router.query,
});

const ContentBookButton = withRouter(
	connect(mapStateToProps)(ContentBookButtonElements),
);

export default ContentBookButton;
