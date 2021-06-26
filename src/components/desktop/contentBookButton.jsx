import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';
import {
	getAnalyticsFlowType,
	routeToBookingFlow,
} from 'Utils/bookingFlowUtils';
import { getBooking, getPricing, getProduct } from 'Utils/stateUtils';
import LSpan from '../common/localizedTags/localizedSpan';
import { strings } from 'Constants/strings';
import {
	hasComboVariants,
	isMultiVariantComboProduct,
} from 'Utils/productUtils';
import { trackEvent } from 'Utils/analytics';

class ContentBookButton extends React.Component {
	static propTypes = {
		product: PropTypes.object.isRequired,
		pricing: PropTypes.object,
		booking: PropTypes.object.isRequired,
		openDateCalendar: PropTypes.func.isRequired,
		onClick: PropTypes.func,
		scrollToVariantSection: PropTypes.func,
	};

	onClick = () => {
		const {
			product,
			scrollToVariantSection,
			booking: { selectedVariantId },
			pricing,
		} = this.props;
		const { id } = product;
		const isMultiVariant = isMultiVariantComboProduct(product);
		if (isMultiVariant && !selectedVariantId && scrollToVariantSection) {
			scrollToVariantSection();
		} else {
			if (isMultiVariant)
				trackEvent({
					eventName: 'Lets Go CTA Clicked',
					'Tour Group ID': id,
					'Variant ID': selectedVariantId,
					Position: 'Sidebar',
					'Flow Type': getAnalyticsFlowType(pricing),
				});
			this.goToNextStage();
		}
	};

	isProductAvailable = () => {
		const {
			product: { listingPrice },
		} = this.props;
		return Boolean(listingPrice);
	};

	getCTAText = () => {
		const {
			product,
			booking: { selectedVariantId },
		} = this.props;
		const isProductAvailable = this.isProductAvailable();
		const isMultiVariant = isMultiVariantComboProduct(product);
		switch (true) {
			case !isProductAvailable:
				return strings.CMN_UNAVAILABLE;
			case isMultiVariant && !selectedVariantId:
				return strings.SELECT_TICKET;
			case isMultiVariant && !!selectedVariantId:
				return strings.CBB_CTA;
			default:
				return strings.CBB_BOOK_NOW;
		}
	};

	goToNextStage = () => {
		const {
			product,
			pricing,
			booking,
			openDateCalendar,
			lang,
		} = this.props;
		const { selectedDate, selectedVariantId } = booking;
		const { id } = product;
		const isMultiVariant = isMultiVariantComboProduct(product);
		if (pricing) {
			if (
				selectedDate ||
				(isMultiVariant && selectedVariantId) ||
				(!isMultiVariant && hasComboVariants(product))
			) {
				routeToBookingFlow(
					id,
					pricing,
					booking,
					{
						lang,
						variantId: selectedVariantId,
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
				<LSpan>{this.getCTAText()}</LSpan>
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
