import React from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';
import styled from 'styled-components';

import DateList from 'Containers/common/horizontalDateList';
import SingleDateBlock from 'Containers/common/singleDate';
import SeatmapBottomBar from 'Containers/mobile/seatmapBottomBar';

import BookingFlowTitle from 'Components/common/bookingFlowTitle';
import BookPageBanner from 'Components/common/bookPageBanner';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import PageLoader from 'Components/common/pageLoader';
import LeftRightContent from 'Components/mobile/leftRightContent';

import { CalendarIconSvg } from 'Assets/svg/mobile/bookingPage';

import { trackEvent, trackPageLoaded } from 'Utils/analytics';
import {
	getAnalyticsFlowType,
	isSingleDateProduct as isSingleDateProductFromBookingUtils,
	isUnavailableProduct,
} from 'Utils/bookingFlowUtils';
import { isLttShow, triggerSelectPageEvents } from 'Utils/bookingUtils';
import { getBookPageInstructions } from 'Utils/productUtils';
import {
	getBooking,
	getCalendarInventories,
	getDomainConfig,
	getHost,
	getPriceFetchingStatus,
	getPricing,
	getProduct,
	getSandboxID,
} from 'Utils/stateUtils';

import {
	setBookingDate,
	setBookingTime,
	setBookingTourId,
	setBookingVariantId,
} from 'Actions/booking';

import { ANALYTICS_PROPERTIES } from 'Constants/analytics';
import {
	BOOKING_FLOW_TYPE,
	HARRY_POTTER_CURSED_CHILD_TGID,
	PAGE_TYPE,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

import TimeList from './timeList';

const SelectScreenPageWrapper = styled.div`
	.instructions-banner {
		margin: 1.6rem 0 0.2rem;
	}
`;

type SeatmapSelectScreenProps = {
	id: string;
	product: any;
	pricing: any;
	booking: any;
	onMountDispatch: (...args: any[]) => any;
	onTimeListClose: (...args: any[]) => any;
	selectedTourId?: number;
	inventoryStructure: string;
	inventoryList: any;
	sortedInventoryDates: any;
	tourMap: any;
	setBookingTour: (...args: any[]) => any;
	setBookingVariant: (...args: any[]) => any;
	mbName: string;
	router?: any;
	isPriceFetchInProgress?: any;
	availabilities?: any;
	changeBookingDate?: any;
	host?: any;
};

const SeatmapSelectScreen = ({
	inventoryStructure,
	id,
	product,
	pricing,
	tourMap,
	sortedInventoryDates,
	setBookingTour,
	setBookingVariant,
	mbName,
	router,
	selectedTourId,
	isPriceFetchInProgress,
	availabilities,
	booking,
	changeBookingDate,
	host,
}: SeatmapSelectScreenProps) => {
	// @ts-expect-error TS(2525): Initializer provides no value for this binding ele... Remove this comment to see the full error message
	const { selectedDate } = { booking };
	const [isCalendarOpen, setIsCalendarOpen] = React.useState(false);
	const [showLoader, setShowLoader] = React.useState(false);
	const [constructorHasRun, setConstructorHasRun] = React.useState(false);
	const [pageLoadTracked, setPageLoaded] = React.useState(false);

	const isLtt = isLttShow(host);

	React.useEffect(() => {
		const { listingPrice } = product;
		const { finalPrice, currencyCode } = listingPrice;
		const { tours } = pricing;
		const toursCount = tours?.length;
		triggerSelectPageEvents({
			flowType: getAnalyticsFlowType(pricing, product),
			price: finalPrice,
			currencyCode,
			hasCurrencyParam: router.query?.currencyCode,
			toursCount,
			id,
			mbName: mbName === 'Headout' ? null : mbName,
		});
	}, []);

	React.useEffect(() => {
		if (isLtt) changeBookingDate({ id, date: null });
		setIsCalendarOpen(isLtt && !selectedDate);
	}, []);

	React.useEffect(() => {
		if (!pricing || !product) return; // pageLoader condition.
		setPageLoaded(true);

		if (!pageLoadTracked) {
			trackPageLoaded({
				[ANALYTICS_PROPERTIES.TGID]: Number(id),
				// @ts-expect-error TS(2554): Expected 2 arguments, but got 1.
				[ANALYTICS_PROPERTIES.FLOW_TYPE]: getAnalyticsFlowType(pricing),
				[ANALYTICS_PROPERTIES.MB_NAME]:
					mbName === 'Headout' ? null : mbName,
				pageType: PAGE_TYPE.SELECT,
			});
		}
	}, [pageLoadTracked, pricing, product]);

	const onMoreDatesClick = () => {
		setIsCalendarOpen(true);
		setShowLoader(false);
		trackEvent({
			eventName: 'Calendar Viewed',
			'Tour Group ID': id,
			'Calendar Type': 'popup',
			'Flow Type': BOOKING_FLOW_TYPE.SEATMAP,
		});
	};

	const onCalendarClose = () => {
		setIsCalendarOpen(false);
	};

	const setDefaultTour = () => {
		// For page to function, need to set tourId if single tour product
		if (availabilities.length > 0) {
			const firstDate = sortedInventoryDates?.[0];
			const { tourId } = availabilities.find(
				(inv: any) => inv?.startDate === firstDate,
			);
			const tour = tourMap?.[String(tourId)]?.[0];
			const variantId = tour?.variantId;
			setBookingTour({ id, tourId, defaultSelection: true });
			setBookingVariant({ id, variantId, defaultSelection: true });
		}
	};

	const constructor = () => {
		if (constructorHasRun) return;
		setDefaultTour();
		setConstructorHasRun(true);
	};
	constructor();

	const getMoreDatesHTML = () => {
		const svg = <CalendarIconSvg />;
		return (
			<div className='more-dates-wrapper' onClick={onMoreDatesClick}>
				{svg}
				<a className='more-dates-text'>
					<LSpan>{strings.HORIZONTAL_DATE_LIST.MORE_DATES}</LSpan>
				</a>
			</div>
		);
	};

	const getTourTimeSectionHTML = () => {
		return (
			<div>
				<div>
					<TimeList
						id={id}
						tourId={selectedTourId}
						isSeatmapFlow={true}
					/>
					<SeatmapBottomBar id={id} show={!!selectedTourId} />
				</div>
			</div>
		);
	};

	const getTourTimeSectionTitle = () => {
		if (
			isUnavailableProduct(inventoryStructure) ||
			id === HARRY_POTTER_CURSED_CHILD_TGID
		) {
			return null;
		}
		return strings.VP_TITLE_SHOWTIME;
	};

	const isSingleDateProduct =
		isSingleDateProductFromBookingUtils(inventoryStructure);
	const bookPageInstructions = getBookPageInstructions(product);
	const hasBookPageInstructions = !!bookPageInstructions;

	if (isPriceFetchInProgress) return <PageLoader />;

	return (
		<SelectScreenPageWrapper className='select-screen-page-wrapper m-b-50'>
			{hasBookPageInstructions && (
				// @ts-expect-error TS(2741): Property 'id' is missing in type '{ markdown: any;... Remove this comment to see the full error message
				<BookPageBanner markdown={bookPageInstructions} />
			)}
			<LeftRightContent
				left={
					<BookingFlowTitle
						title={
							isSingleDateProduct
								? strings.VP_TITLE_DATE
								: strings.VP_TITLE_SELECT_DATE
						}
					/>
				}
				className={'p-t-30 p-b-20 p-lr-20'}
			/>
			{!isSingleDateProduct ? (
				<DateList
					// @ts-expect-error TS(2769): No overload matches this call.
					id={id}
					onClickMoreDates={onMoreDatesClick}
					isCalendarOpen={isCalendarOpen}
					isSeatMap
					inventoryStructure={inventoryStructure}
					onClose={onCalendarClose}
					isLtt={isLtt}
				/>
			) : (
				<SingleDateBlock id={id} />
			)}
			<LeftRightContent
				left={<BookingFlowTitle title={getTourTimeSectionTitle()} />}
				className={'p-t-30 p-b-20 p-lr-20'}
			/>
			{getTourTimeSectionHTML()}
			{showLoader && !isCalendarOpen ? (
				<PageLoader className={'more-date-loader'} />
			) : null}
		</SelectScreenPageWrapper>
	);
};

const mapStateToProps = (state: any, ownProps: any) => {
	const { id } = ownProps.router.query;
	const product = getProduct(state, id);
	const pricing = getPricing(state, id);
	const booking = getBooking(state, id);
	const { availabilities, sortedInventoryDates, tourMap } = pricing;
	const { selectedTourId } = getBooking(state, id);
	const { name } = getDomainConfig(state);
	const isPriceFetchInProgress = getPriceFetchingStatus(state, id);
	const host = getHost(state);
	const hsid = getSandboxID(state);
	const inventoryData = getCalendarInventories(state, id);
	const { inventoryStructure } = inventoryData;

	return {
		id,
		product,
		pricing,
		booking,
		selectedTourId,
		inventoryStructure,
		availabilities,
		tourMap,
		sortedInventoryDates,
		mbName: name,
		isPriceFetchInProgress,
		host,
		hsid,
	};
};

const mapDispatchToProps = (dispatch: any) => ({
	onTimeListClose(id: any) {
		dispatch(
			setBookingTourId({ id, tourId: null, defaultSelection: true }),
		);
		dispatch(
			setBookingVariantId({
				id,
				variantId: null,
				defaultSelection: true,
			}),
		);
		// @ts-expect-error TS(2345): Argument of type '{ id: any; time: null; defaultSe... Remove this comment to see the full error message
		dispatch(setBookingTime({ id, time: null, defaultSelection: true }));
	},
	// @ts-expect-error TS(7031): Binding element 'id' implicitly has an 'any' type.
	setBookingTour({ id, tourId, defaultSelection }) {
		dispatch(
			setBookingTourId({
				id,
				tourId: parseInt(tourId, 10),
				defaultSelection,
			}),
		);
	},
	// @ts-expect-error TS(7031): Binding element 'id' implicitly has an 'any' type.
	setBookingVariant({ id, variantId, defaultSelection }) {
		dispatch(
			setBookingVariantId({
				id,
				variantId: Number(variantId),
				defaultSelection,
			}),
		);
	},
	changeBookingDate: setBookingDate,
});

const SeatmapSelectPage = connect(
	mapStateToProps,
	mapDispatchToProps,
)(SeatmapSelectScreen);

export default withRouter(SeatmapSelectPage);
