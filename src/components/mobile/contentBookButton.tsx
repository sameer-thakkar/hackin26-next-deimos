import React, { useEffect, useState } from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';
import styled from 'styled-components';

import { getFontDetailsByLabel } from '@headout/aer';

import Conditional from 'Components/common/conditional';
import LSpan from 'Components/common/localizedTags/localizedSpan';

import ButtonLoader from 'Assets/svg/buttonLoader';

import {
	getExperiencePageEventCommonProperties,
	trackEvent,
} from 'Utils/analytics';
import { getRoutingInfo, isTourGroupOpenDated } from 'Utils/bookingFlowUtils';
import {
	getFlowType,
	hasComboVariants,
	isMultiVariantComboProduct,
	isMultiVariantProduct,
} from 'Utils/productUtils';
import {
	getBooking,
	getCalendarInventories,
	getPricing,
	getProduct,
	getSelectedVariantId,
} from 'Utils/stateUtils';

import {
	ANALYTICS_FLOW_TYPE,
	BOOKING_FLOW_TYPE,
	DEVICE_TYPE,
	F1_EXPERIENCE_DATE_MAP,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const BookNowButton = styled.div<{
	isLoading?: boolean;
	isAvailable?: boolean;
}>`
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
	padding: ${({ isLoading }) => !isLoading && '1.1rem 0 1.3rem'};

	${({ isAvailable }) =>
		!isAvailable &&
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
	selectedVariantId?: any;
	pricing?: any;
	setLoaderView?: (arg: boolean) => void;
	handleNextStepModalClick?: (...args: any[]) => any;
	scrollToVariantSection?: (...args: any[]) => any;
	inventoryData?: any;
};

const ContentBookButtonElements = ({
	booking,
	pricing,
	product,
	selectedVariantId,
	scrollToVariantSection,
	handleNextStepModalClick,
	params,
	setLoaderView,
	inventoryData,
}: ContentBookButtonElementsProps) => {
	const [isLoading, setLoading] = useState(false);

	useEffect(() => {
		if (isLoading && inventoryData) {
			setLoading(false);
		}
	}, [isLoading, inventoryData]);

	const isSeatmap =
		getFlowType(product) === BOOKING_FLOW_TYPE.SEATMAP.toUpperCase();

	const isProductAvailable = () => {
		const { listingPrice } = product;
		return Boolean(listingPrice);
	};

	const handleCTAClick = () => {
		let flowType;
		const isOpenDated = isTourGroupOpenDated(product);
		if (isOpenDated) {
			flowType = isMultiVariantProduct(product)
				? ANALYTICS_FLOW_TYPE.OPEN_DATED_MULTI_VARIANT
				: ANALYTICS_FLOW_TYPE.OPEN_DATED_NO_VARIANT;
		}
		if (isSeatmap && !inventoryData) setLoading(true);
		trackEvent({
			eventName: 'Check Availability Clicked',
			'Experience Date': null,
			...getExperiencePageEventCommonProperties(product),
			...(isOpenDated && { 'Flow Type': flowType }),
		});
		const isMultiVariantCombo = isMultiVariantComboProduct(product);
		const productAvailable = isProductAvailable();
		switch (true) {
			case handleNextStepModalClick !== undefined:
				handleNextStepModalClick?.();
				break;
			case isMultiVariantCombo && !selectedVariantId:
				scrollToVariantSection?.();
				break;
			case productAvailable:
				routeToBookingFlow();
				break;
			default:
				break;
		}
	};

	const getFinalBookingUrl = (bookingUrl: string) => {
		const { id } = product;
		const { protocol, host } = window.location;
		const f1ExperienceDate =
			F1_EXPERIENCE_DATE_MAP[
				String(id) as keyof typeof F1_EXPERIENCE_DATE_MAP
			];
		const urlWithHost = `${protocol}//${host}${bookingUrl}`;

		if (f1ExperienceDate) {
			const urlObject = new URL(urlWithHost);
			urlObject.searchParams.set('date', f1ExperienceDate);
			return urlObject.toString();
		}

		return urlWithHost;
	};

	const routeToBookingFlow = () => {
		setLoaderView?.(true);

		const { pathname, queryString } = getRoutingInfo({
			id: product?.id,
			pricing: pricing ?? {},
			booking,
			validSelectionInfo: {
				lang: params.lang,
			},
			inventoryData,
			product,
			deviceType: DEVICE_TYPE.MOBILE,
		});

		// Workaround regarding TS Location type: Open issue: https://github.com/microsoft/TypeScript/issues/48949
		const windowInstance: Window = window;
		windowInstance.location = getFinalBookingUrl(
			`${pathname}${queryString}`,
		);
	};

	const getCtaText = () => {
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

	return isProductAvailable() ? (
		<div className='block' onClick={handleCTAClick}>
			<a className='block'>
				<BookNowButton isAvailable isLoading={isLoading}>
					<Conditional if={isLoading}>
						<ButtonLoader />
					</Conditional>
					<Conditional if={!isLoading}>
						<LSpan className='btn-text'>{getCtaText()}</LSpan>
					</Conditional>
				</BookNowButton>
			</a>
		</div>
	) : (
		<div className='block'>
			<BookNowButton isAvailable={false}>
				<LSpan className='btn-text'>{strings.CMN_UNAVAILABLE}</LSpan>
			</BookNowButton>
		</div>
	);
};

const mapStateToProps = (state: any, ownProps: any) => {
	const { id } = ownProps.router.query;
	return {
		product: getProduct(state, id),
		booking: getBooking(state, id),
		pricing: getPricing(state, id),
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
