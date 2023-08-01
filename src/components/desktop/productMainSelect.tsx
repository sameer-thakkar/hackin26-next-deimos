import React from 'react';
import Router from 'next/router';
import styled from 'styled-components';

import withCookies from 'HOC/withCookies';

import HeadoutPitch from 'Containers/common/headoutPitch';
import BookingFlowHeader from 'Containers/desktop/bookingFlowHeader';

import BookPageBanner from 'Components/common/bookPageBanner';
import PageLoader from 'Components/common/pageLoader';

import { trackPageLoaded } from 'Utils/analytics';
import {
	bookingFlowPush,
	getAnalyticsFlowType,
	getCurrentBookingStage,
	skipDateSelection,
} from 'Utils/bookingFlowUtils';
import { triggerSelectPageEvents } from 'Utils/bookingUtils';
import { checkIsLivePricingEnabled } from 'Utils/livePricingUtils';
import {
	getAddressAsString,
	getBookPageInstructions,
} from 'Utils/productUtils';
import { getLocationObjectFromRouter } from 'Utils/urlUtils';

import { ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { PAGE_TYPE } from 'Constants/constants';
import { strings } from 'Constants/strings';

import BookingCardBooking from '../common/bookingCardBooking';
import LSpan from '../common/localizedTags/localizedSpan';

import DatePickerBig from './datePickerBig';
import SupportCard from './supportCard';

const ProductBookingWrapper = styled.div`
	.instructions-banner {
		margin-top: 1.2rem;
		margin-bottom: 4rem;

		.markdown-container {
			width: 70rem;
		}
	}
`;

type Props = {
	id?: string;
	product?: any;
	pricing?: any;
	booking?: any;
	location?: any;
	currentCity?: any;
	onDateChange?: (...args: any[]) => any;
	onTimeChange?: (...args: any[]) => any;
	host?: string;
	seatSVG?: string;
	availableSeatsMap?: any;
	bookingFlowStage?: string;
	domainConfig?: any;
	cookies?: any;
	isSvg?: any;
	router?: any;
	isPriceFetchInProgress?: any;
};

const ProductMainSelect = ({
	id,
	booking,
	product,
	currentCity,
	pricing,
	isSvg,
	router,
	domainConfig,
	onDateChange,
	onTimeChange,
	isPriceFetchInProgress,
}: Props) => {
	const [pageLoadTracked, setPageLoaded] = React.useState(false);

	React.useEffect(() => {
		const { listingPrice, livePricingSupported } = product;

		const { finalPrice, currencyCode } = listingPrice ?? {};
		const flowType = getAnalyticsFlowType(pricing, product);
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
	}, []);

	React.useEffect(() => {
		if (product) {
			// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
			onTimeChange(null);
		}
	}, []);

	React.useEffect(() => {
		if (!pricing || !product) return; // pageLoader condition.
		setPageLoaded(true);

		if (!pageLoadTracked) {
			const flowType = getAnalyticsFlowType(pricing);
			const mbName =
				domainConfig.name === 'Headout' ? null : domainConfig.name;
			trackPageLoaded({
				[ANALYTICS_PROPERTIES.TGID]: Number(id),
				[ANALYTICS_PROPERTIES.FLOW_TYPE]: flowType,
				[ANALYTICS_PROPERTIES.MB_NAME]: mbName,
				pageType: PAGE_TYPE.SELECT,
			});
		}
	}, [pageLoadTracked, pricing, product]);

	const onDateChangeHandler = (date: any) => {
		// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
		onDateChange(date);
	};

	const onGoBackClicked = () => {
		Router.back();
	};

	const goToNextStage = (date: any) => {
		const { selectedTourId, selectedVariantId } = booking;
		const { query, pathname, asPath } = router;
		const location = getLocationObjectFromRouter(query, pathname, asPath);
		const currentStage = getCurrentBookingStage(location);
		const stage = skipDateSelection(currentStage);
		bookingFlowPush({
			id,
			stage,
			date,
			tourId: selectedTourId,
			variantId: selectedVariantId,
		});
	};

	if (booking && product && pricing) {
		if (isPriceFetchInProgress) return <PageLoader />;

		if (booking && product && pricing) {
			const { selectedDate, selectedTime } = booking;
			const { name, averageRating } = product;
			const address = getAddressAsString(product);
			const bookPageInstructions = getBookPageInstructions(product);
			const hasBookPageInstructions = !!bookPageInstructions;

			return (
				<ProductBookingWrapper className='product-booking-wrapper'>
					<BookingFlowHeader />
					<div className='product-page-wrapper product-select-wrapper'>
						<div className='product-page-pane-wrapper'>
							<div className='product-page-center'>
								{hasBookPageInstructions && !isSvg && (
									// @ts-expect-error TS(2741): Property 'id' is missing in type '{ markdown: any;... Remove this comment to see the full error message
									<BookPageBanner
										markdown={bookPageInstructions}
									/>
								)}
								<div className='before-date-wrapper'>
									<div className='product-booking-header'>
										<LSpan>
											{strings.BBC_CTA_PICK_DATE}
										</LSpan>
									</div>
									<DatePickerBig
										onDateChange={onDateChange}
										goToNextStage={goToNextStage}
									/>
								</div>
							</div>
							<div className='product-page-right'>
								<BookingCardBooking
									name={name}
									address={address}
									avgRating={averageRating}
									selectedDate={selectedDate}
									selectedTime={selectedTime}
								/>
								{/* @ts-expect-error TS(2769): No overload matches this call. */}
								<SupportCard currentCity={currentCity} />
								<HeadoutPitch />
							</div>
						</div>
					</div>
				</ProductBookingWrapper>
			);
		}
	}
	return null;
};

export default withCookies(ProductMainSelect);
