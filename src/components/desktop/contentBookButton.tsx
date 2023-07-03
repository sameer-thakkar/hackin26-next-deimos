import React, { useEffect, useRef, useState } from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';
import styled from 'styled-components';

import LSpan from 'Components/common/localizedTags/localizedSpan';

import {
	getExperiencePageEventCommonProperties,
	trackEvent,
} from 'Utils/analytics';
import {
	isTourGroupOpenDated,
	routeToBookingFlow,
} from 'Utils/bookingFlowUtils';
import {
	getFlowType,
	hasComboVariants,
	isMultiVariantComboProduct,
	isMultiVariantProduct,
} from 'Utils/productUtils';
import {
	getBooking,
	getCalendarInventories,
	getProduct,
} from 'Utils/stateUtils';

import {
	ANALYTICS_FLOW_TYPE,
	BOOKING_FLOW_TYPE,
	BUTTON_LOADER_URL,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';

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
		(props as any).isProductAvailable
			? `cursor: pointer;`
			: `
        background: ${colors.GREY['9A']};
		pointer-events: none;
		&:hover {
			cursor: default;
		}`}

	&:hover {
		box-shadow: 0 8px 15px rgba(128, 0, 255, 0.3);
	}
`;

type ContentBookButtonProps = {
	product?: any;
	booking: any;
	inventoryData?: any;
	openDateCalendar: (...args: any[]) => any;
	scrollToVariantSection?: (...args: any[]) => any;
	lang?: any;
};

const ContentBookButton = ({
	product,
	booking,
	openDateCalendar,
	lang,
	scrollToVariantSection,
	inventoryData,
}: ContentBookButtonProps) => {
	const [isLoading, setLoading] = useState(false);
	const lottieContainerRef = useRef<HTMLDivElement>(null);

	useEffect(() => {
		if (!isLoading || !lottieContainerRef.current) return;
		import('lottie-web').then(lottieWebInstance => {
			lottieWebInstance.default.loadAnimation({
				autoplay: true,
				loop: true,
				renderer: 'svg',
				rendererSettings: { preserveAspectRatio: 'xMidYMid' },
				path: BUTTON_LOADER_URL,
				// @ts-expect-error
				container: lottieContainerRef.current,
			});
		});
	}, [isLoading]);

	useEffect(() => {
		if (isLoading && inventoryData && lottieContainerRef.current) {
			setLoading(false);
			lottieContainerRef.current.innerHTML = '';
			goToNextStage();
		}
	}, [isLoading, inventoryData]);

	if (!booking) return null;
	const { id, listingPrice } = product;
	const { selectedDate, selectedVariantId } = booking;
	const isProductAvailable = Boolean(listingPrice);
	const isMultiVariant = isMultiVariantComboProduct(product);
	const isOpenDated = isTourGroupOpenDated(product);
	const isSeatmap =
		getFlowType(product) === BOOKING_FLOW_TYPE.SEATMAP.toUpperCase();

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
		if (isSeatmap && !inventoryData) setLoading(true);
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
			const isRouteToBookingFlow =
				(selectedDate ||
					(isMultiVariant && selectedVariantId) ||
					(!isMultiVariant && hasComboVariants(product)) ||
					isOpenDated) &&
				getFlowType(product) !==
					BOOKING_FLOW_TYPE.SEATMAP.toUpperCase();
			if (isRouteToBookingFlow) {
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
			ref={lottieContainerRef}
			isProductAvailable={isProductAvailable && !isDisabled}
			// @ts-expect-error TS(2769): No overload matches this call.
			onClick={isProductAvailable ? onClick : null}
		>
			{!isLoading && (
				<LSpan className='book-now-btn-text'>{getCTAText()}</LSpan>
			)}
		</BookNowButton>
	);
};

const mapStateToProps = (state: any, ownProps: any) => {
	const { id, lang } = ownProps.router.query;
	return {
		product: getProduct(state, id),
		booking: getBooking(state, id),
		inventoryData: getCalendarInventories(state, id),
		location: ownProps.router,
		lang,
	};
};

export default withRouter(connect(mapStateToProps)(ContentBookButton));
