import React, { useCallback, useEffect, useMemo } from 'react';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import { Button } from '@headout/eevee';

import Calendar from 'Containers/common/calendar';
import DynamicTimeList from 'Containers/mobile/dynamicTimeList';

import Conditional from 'Components/common/conditional';
import SlideUpPopup from 'Components/mobile/slideUpPopup';

import { trackEvent, trackPageLoaded } from 'Utils/analytics';
import {
	bookingFlowPush,
	bookingFlowReplace,
	getAnalyticsFlowType,
} from 'Utils/bookingFlowUtils';
import { triggerSelectPageEvents } from 'Utils/bookingUtils';
import { checkIsLivePricingEnabled } from 'Utils/livePricingUtils';

import { ANALYTICS_PROPERTIES } from 'Constants/analytics';
import {
	BOOKING_FLOW_STAGE,
	BOOKING_FLOW_TYPE,
	PAGE_TYPE,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

const SelectContainer = styled.div`
	.calendar-main-wrapper {
		z-index: 998;
	}
	.slideup-popup-content-wrapper {
		height: max-content;
		padding-bottom: 0;
	}
`;

const TimeSelectorContainer = styled.div`
	display: grid;
	padding-bottom: 3.75rem;
`;

const ButtonWrapper = styled.div`
	padding: 1rem 1.5rem 1.25rem;
	box-shadow: 0px -2px 12px rgba(84, 84, 84, 0.1);
	position: fixed;
	bottom: 0;
	left: 0;
	width: 100%;
`;

const ProductMainSelect = (props: any) => {
	const [pageLoadTracked, setPageLoadTracked] = React.useState();

	const { id, booking, pricing, onTimeChange, onDateChange, params } = props;
	const { lang } = params;
	const { selectedDate, selectedTime, selectedTourId, selectedVariantId } =
		booking;
	const { inventoryMapByDateTime } = pricing;
	const isSingleTime = useMemo(() => {
		return (
			Object.keys(inventoryMapByDateTime?.[selectedDate] ?? {})
				?.length === 1
		);
	}, [inventoryMapByDateTime, selectedDate]);

	React.useEffect(() => {
		const { id, product, pricing, domainConfig, router } = props;
		const { listingPrice, livePricingSupported } = product;
		const { finalPrice, currencyCode } = listingPrice;
		const flowType = getAnalyticsFlowType(product);
		const mbName =
			domainConfig.name === 'Headout' ? null : domainConfig.name;
		const { tours } = pricing;
		const toursCount = tours?.length;

		const isLivePricingEnabled = checkIsLivePricingEnabled(
			PAGE_TYPE.BOOKING,
			livePricingSupported,
		);

		triggerSelectPageEvents({
			flowType,
			price: finalPrice,
			currencyCode,
			hasCurrencyParam: router.query?.currencyCode,
			toursCount,
			id,
			mbName,
			isLivePricingEnabled,
		});
		if (product) {
			onTimeChange(null);
		}
		if (product && pricing) {
			if (!pricing || !product) return; // pageLoader condition.
			// @ts-expect-error TS(2345): Argument of type 'true' is not assignable to param... Remove this comment to see the full error message
			setPageLoadTracked(true);
			if (!pageLoadTracked) {
				trackPageLoaded({
					[ANALYTICS_PROPERTIES.TGID]: Number(id),
					[ANALYTICS_PROPERTIES.FLOW_TYPE]:
						getAnalyticsFlowType(product),
					[ANALYTICS_PROPERTIES.MB_NAME]:
						domainConfig.name === 'Headout'
							? null
							: domainConfig.name,
					pageType: PAGE_TYPE.SELECT,
				});
				trackEvent({
					eventName: 'Calendar Viewed',
					'Tour Group ID': id,
					'Calendar Type': 'flow',
					'Flow Type': BOOKING_FLOW_TYPE.SVG,
				});
			}
		}
	}, []);

	const goToNextStage = useCallback(() => {
		const stage = BOOKING_FLOW_STAGE.SVG_VARIANT;

		if (isSingleTime) {
			bookingFlowReplace({
				id,
				lang,
				stage,
				date: selectedDate,
				time: selectedTime,
				tourId: selectedTourId,
				variantId: selectedVariantId,
			});
		} else {
			bookingFlowPush({
				id,
				lang,
				stage,
				date: selectedDate,
				time: selectedTime,
				tourId: selectedTourId,
				variantId: selectedVariantId,
			});
		}

		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [
		id,
		lang,
		selectedDate,
		selectedTime,
		selectedTourId,
		selectedVariantId,
		isSingleTime,
		inventoryMapByDateTime,
	]);

	useEffect(() => {
		if (selectedDate && isSingleTime) {
			goToNextStage();
		}
	}, [goToNextStage, isSingleTime, selectedDate]);

	return (
		<SelectContainer className='product-page-wrapper product-booking-wrapper'>
			<Calendar
				id={id}
				isSvg
				onClose={() => {}} // empty function, as the calendar takes the complete viewport
				useGetTicketsClicked={isSingleTime}
				isGetTicketsClicked
				animateClosing={
					props.product?.flowType !== BOOKING_FLOW_TYPE.SVG
				}
			/>

			<Conditional if={selectedDate && !isSingleTime}>
				<SlideUpPopup
					onClose={() => {
						onDateChange(null);
						onTimeChange(null);
					}}
					heading={strings.SELECT_TIME}
				>
					<TimeSelectorContainer>
						<DynamicTimeList
							id={id}
							// @ts-expect-error TS(7031): Binding element 'time' implicitly has an 'any' typ... Remove this comment to see the full error message
							onTimeChange={({ time }) => {
								// @ts-expect-error TS(2554): Expected 0 arguments, but got 1.
								goToNextStage({ date: selectedDate, time });
							}}
						/>
						<ButtonWrapper>
							<Button
								as={'button'}
								state={!selectedTime ? 'disabled' : 'default'}
								primaryText={strings.NEXT}
								onClick={goToNextStage}
								data-qa-marker='product-main-select-next-button'
								data-qa-id='product-main-select-next-button'
							/>
						</ButtonWrapper>
					</TimeSelectorContainer>
				</SlideUpPopup>
			</Conditional>
		</SelectContainer>
	);
};

export default ProductMainSelect;
