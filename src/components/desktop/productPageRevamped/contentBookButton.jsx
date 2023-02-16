import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';
import styled from 'styled-components';

import {
	isTourGroupOpenDated,
	routeToBookingFlow,
} from 'Utils/bookingFlowUtils';
import {
	getBooking,
	getProduct,
	getCalendarInventories,
} from 'Utils/stateUtils';
/* Comps */
import LSpan from 'Components/common/localizedTags/localizedSpan';
/* Constants */
import { strings } from 'Constants/strings';
import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';
/* Utilities */
import {
	trackEvent,
	getExperiencePageEventCommonProperties,
} from 'Utils/analytics';
import {
	hasComboVariants,
	isMultiVariantComboProduct,
	isMultiVariantProduct,
} from 'Utils/productUtils';
import { ANALYTICS_FLOW_TYPE } from 'Constants/constants';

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
	booking,
	openDateCalendar,
	lang,
	scrollToVariantSection,
	inventoryData,
}) => {
	if (!booking) return null;
	const { id, listingPrice } = product;
	const { selectedDate, selectedVariantId } = booking;
	const isProductAvailable = Boolean(listingPrice);
	const isMultiVariant = isMultiVariantComboProduct(product);
	const isOpenDated = isTourGroupOpenDated(product);

	const onClick = () => {
		const isMultiVariant = isMultiVariantComboProduct(product);
		let flowType;
		if (isOpenDated) {
			flowType = isMultiVariantProduct(product)
				? ANALYTICS_FLOW_TYPE.OPEN_DATED_MULTI_VARIANT
				: ANALYTICS_FLOW_TYPE.OPEN_DATED_NO_VARIANT;
		}
		if (!isMultiVariant)
			trackEvent({
				eventName: 'Check Availability Clicked',
				'Experience Date': selectedDate,
				...getExperiencePageEventCommonProperties(product),
				...(isOpenDated && { 'Flow Type': flowType }),
			});

		if (isMultiVariant && !selectedVariantId && scrollToVariantSection) {
			scrollToVariantSection();
		} else {
			goToNextStage();
		}
	};

	const getCTAText = () => {
		switch (true) {
			case isOpenDated && !hasComboVariants(product):
				return strings.CBB_BOOK_NOW;
			case !isProductAvailable:
				return strings.CMN_UNAVAILABLE;
			case isMultiVariant && !selectedVariantId:
				return strings.SELECT_TICKET;
			default:
				return strings.CBB_CHECK_AVAIL;
		}
	};

	const goToNextStage = () => {
		if (inventoryData) {
			if (
				selectedDate ||
				(isMultiVariant && selectedVariantId) ||
				(!isMultiVariant && hasComboVariants(product)) ||
				isOpenDated
			) {
				routeToBookingFlow(
					id,
					{},
					booking,
					{
						lang,
						variantId: selectedVariantId,
					},
					true,
					inventoryData,
					product,
				);
			} else {
				openDateCalendar();
			}
		}
	};

	let isDisabled = false;

	if (inventoryData) {
		const { inventoryMap } = inventoryData;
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
		booking: getBooking(state, id),
		inventoryData: getCalendarInventories(state, id),
		location: ownProps.router,
		lang,
	};
};

ContentBookButton.propTypes = {
	product: PropTypes.object,
	booking: PropTypes.object.isRequired,
	inventoryData: PropTypes.object,
	openDateCalendar: PropTypes.func.isRequired,
	scrollToVariantSection: PropTypes.func,
};

export default withRouter(connect(mapStateToProps)(ContentBookButton));
