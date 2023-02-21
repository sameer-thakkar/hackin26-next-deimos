import React from 'react';
import PropTypes from 'prop-types';
import { withRouter } from 'next/router';
import { connect } from 'react-redux';
import styled from 'styled-components';
import { getFontDetailsByLabel } from '@headout/aer';
import {
	getBookingFlowUrl,
	isTourGroupOpenDated,
} from 'Utils/bookingFlowUtils';
import {
	getBooking,
	getCalendarInventories,
	getProduct,
	getSelectedVariantId,
} from 'Utils/stateUtils';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';
/* Utilities */
import {
	getExperiencePageEventCommonProperties,
	trackEvent,
} from 'Utils/analytics';
import {
	hasComboVariants,
	isMultiVariantComboProduct,
	isMultiVariantProduct,
} from 'Utils/productUtils';
import { ANALYTICS_FLOW_TYPE } from 'Constants/constants';

const BookNowButton = styled.div`
	background: ${colors.PURPS};
	box-shadow: 0 8px 15px rgba(128, 0, 255, 0.3);
	border-radius: 0.8rem;
	text-align: center;
	color: ${colors.WHITE};
	height: 4.8rem;
	pointer-events: none;
	display: flex;
	justify-content: center;
	align-items: center;
	padding: 1.1rem 0 1.3rem;

	${props =>
		!props.isAvailable &&
		`
        background-color: ${colors.GREY['9A']};
		box-shadow: unset;
		background-image: none;
		pointer-events: none;
        `}

	.btn-text {
		${getFontDetailsByLabel(TYPE_LABELS.BUTTON_BIG)};
	}
`;

class ContentBookButtonElements extends React.Component {
	displayName = 'ContentBookButton';

	static propTypes = {
		product: PropTypes.object,
		booking: PropTypes.object,
		location: PropTypes.object,
		params: PropTypes.object,
		handleNextStepModalClick: PropTypes.func,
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
		const { product, selectedVariantId, scrollToVariantSection } =
			this.props;
		let flowType;
		const isOpenDated = isTourGroupOpenDated(product);
		if (isOpenDated) {
			flowType = isMultiVariantProduct(product)
				? ANALYTICS_FLOW_TYPE.OPEN_DATED_MULTI_VARIANT
				: ANALYTICS_FLOW_TYPE.OPEN_DATED_NO_VARIANT;
		}
		trackEvent({
			eventName: 'Check Availability Clicked',
			'Experience Date': null,
			...getExperiencePageEventCommonProperties(product),
			...(isOpenDated && { 'Flow Type': flowType }),
		});
		const isMultiVariantCombo = isMultiVariantComboProduct(product);
		const isProductAvailable = this.isProductAvailable();
		if (isMultiVariantCombo && !selectedVariantId) {
			scrollToVariantSection();
		} else if (isProductAvailable) {
			this.routeToBookingFlow();
		}
	};

	routeToBookingFlow = () => {
		const { setLoaderView } = this.props;
		setLoaderView(true);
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
		const isOpenDated = isTourGroupOpenDated(product);

		switch (true) {
			case isOpenDated && !hasComboVariants(product):
				return strings.CBB_BOOK_NOW;
			case isMultiVariantCombo && !selectedVariantId:
				return strings.SELECT_TICKET;
			default:
				return strings.CBB_CHECK_AVAIL;
		}
	};

	render() {
		return this.isProductAvailable() ? (
			<div className='block' onClick={this.handleCTAClick}>
				<a className='block'>
					<BookNowButton isAvailable>
						<LSpan className='btn-text'>{this.getCtaText()}</LSpan>
					</BookNowButton>
				</a>
			</div>
		) : (
			<div className='block'>
				<BookNowButton isAvailable={false}>
					<LSpan className='btn-text'>
						{strings.CMN_UNAVAILABLE}
					</LSpan>
				</BookNowButton>
			</div>
		);
	}
}

const mapStateToProps = (state, ownProps) => {
	const { id } = ownProps.router.query;
	return {
		product: getProduct(state, id),
		booking: getBooking(state, id),
		location: ownProps.router,
		params: ownProps.router.query,
		selectedVariantId: getSelectedVariantId(state, String(id)),
		inventoryData: getCalendarInventories(state, id),
	};
};

const ContentBookButton = withRouter(
	connect(mapStateToProps)(ContentBookButtonElements),
);

export default ContentBookButton;
