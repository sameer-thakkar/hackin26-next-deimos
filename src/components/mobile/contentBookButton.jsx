import React from 'react';
import PropTypes from 'prop-types';
import { withRouter } from 'next/router';
import { connect } from 'react-redux';
import { getBookingFlowUrl } from 'Utils/bookingFlowUtils';
import {
	getBooking,
	getCalendarInventories,
	getProduct,
	getSelectedVariantId,
} from 'Utils/stateUtils';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import { strings } from 'Constants/strings';
import withAmp from 'HOC/withAmp';
import {
	getExperiencePageUrl,
	isMultiVariantComboProduct,
} from 'Utils/productUtils';
import { QUERY_PARAM } from 'Constants/constants';
import { trackEvent } from 'Utils/analytics';
import { getAnalyticsFlowTypeFromCalendarInv } from 'Utils/calendarUtils';

class ContentBookButtonElements extends React.Component {
	displayName = 'ContentBookButton';

	static propTypes = {
		product: PropTypes.object,
		inventoryData: PropTypes.object,
		booking: PropTypes.object,
		location: PropTypes.object,
		params: PropTypes.object,
		handleNextStepModalClick: PropTypes.func,
		amp: PropTypes.bool,
		selectedVariantId: PropTypes.number,
		scrollToVariantSection: PropTypes.func,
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
		const {
			product,
			selectedVariantId,
			scrollToVariantSection,
			handleNextStepModalClick,
			inventoryData,
		} = this.props;
		const isMultiVariantCombo = isMultiVariantComboProduct(product);
		const isProductAvailable = this.isProductAvailable();
		const isDiscountedFuturesAvailable =
			this.isDiscountedFuturesAvailable();
		if (isMultiVariantCombo && !selectedVariantId) {
			scrollToVariantSection();
		} else if (isProductAvailable && isDiscountedFuturesAvailable) {
			handleNextStepModalClick();
		} else {
			const { product, selectedVariantId } = this.props;
			const { id } = product;
			const isCombo = isMultiVariantComboProduct(product);
			if (isCombo)
				trackEvent({
					eventName: 'Lets Go CTA Clicked',
					'Tour Group ID': id,
					'Variant ID': selectedVariantId,
					Position: 'Sticky Footer Mobile',
					'Flow Type':
						getAnalyticsFlowTypeFromCalendarInv(inventoryData),
				});
			this.routeToBookingFlow();
		}
	};

	routeToBookingFlow = () => {
		const {
			product,
			params: { lang },
			selectedVariantId,
		} = this.props;
		const { id } = product;
		const isProductAvailable = this.isProductAvailable();
		const variantId =
			isMultiVariantComboProduct(product) && selectedVariantId;
		const isDiscountedFuturesAvailable =
			this.isDiscountedFuturesAvailable();
		const onlyDiscountedFutures =
			isDiscountedFuturesAvailable && !isProductAvailable;
		window.location = getBookingFlowUrl({
			id,
			lang,
			variantId,
			isDiscountedFutures: onlyDiscountedFutures,
		});
	};

	getCtaText = () => {
		const { product, selectedVariantId } = this.props;
		const isMultiVariantCombo = isMultiVariantComboProduct(product);
		const isProductAvailable = this.isProductAvailable();
		const isDiscountedFuturesAvailable =
			this.isDiscountedFuturesAvailable();
		switch (true) {
			case isMultiVariantCombo && !selectedVariantId:
				return strings.SELECT_TICKET;
			case isDiscountedFuturesAvailable && !isProductAvailable:
				return strings.DISCOUNTED_FUTURE.CTA_TEXT;
			default:
				return strings.CBB_CTA;
		}
	};

	render() {
		const {
			product: { id },
			params: { lang },
			amp,
		} = this.props;
		const isProductAvailable = this.isProductAvailable();
		const isDiscountedFuturesAvailable =
			this.isDiscountedFuturesAvailable();
		const onlyDiscountedFutures =
			isDiscountedFuturesAvailable && !isProductAvailable;
		const ctaText = this.getCtaText();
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
					target={amp ? '_blank' : null}
					rel={amp ? 'noreferrer' : null}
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
		inventoryData: getCalendarInventories(state, id),
		booking: getBooking(state, id),
		location: ownProps.router,
		params: ownProps.router.query,
		selectedVariantId: getSelectedVariantId(state, String(id)),
	};
};

const ContentBookButton = withAmp(
	withRouter(connect(mapStateToProps)(ContentBookButtonElements)),
);

export default ContentBookButton;
