import React from 'react';
import PropTypes, { string } from 'prop-types';
import { withRouter } from 'next/router';
import { connect } from 'react-redux';
import styled from 'styled-components';
import { getBookingFlowUrl } from 'Utils/bookingFlowUtils';
import {
	getBooking,
	getPricing,
	getProduct,
	getSelectedVariantId,
} from 'Utils/stateUtils';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import { strings } from 'Constants/strings';
import withAmp from 'HOC/withAmp';

import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';
import {
	hasComboVariants,
	isMultiVariantComboProduct,
} from 'Utils/productUtils';

const BookNowButton = styled.div`
	background: ${colors.PINK};
	box-shadow: 0 8px 15px rgba(236, 25, 67, 0.3);
	border-radius: 0.4em;
	text-align: center;
	color: ${colors.WHITE};
	height: 4.4em;
	pointer-events: none;
	display: flex;
	justify-content: center;
	align-items: center;

	${props =>
		!props.isAvailable &&
		`
        background-color: ${colors.GREY['9A']};
		box-shadow: unset;
		background-image: none;
		pointer-events: none;
        `}

	.btn-text {
		font-family: ${fonts.HALYARD.DISPLAY};
		letter-spacing: 0.06rem;
		font-size: 1.6em;
		font-weight: 500;
	}
`;

class ContentBookButtonElements extends React.Component {
	displayName = 'ContentBookButton';

	static propTypes = {
		product: PropTypes.object,
		pricing: PropTypes.object,
		booking: PropTypes.object,
		location: PropTypes.object,
		params: PropTypes.object,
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
		const {
			product,
			selectedVariantId,
			scrollToVariantSection,
		} = this.props;
		const isMultiVariantCombo = isMultiVariantComboProduct(product);
		const isProductAvailable = this.isProductAvailable();
		if (isMultiVariantCombo && !selectedVariantId) {
			scrollToVariantSection();
		} else if (isProductAvailable) {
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
		const isDiscountedFuturesAvailable = this.isDiscountedFuturesAvailable();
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
		const isDiscountedFuturesAvailable = this.isDiscountedFuturesAvailable();
		const isCombo = hasComboVariants(product);
		switch (true) {
			case isMultiVariantCombo && !selectedVariantId:
				return strings.SELECT_TICKET;
			case isDiscountedFuturesAvailable && !isProductAvailable:
				return strings.DISCOUNTED_FUTURE.CTA_TEXT;
			case isCombo:
				return strings.CBB_CTA;
			default:
				return strings.CBB_CHECK_AVAIL;
		}
	};

	render() {
		const {
			product: { id },
			params: { lang },
			amp,
		} = this.props;
		const isProductAvailable = this.isProductAvailable();

		const bookingFlowAmpUrl = `${getBookingFlowUrl({
			id,
			lang,
		})}`;

		return isProductAvailable ? (
			<div className='block' onClick={amp ? null : this.handleCTAClick}>
				<a
					className='block'
					target={amp ? null : '_blank'}
					href={amp ? bookingFlowAmpUrl : null}
				>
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
	const id = ownProps.router.query.id;
	return {
		product: getProduct(state, id),
		pricing: getPricing(state, id),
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
