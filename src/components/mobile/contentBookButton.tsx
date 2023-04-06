import React from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';
import styled from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { getFontDetailsByLabel } from '@headout/aer';

import LSpan from 'Components/common/localizedTags/localizedSpan';

import {
	getExperiencePageEventCommonProperties,
	trackEvent,
} from 'Utils/analytics';
import {
	getBookingFlowUrl,
	isTourGroupOpenDated,
} from 'Utils/bookingFlowUtils';
import {
	hasComboVariants,
	isMultiVariantComboProduct,
	isMultiVariantProduct,
} from 'Utils/productUtils';
import {
	getBooking,
	getCalendarInventories,
	getProduct,
	getSelectedVariantId,
} from 'Utils/stateUtils';

import { ANALYTICS_FLOW_TYPE } from 'Constants/constants';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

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
		!(props as any).isAvailable &&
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

type ContentBookButtonElementsProps = {
	product?: any;
	booking?: any;
	location?: any;
	params?: any;
	handleNextStepModalClick?: (...args: any[]) => any;
};

class ContentBookButtonElements extends React.Component<ContentBookButtonElementsProps> {
	displayName = 'ContentBookButton';

	isProductAvailable = () => {
		const {
			product: { listingPrice },
		} = this.props;
		return Boolean(listingPrice);
	};

	handleCTAClick = () => {
		// @ts-expect-error TS(2339): Property 'selectedVariantId' does not exist on typ... Remove this comment to see the full error message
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
		// @ts-expect-error TS(2339): Property 'setLoaderView' does not exist on type 'R... Remove this comment to see the full error message
		const { setLoaderView } = this.props;
		setLoaderView(true);
		const {
			product,
			params: { lang },
			// @ts-expect-error TS(2339): Property 'selectedVariantId' does not exist on typ... Remove this comment to see the full error message
			selectedVariantId,
		} = this.props;
		const { id } = product;
		const variantId =
			isMultiVariantComboProduct(product) && selectedVariantId;
		// @ts-expect-error TS(2322): Type 'string' is not assignable to type '(string |... Remove this comment to see the full error message
		window.location = getBookingFlowUrl({
			id,
			lang,
			variantId,
		});
	};

	getCtaText = () => {
		// @ts-expect-error TS(2339): Property 'selectedVariantId' does not exist on typ... Remove this comment to see the full error message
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
					{/* @ts-expect-error TS(2769): No overload matches this call. */}
					<BookNowButton isAvailable>
						<LSpan className='btn-text'>{this.getCtaText()}</LSpan>
					</BookNowButton>
				</a>
			</div>
		) : (
			<div className='block'>
				{/* @ts-expect-error TS(2769): No overload matches this call. */}
				<BookNowButton isAvailable={false}>
					<LSpan className='btn-text'>
						{strings.CMN_UNAVAILABLE}
					</LSpan>
				</BookNowButton>
			</div>
		);
	}
}

const mapStateToProps = (state: any, ownProps: any) => {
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
