import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';
import styled from 'styled-components';

import { routeToBookingFlow } from 'Utils/bookingFlowUtils';
import { getBooking, getPricing, getProduct } from 'Utils/stateUtils';
/* Comps */
import LSpan from 'Components/common/localizedTags/localizedSpan';
/* Constants */
import { strings } from 'Constants/strings';
import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';
import {
	hasComboVariants,
	isMultiVariantComboProduct,
} from 'Utils/productUtils';

const BookNowButton = styled.div`
	text-align: center;
	color: ${colors.WHITE};
	margin-top: 1.6em;
	height: 5em;
	line-height: 5.5em;
	pointer-events: all;
	background: ${colors.PURPS};
	border-radius: 0.4em;
	transition: all 0.3s ease-in-out;

	.book-now-btn-text {
		font-family: ${fonts.HALYARD.DISPLAY};
		font-size: 1.6em;
		line-height: 1em;
		font-weight: 500;
	}

	${props =>
		props.isProductAvailable
			? `cursor: pointer;`
			: `
        background: ${colors.GREY['9A']};
		pointer-events: none;
		&:hover {
			cursor: default;
		}`}

	&:hover {
		box-shadow: 0px 8px 15px rgba(128, 0, 255, 0.3);
	}
`;

const ContentBookButton = ({
	product,
	pricing,
	booking,
	openDateCalendar,
	lang,
	scrollToVariantSection,
}) => {
	if (!booking) return null;
	const { id, listingPrice } = product;
	const { selectedDate, selectedVariantId } = booking;
	const isProductAvailable = Boolean(listingPrice);
	const isMultiVariant = isMultiVariantComboProduct(product);

	const onClick = () => {
		const isMultiVariant = isMultiVariantComboProduct(product);
		if (isMultiVariant && !selectedVariantId && scrollToVariantSection) {
			scrollToVariantSection();
		} else {
			goToNextStage();
		}
	};

	const getCTAText = () => {
		const isCombo = hasComboVariants(product);
		switch (true) {
			case !isProductAvailable:
				return strings.CMN_UNAVAILABLE;
			case isMultiVariant && !selectedVariantId:
				return strings.SELECT_TICKET;
			case isMultiVariant && !!selectedVariantId:
				return strings.CBB_CTA;
			case isCombo:
				return strings.CBB_CTA;
			default:
				return strings.CBB_CHECK_AVAIL;
		}
	};

	const goToNextStage = () => {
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

	let isDisabled = false;

	if (pricing) {
		const { inventoryMap } = pricing;
		isDisabled = inventoryMap
			? Object.keys(inventoryMap).length
				? false
				: true
			: false;
	}

	return (
		<BookNowButton
			isProductAvailable={isProductAvailable && !isDisabled}
			onClick={isProductAvailable ? onClick : null}
		>
			<LSpan className='book-now-btn-text'>{getCTAText()}</LSpan>
		</BookNowButton>
	);
};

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

ContentBookButton.propTypes = {
	product: PropTypes.object,
	pricing: PropTypes.object,
	booking: PropTypes.object.isRequired,
	openDateCalendar: PropTypes.func.isRequired,
	scrollToVariantSection: PropTypes.func,
};

export default withRouter(connect(mapStateToProps)(ContentBookButton));
