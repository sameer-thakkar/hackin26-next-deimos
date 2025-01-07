import React from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';
/* eslint-disable-next-line no-restricted-imports */
import styled, { css } from 'styled-components';

import BookPageBanner from 'Components/common/bookPageBanner';
import { BrandLoader } from 'Components/common/brandLoader';
import TimeSlotSelection from 'Components/mobile/timeSlotSelection';
import TourTimeSelection from 'Components/mobile/tourTimeSelection';

import { requestFullScreen } from 'Utils/addressBarCollapseUtils';
import {
	bookingFlowPush,
	bookingFlowReplace,
	getAnalyticsFlowType,
} from 'Utils/bookingFlowUtils';
import { triggerSelectPageEvents } from 'Utils/bookingUtils';
import { checkIsLivePricingEnabled } from 'Utils/livePricingUtils';
import { mapDispatchToProps, mapStateToProps } from 'Utils/mappedProps';
import { getDateWeekRange } from 'Utils/pricingUtils';
import {
	getBookPageInstructions,
	hasMultipleAvailableVariants,
} from 'Utils/productUtils';

import {
	BOOKING_FLOW_STAGE,
	BOOKING_FLOW_SUBSTAGE,
	PAGE_TYPE,
} from 'Constants/constants';

const ScreenWrapper = styled.div`
	${({
		// @ts-expect-error TS(2339): Property 'hasBookPageInstructions' does not exist ... Remove this comment to see the full error message
		hasBookPageInstructions,
	}) =>
		hasBookPageInstructions
			? css`
					overflow-x: unset;

					.tour-time-selection-wrapper {
						position: relative;

						.seat-time-selector-wrapper {
							position: sticky;
							top: 3.5rem;
							height: fit-content;
						}

						.times-wrapper {
							padding-top: 0;
							margin-top: 1.875rem;
						}
					}

					.instructions-banner {
						margin: 1rem 0 2rem;
					}
			  `
			: css`
					.seat-time-selector-wrapper {
						top: 3.5rem;
					}

					.times-wrapper {
						padding-top: 20.75rem;
					}
			  `}
`;

type Props = {
	id?: string;
	product: any;
	pricing: any;
	booking: any;
	currentCity: any;
	seatSVG?: string;
	onStageChange: (...args: any[]) => any;
	availableSeatsMap?: any;
	bookingFlowStage?: string;
	location?: any;
	onFetchPricing: (...args: any[]) => any;
	params: any;
	children: React.ReactNode;
};

class SvgTourScreen extends React.Component<Props> {
	componentDidMount() {
		const {
			id,
			// @ts-expect-error TS(2339): Property 'onFetchPricingForDateRange' does not exi... Remove this comment to see the full error message
			onFetchPricingForDateRange,
			booking,
			pricing,
			product,
			// @ts-expect-error TS(2339): Property 'domainConfig' does not exist on type '... Remove this comment to see the full error message
			domainConfig,
			// @ts-expect-error TS(2339): Property 'router' does not exist on type 'SvgTou... Remove this comment to see the full error message
			router,
		} = this.props;
		const {
			selectedDate,
			selectedVariantId: variantId,
			selectedTime,
			language: lang,
		} = booking;
		const { inventoryMapByDate } = pricing ?? {};
		let isInventoryDataAvailable = inventoryMapByDate?.[selectedDate];

		if (!isInventoryDataAvailable) {
			const { fromDate, toDate } = getDateWeekRange({ selectedDate });
			onFetchPricingForDateRange({
				productId: id,
				fromDate,
				toDate,
				selectedDate,
				variantId,
				lang,
			});
		}
		const flowType = getAnalyticsFlowType(product);
		const mbName =
			domainConfig.name === 'Headout' ? null : domainConfig.name;
		const { tours } = pricing;
		const toursCount = tours?.length;

		const { listingPrice, livePricingSupported } = product ?? {};
		const { finalPrice, currencyCode } = listingPrice ?? {};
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

		if (!selectedTime) this.tryAutoSelect();
		requestFullScreen();
		// scroll to the top to make sure book instructions banner is visible
		window.scroll(0, 0);
	}

	onDateChange = (date: any) => {
		const {
			product: { id },
			// @ts-expect-error TS(2339): Property 'onDateChange' does not exist on type 'Re... Remove this comment to see the full error message
			onDateChange,
		} = this.props;
		onDateChange({ id, date });
		// @ts-expect-error TS(2554): Expected 2 arguments, but got 1.
		this.onTimeChange(null);
	};

	onTimeChange = (time: any, defaultSelection: any) => {
		const {
			product: { id },
			// @ts-expect-error TS(2339): Property 'onTimeChange' does not exist on type 'Re... Remove this comment to see the full error message
			onTimeChange,
		} = this.props;
		onTimeChange({ id, time, defaultSelection });
	};

	// @ts-expect-error TS(7031): Binding element 'time' implicitly has an 'any' typ... Remove this comment to see the full error message
	onSlotChange = ({ time, tourId, variantId }, auto = false) => {
		const {
			product: { id },
			// @ts-expect-error TS(2339): Property 'onSlotChange' does not exist on type 'Re... Remove this comment to see the full error message
			onSlotChange,
			// @ts-expect-error TS(2339): Property 'onVariantChange' does not exist on type ... Remove this comment to see the full error message
			onVariantChange,
			pricing,
		} = this.props;
		onSlotChange({ id, pricing, time, tourId });
		onVariantChange({ id, variantId, defaultSelection: false });
		this.onStageChange(tourId, variantId, auto);
	};

	onSeatMapChange = ({ seatMapInfo }: any) => {
		const {
			product: { id },
			// @ts-expect-error TS(2339): Property 'onSeatMapChange' does not exist on type ... Remove this comment to see the full error message
			onSeatMapChange,
		} = this.props;
		onSeatMapChange({ id, seatMapInfo });
	};

	// @ts-expect-error TS(7006): Parameter 'tourId' implicitly has an 'any' type.
	onStageChange = (tourId, variantId, auto = false) => {
		const {
			product: { id },
			params: { lang },
			booking: { selectedDate, selectedTime },
		} = this.props;
		const stage = BOOKING_FLOW_STAGE.SVG_VARIANT;
		const subStage = BOOKING_FLOW_SUBSTAGE.PAX;
		const flowParams = {
			id,
			lang,
			stage,
			subStage,
			date: selectedDate,
			time: selectedTime,
			tourId,
			variantId,
		};
		if (auto) {
			bookingFlowReplace(flowParams);
		} else {
			bookingFlowPush(flowParams);
		}
	};

	tryAutoSelect = () => {
		const { pricing, booking } = this.props;
		const { selectedDate } = booking;
		if (!selectedDate) return;

		const { inventoryMapByDateTime } = pricing;
		const availableTimeSlots =
			Object.keys(inventoryMapByDateTime?.[selectedDate] ?? {}) ?? [];

		// auto select time if tour is single time.
		if (availableTimeSlots.length === 1)
			this.onTimeChange(availableTimeSlots[0], true);
	};

	render() {
		const {
			id,
			seatSVG,
			pricing,
			booking,
			availableSeatsMap,
			children,
			// @ts-expect-error TS(2339): Property 'isPriceFetchInProgress' does not exist o... Remove this comment to see the full error message
			isPriceFetchInProgress,
			product,
		} = this.props;

		if (isPriceFetchInProgress) {
			return <BrandLoader isLoading />;
		}

		const { selectedDate, selectedTime } = booking;
		const { seatingChartUpload } = pricing;
		const bookPageInstructions = getBookPageInstructions(product);
		const hasBookPageInstructions = !!bookPageInstructions;

		return (
			<ScreenWrapper
				// @ts-expect-error TS(2769): No overload matches this call.
				hasBookPageInstructions={hasBookPageInstructions}
				className='product-page-wrapper product-booking-wrapper'
			>
				{hasBookPageInstructions && (
					<BookPageBanner id={id} markdown={bookPageInstructions} />
				)}
				<div className='after-date-wrapper'>
					{!hasMultipleAvailableVariants(product) ? (
						<TimeSlotSelection onStageChange={this.onStageChange} />
					) : (
						<TourTimeSelection
							// @ts-expect-error TS(2769): No overload matches this call.
							id={id}
							booking={booking}
							seatSVG={seatingChartUpload ? seatSVG : null}
							pricing={pricing}
							date={selectedDate}
							filteredTime={selectedTime}
							onTimeChange={this.onTimeChange}
							onStageChange={this.onStageChange}
							onSlotChange={this.onSlotChange}
							availableSeatsMap={availableSeatsMap}
							onDateChange={this.onDateChange}
						/>
					)}
				</div>
				{children}
			</ScreenWrapper>
		);
	}
}

const SvgTourPage = withRouter(
	connect(mapStateToProps, mapDispatchToProps)(SvgTourScreen),
);

export default SvgTourPage;
