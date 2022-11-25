import React from 'react';
import { withRouter } from 'next/router';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import styled from 'styled-components';
import { trackEvent, trackPageLoaded } from 'Utils/analytics';
import {
	getBooking,
	getPriceFetchingStatus,
	getPricing,
	getProduct,
	getHost,
	getSandboxID,
} from 'Utils/stateUtils';
import {
	setBookingTime,
	setBookingTourId,
	setBookingVariantId,
	setBookingDate,
} from 'Actions/booking';
import LeftRightContent from 'Components/mobile/leftRightContent';
import BookingFlowTitle from 'Components/common/bookingFlowTitle';
import SingleDateBlock from 'Containers/common/singleDate';
import TimeList from './timeList';
import PageLoader from 'Components/common/pageLoader';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import DateList from 'Containers/common/horizontalDateList';
import SeatmapBottomBar from './seatmapBottomBar';
import BookPageBanner from 'Components/common/bookPageBanner';
import { strings } from 'Constants/strings';
import { BOOKING_FLOW_TYPE, PAGE_TYPE } from 'Constants/constants';
import {
	getAnalyticsFlowType,
	isSingleDateProduct as isSingleDateProductFromBookingUtils,
	isUnavailableProduct,
} from 'Utils/bookingFlowUtils';
import { getBookPageInstructions } from 'Utils/productUtils';
import { CalendarIconSvg } from 'Assets/svg/mobile/bookingPage';
import { ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { getDomainConfig } from 'Utils/stateUtils';
import { triggerSelectPageEvents, isLttShow } from 'Utils/bookingUtils';
import { getABTestingVariantBySandboxId } from 'Utils/experiments/experimentUtils';
import { EXPERIMENT_NAMES, VARIANTS } from 'Constants/experiments';
import cookies from 'nookies';

const SelectScreenPageWrapper = styled.div`
	.instructions-banner {
		margin: 1.6rem 0 0.2rem;
	}
`;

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
	hsid,
}) => {
	const { selectedDate } = { booking };
	const [isCalendarOpen, setIsCalendarOpen] = React.useState(false);
	const [calendarComp, setCalendarComp] = React.useState(null);
	const [showLoader, setShowLoader] = React.useState(false);
	const [constructorHasRun, setConstructorHasRun] = React.useState(false);
	const [pageLoadTracked, setPageLoaded] = React.useState(false);

	const isLtt = isLttShow(host);
	const [isLttExperiment, setIsLttExperiment] = React.useState(false);
	const [isLttExperimentTracked, setIsLttExperimentTracked] =
		React.useState(false);

	React.useEffect(() => {
		const { listingPrice } = product;
		const { finalPrice, currencyCode } = listingPrice;
		const { tours } = pricing;
		const toursCount = tours?.length;
		triggerSelectPageEvents({
			flowType: getAnalyticsFlowType(pricing),
			price: finalPrice,
			currencyCode,
			hasCurrencyParam: router.query?.currencyCode,
			toursCount,
			id,
			mbName: mbName === 'Headout' ? null : mbName,
		});
	}, []);

	React.useEffect(() => {
		if (isLtt && isLttExperiment) changeBookingDate({ id, date: null });
		setIsCalendarOpen(isLtt && !selectedDate && isLttExperiment);
	}, [isLttExperiment]);

	React.useEffect(() => {
		if (!pricing || !product) return; // pageLoader condition.
		setPageLoaded(true);

		if (!pageLoadTracked) {
			trackPageLoaded({
				[ANALYTICS_PROPERTIES.TGID]: Number(id),
				[ANALYTICS_PROPERTIES.FLOW_TYPE]: getAnalyticsFlowType(pricing),
				[ANALYTICS_PROPERTIES.MB_NAME]:
					mbName === 'Headout' ? null : mbName,
				pageType: PAGE_TYPE.SELECT,
			});
		}
	}, [pageLoadTracked, pricing, product]);

	React.useEffect(() => {
		if (hsid === '' || isLttExperimentTracked) return;

		if (!isLttExperimentTracked && isLtt) {
			setIsLttExperimentTracked(true);
			const variant = getABTestingVariantBySandboxId(
				EXPERIMENT_NAMES.LTD_SELECT_SCREEN,
				hsid,
			);
			setIsLttExperiment(
				variant === VARIANTS.SHOW_NEW_SELECT ||
					cookies.get()['force-sl-ck'] === 'true',
			);
		}
	}, [hsid]);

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
				inv => inv?.startDate === firstDate,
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
		if (isUnavailableProduct(inventoryStructure)) {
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
					id={id}
					onClickMoreDates={onMoreDatesClick}
					isCalendarOpen={isCalendarOpen}
					isSeatMap
					inventoryStructure={inventoryStructure}
					onClose={onCalendarClose}
					isLtt={isLtt && isLttExperiment}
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

SeatmapSelectScreen.propTypes = {
	id: PropTypes.string.isRequired,
	product: PropTypes.object.isRequired,
	pricing: PropTypes.object.isRequired,
	booking: PropTypes.object.isRequired,
	onMountDispatch: PropTypes.func.isRequired,
	onTimeListClose: PropTypes.func.isRequired,
	selectedTourId: PropTypes.number,
	inventoryStructure: PropTypes.string.isRequired,
	inventoryList: PropTypes.object.isRequired,
	sortedInventoryDates: PropTypes.object.isRequired,
	tourMap: PropTypes.object.isRequired,
	setBookingTour: PropTypes.func.isRequired,
	setBookingVariant: PropTypes.func.isRequired,
	mbName: PropTypes.string.isRequired,
};

const mapStateToProps = (state, ownProps) => {
	const { id } = ownProps.router.query;
	const product = getProduct(state, id);
	const pricing = getPricing(state, id);
	const booking = getBooking(state, id);
	const {
		inventoryStructure,
		availabilities,
		sortedInventoryDates,
		tourMap,
	} = pricing;
	const { selectedTourId } = getBooking(state, id);
	const { name } = getDomainConfig(state);
	const isPriceFetchInProgress = getPriceFetchingStatus(state, id);
	const host = getHost(state);
	const hsid = getSandboxID(state);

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

const mapDispatchToProps = dispatch => ({
	onTimeListClose(id) {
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
		dispatch(setBookingTime({ id, time: null, defaultSelection: true }));
	},
	setBookingTour({ id, tourId, defaultSelection }) {
		dispatch(
			setBookingTourId({
				id,
				tourId: parseInt(tourId, 10),
				defaultSelection,
			}),
		);
	},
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
