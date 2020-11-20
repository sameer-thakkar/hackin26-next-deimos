import React from 'react';
import PropTypes from 'prop-types';
import { withRouter } from 'next/router';
import { connect } from 'react-redux';
import { getBookingFlowUrl } from 'Utils/bookingFlowUtils';
import { getBooking, getPricing, getProduct } from 'Utils/stateUtils';
import LSpan from '../common/localizedTags/localizedSpan';
import { strings } from 'Constants/strings';
import withAmp from 'HOC/withAmp';
import { getExperiencePageUrl } from 'Utils/productUtils';
import { QUERY_PARAM } from 'Constants/constants';

class ContentBookButtonElements extends React.Component {
	displayName = 'ContentBookButton';

	static propTypes = {
		product: PropTypes.object.isRequired,
		pricing: PropTypes.object,
		booking: PropTypes.object.isRequired,
		location: PropTypes.object.isRequired,
		params: PropTypes.object.isRequired,
		handleNextStepModalClick: PropTypes.func,
		amp: PropTypes.bool,
	};

	isProductAvailable = () => {
		const {
			product: { listingPrice },
		} = this.props;
		return Boolean(listingPrice);
	};

	isDiscountedFuturesAvailable = () => {
		const {
			product: { discountedFuturesListingPrice },
		} = this.props;
		return Boolean(discountedFuturesListingPrice);
	};

	handleCTAClick = () => {
		const { handleNextStepModalClick } = this.props;
		const isProductAvailable = this.isProductAvailable();
		const isDiscountedFuturesAvailable = this.isDiscountedFuturesAvailable();
		if (isProductAvailable && isDiscountedFuturesAvailable) {
			handleNextStepModalClick();
		} else {
			this.routeToBookingFlow();
		}
	};

	routeToBookingFlow = () => {
		const {
			product: { id },
			params: { lang },
		} = this.props;
		const isProductAvailable = this.isProductAvailable();
		const isDiscountedFuturesAvailable = this.isDiscountedFuturesAvailable();
		const onlyDiscountedFutures =
			isDiscountedFuturesAvailable && !isProductAvailable;
		const { protocol, hostname } = window.location;
		window.location = `${protocol}//${hostname}${getBookingFlowUrl({
			id,
			lang,
		})}${onlyDiscountedFutures ? `?isDiscountedFutures=1` : ''}`;
	};

	render() {
		const {
			product: { id },
			params: { lang },
			amp,
		} = this.props;
		const isProductAvailable = this.isProductAvailable();
		const isDiscountedFuturesAvailable = this.isDiscountedFuturesAvailable();
		const ctaText =
			isDiscountedFuturesAvailable && !isProductAvailable
				? strings.DISCOUNTED_FUTURE.CTA_TEXT
				: strings.CBB_CTA;

		const onlyDiscountedFutures =
			isDiscountedFuturesAvailable && !isProductAvailable;

		let bookingFlowAmpUrl;
		if (isDiscountedFuturesAvailable && !onlyDiscountedFutures) {
			bookingFlowAmpUrl = getExperiencePageUrl({
				id,
				lang,
				query: `?${QUERY_PARAM.DF_SELECTION}=1`,
			});
		} else {
			bookingFlowAmpUrl = `${getBookingFlowUrl({
				id,
				lang,
			})}${onlyDiscountedFutures ? `?isDiscountedFutures=1` : ''}`;
		}

		return isProductAvailable || isDiscountedFuturesAvailable ? (
			<div
				className='book-now-wrapper block'
				onClick={amp ? null : this.handleCTAClick}
			>
				<a
					className='book-now-wrapper block'
					target={amp ? null : '_blank'}
					onClick={amp ? null : this.handleCTAClick}
					href={amp ? bookingFlowAmpUrl : null}
				>
					<div className='book-now available'>
						<LSpan>{ctaText}</LSpan>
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
		product: getProduct(state, id),
		pricing: getPricing(state, id),
		booking: getBooking(state, id),
		location: ownProps.router,
		params: ownProps.router.query,
	};
};

const ContentBookButton = withAmp(
	withRouter(connect(mapStateToProps)(ContentBookButtonElements)),
);

export default ContentBookButton;
