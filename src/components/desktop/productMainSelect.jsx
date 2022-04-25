import React from 'react';
import Router from 'next/router';
import withCookies from 'HOC/withCookies';
import PropTypes from 'prop-types';
import styled from 'styled-components';
import DatePickerBig from './datePickerBig';
import BookingCardBooking from '../common/bookingCardBooking';
import SupportCard from './supportCard';
import HeadoutPitch from '../common/headoutPitch';
import {
	getAddressAsString,
	getBookPageInstructions,
} from 'Utils/productUtils';
import {
	bookingFlowPush,
	getCurrentBookingStage,
	skipDateSelection,
	getAnalyticsFlowType,
} from 'Utils/bookingFlowUtils';
import BookingFlowHeader from 'Containers/desktop/bookingFlowHeader';
import BookPageBanner from 'Components/common/bookPageBanner';
import LSpan from '../common/localizedTags/localizedSpan';
import { strings } from 'Constants/strings';
import { getLocationObjectFromRouter } from 'Utils/urlUtils';
import { trackPageLoaded } from 'Utils/analytics';
import { PAGE_TYPE } from 'Constants/constants';
import { ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { triggerSelectPageEvents } from 'Utils/bookingUtils';
import PageLoader from 'Components/common/pageLoader';

const ProductBookingWrapper = styled.div`
	.instructions-banner {
		margin-top: 1.2rem;
		margin-bottom: 4rem;

		.markdown-container {
			width: 70rem;
		}
	}
`;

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
}) => {
	const [pageLoadTracked, setPageLoaded] = React.useState(false);

	React.useEffect(() => {
		const { listingPrice } = product;

		const { finalPrice, currencyCode } = listingPrice;
		const flowType = getAnalyticsFlowType(pricing);
		const mbName =
			domainConfig.name === 'Headout' ? null : domainConfig.name;
		const { tours } = pricing;
		const toursCount = tours?.length;

		triggerSelectPageEvents({
			flowType,
			price: finalPrice,
			currencyCode,
			hasCurrencyParam: router.query?.currencyCode,
			toursCount,
			id,
			mbName,
		});
	}, []);

	React.useEffect(() => {
		if (product) {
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

	const onDateChangeHandler = date => {
		onDateChange(date);
	};

	const svg = require('Static/svg/booking-page.svg');

	const onGoBackClicked = () => {
		Router.back();
	};

	const goToNextStage = date => {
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

ProductMainSelect.propTypes = {
	id: PropTypes.string,
	product: PropTypes.object,
	pricing: PropTypes.object,
	booking: PropTypes.object,
	location: PropTypes.object,
	currentCity: PropTypes.object,
	onDateChange: PropTypes.func,
	onTimeChange: PropTypes.func,
	host: PropTypes.string,
	seatSVG: PropTypes.string,
	availableSeatsMap: PropTypes.object,
	bookingFlowStage: PropTypes.string,
	domainConfig: PropTypes.object,
	cookies: PropTypes.object,
};

export default withCookies(ProductMainSelect);
