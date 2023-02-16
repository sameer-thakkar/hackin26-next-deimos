import React from 'react';
import PropTypes from 'prop-types';
import styled from 'styled-components';
import { TextBlock } from '@headout/aer';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';
import dynamic from 'next/dynamic';
import {
	getBooking,
	getDomainConfig,
	getPriceFetchingStatus,
	getPricing,
	getProduct,
	getCalendarInventories,
} from 'Utils/stateUtils';
import { trackEvent, trackPageLoaded } from 'Utils/analytics';
import {
	getAnalyticsFlowType,
	getBookingFlowRoute,
	getBookingFlowUrl,
	isSingleDateProduct as isSingleDateProductFromBookingFlowUtils,
	isSingleTourProduct,
	isUnavailableProduct,
} from 'Utils/bookingFlowUtils';
import { getCheckoutMetadataRequestObject } from 'Utils/checkoutScreenUtils';
import { fetchCheckoutMetadata } from 'Thunks/checkoutMetadata';
import {
	setBookingTime,
	setBookingTourId,
	setBookingVariantId,
} from 'Actions/booking';
import SingleDateBlock from '../common/singleDate';
import TimeList from './timeList';
import PageLoader from 'Components/common/pageLoader';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import DateList from 'Containers/common/horizontalDateList';
import BottomBar from './bottomBar';
import { strings } from 'Constants/strings';
import {
	BOOKING_FLOW_STAGE,
	BOOKING_FLOW_SUBSTAGE,
	MWEB_DRAWER_TYPES,
	PAGE_TYPE,
	TOUR_FLOW_TYPE,
} from 'Constants/constants';
import Conditional from 'Components/common/conditional';
import BookPageBanner from 'Components/common/bookPageBanner';
import { getLocationObjectFromRouter } from 'Utils/urlUtils';
import { getBookPageInstructions } from 'Utils/productUtils';
import { CalendarIconSvg } from 'Assets/svg/mobile/bookingPage';
import { triggerSelectPageEvents } from 'Utils/bookingUtils';
import TourWrapperSection from 'Containers/common/tourWrapper';
import TYPE_LABELS from 'Static/typography/labels';

const PromoBanner = dynamic(() => import('Components/common/promoBanner'));

const SelectScreenWrapper = styled.div`
	display: flex;
	row-gap: 4rem;
	flex-direction: column;
	margin: ${({ hasBookPageInstructions }) =>
		hasBookPageInstructions ? '1.6rem auto 3.2rem' : '3.2rem auto'};

	.page-loader {
		z-index: 10;
		position: fixed;
	}
`;

const Section = styled.div`
	display: flex;
	flex-direction: column;
	row-gap: 2.4rem;
	& > p {
		margin-left: 2.4rem;
	}
`;

const SingleTourTimeList = styled.div`
	margin: 0 2.4rem;
	.single-time-slot-mode {
		margin: 0;
	}
`;

class SelectScreen extends React.Component {
	static propTypes = {
		id: PropTypes.string,
		children: PropTypes.node,
		params: PropTypes.object,
		location: PropTypes.object,
		product: PropTypes.object,
		pricing: PropTypes.object,
		booking: PropTypes.object,
		onMountDispatch: PropTypes.func,
		onTimeListClose: PropTypes.func,
		selectedDate: PropTypes.string,
		selectedTourId: PropTypes.number,
		selectedVariantId: PropTypes.number,
		selectedTime: PropTypes.string,
		setBookingVariant: PropTypes.func.isRequired,
		setBookingTour: PropTypes.func.isRequired,
	};

	state = {
		isCalendarOpen: false,
		calendarComp: null,
		showLoader: false,
		isNextAvailableDateClick: false,
		showPromoBanner: false,
	};

	componentDidMount() {
		const { pricing, product, router, domainConfig } = this.props;
		const { couponCode } = router.query;
		if (couponCode) this.setState({ showPromoBanner: true });
		const { listingPrice, id } = product;
		if (!listingPrice) return;
		const mbName =
			domainConfig.name === 'Headout' ? null : domainConfig.name;

		const { tours } = pricing;
		const toursCount = tours?.length;
		const { finalPrice, currencyCode } = listingPrice;
		const flowType = getAnalyticsFlowType(pricing, product);

		triggerSelectPageEvents({
			flowType,
			price: finalPrice,
			currencyCode,
			hasCurrencyParam: router.query?.currencyCode,
			toursCount,
			id,
			mbName,
		});
	}

	componentDidUpdate(prevProps) {
		const {
			id,
			selectedTourId,
			selectedDate,
			pricing,
			isPriceFetchInProgress,
			clearBookingTime,
			inventoryData,
			isOpenDated,
			booking,
			onFetchCheckoutMetadata,
		} = this.props;
		const {
			selectedDate: prevSelectedDate,
			selectedTourId: prevSelectedTourId,
		} = prevProps;
		if (!pricing || isPriceFetchInProgress) return;
		const { inventoryStructure } = inventoryData;
		if (!selectedTourId && isSingleTourProduct(inventoryStructure)) {
			this.setDefaultTour();
		}
		if (prevSelectedDate !== selectedDate) {
			clearBookingTime(id);
		}
		if (isOpenDated && prevSelectedTourId !== selectedTourId) {
			const checkoutMetadataRequestObject =
				getCheckoutMetadataRequestObject({
					booking,
					pricing,
				});
			onFetchCheckoutMetadata({ ...checkoutMetadataRequestObject });
		}

		if (!this.state.isPageLoadTracked)
			this.setState(
				{
					isPageLoadTracked: true,
				},
				() => {
					trackPageLoaded({
						pageType: PAGE_TYPE.SELECT,
						'Flow Type': getAnalyticsFlowType(pricing),
					});
				},
			);
	}

	onMoreDatesClick = () => {
		const {
			id,
			inventoryData: { inventoryStructure },
		} = this.props;
		const isMultiTour = !isSingleTourProduct(inventoryStructure);
		this.setState({ showLoader: true });
		import(
			/* webpackChunkName: 'MobileBookingCalendar' */ './moreDatesPopup'
		).then(component => {
			this.setState({
				isCalendarOpen: true,
				calendarComp: component.default,
				showLoader: false,
			});
		});
		trackEvent({
			eventName: 'Calendar Viewed',
			'Tour Group ID': id,
			'Calendar Type': 'popup',
			'Flow Type': isMultiTour
				? TOUR_FLOW_TYPE.MULTI_TOUR_FLOW
				: TOUR_FLOW_TYPE.SINGLE_TOUR_FLOW,
		});
	};

	onCalendarClose = () => {
		this.setState({ isCalendarOpen: false });
	};

	onClickClosestAvailableDate = val => {
		this.setState({
			isNextAvailableDateClick: val,
		});
	};
	closePromoBanner = () => {
		this.setState({ showPromoBanner: false });
	};
	setDefaultTour = () => {
		const { id, pricing, setBookingTour, setBookingVariant } = this.props;
		const { availabilities, tourMap } = pricing;
		// For page to function, need to set tourId if single tour products
		if (availabilities.length > 0) {
			const { tourId } = availabilities?.[0] ?? {};
			const tour = tourMap?.[String(tourId)]?.[0];
			const variantId = tour?.variantId;
			setBookingVariant({ id, variantId, defaultSelection: true });
			setBookingTour(id, tourId, true);
		}
	};

	getMoreDatesHTML = () => {
		const svg = <CalendarIconSvg />;

		return (
			<div className='more-dates-wrapper' onClick={this.onMoreDatesClick}>
				{svg}
				<a className='more-dates-text'>
					<LSpan>{strings.HORIZONTAL_DATE_LIST.MORE_DATES}</LSpan>
				</a>
			</div>
		);
	};

	getTimeSectionHTML = () => {
		const { id, selectedTourId, pricing, selectedDate } = this.props;
		const { inventoryMapByTourDate } = pricing;
		const inventoryTimeSlots =
			inventoryMapByTourDate?.[selectedTourId]?.[selectedDate];
		const isSingleTime = inventoryTimeSlots?.length === 1;
		const shouldAutoScroll = isSingleTime ? true : false;

		return (
			<Conditional if={!!selectedTourId}>
				<SingleTourTimeList>
					<TimeList
						id={id}
						tourId={selectedTourId}
						shouldAutoScroll={shouldAutoScroll}
					/>
				</SingleTourTimeList>
			</Conditional>
		);
	};

	getTourTimeSectionTitle = () => {
		const {
			inventoryData: { inventoryStructure },
		} = this.props;

		if (isUnavailableProduct(inventoryStructure)) {
			return null;
		}

		if (isSingleTourProduct(inventoryStructure)) {
			return strings.VP_TITLE_TIME;
		}

		return strings.VP_TITLE_SELECT_PREFERENCE; // Multi Tour
	};

	showBottomBar = showTimeStep => {
		const {
			id,
			selectedDate,
			selectedTime,
			selectedTourId,
			selectedVariantId,
			subStage,
			params: { lang, couponCode },
			isOpenDated,
		} = this.props;
		const stage = isOpenDated
			? BOOKING_FLOW_STAGE.CHECKOUT
			: BOOKING_FLOW_STAGE.SELECT;
		const nextStage =
			subStage === '' && showTimeStep && !isOpenDated
				? BOOKING_FLOW_SUBSTAGE.TIME
				: BOOKING_FLOW_SUBSTAGE.PAX;
		let tourOrTimeError = '';
		if (!selectedVariantId) {
			tourOrTimeError = strings.SELECT_TICKET_TYPE;
		} else if (!selectedTime) {
			tourOrTimeError = strings.SELECT_PREFERRED_TIME;
		}
		const nextRoute = getBookingFlowRoute({
			lang,
			stage,
			subStage: nextStage,
			date: selectedDate,
			time: selectedTime,
			tourId: selectedTourId,
			variantId: selectedVariantId,
			couponCode,
		});
		const nextUrl = getBookingFlowUrl({
			id,
			lang,
			stage,
			subStage: nextStage,
			date: selectedDate,
			time: selectedTime,
			tourId: selectedTourId,
			variantId: selectedVariantId,
			couponCode,
		});
		return (
			<BottomBar
				id={id}
				show={!!selectedTourId}
				nextRoute={nextRoute}
				nextUrl={nextUrl}
				drawerType={MWEB_DRAWER_TYPES.TIME_DRAWER}
				error={tourOrTimeError}
				isOpenDated={isOpenDated}
			/>
		);
	};

	render() {
		const { isCalendarOpen, showLoader, isNextAvailableDateClick } =
			this.state;

		const {
			id,
			children,
			pricing,
			product,
			isPriceFetchInProgress,
			inventoryData,
			subStage,
			isOpenDated,
		} = this.props;
		const { selectedDate, selectedTourId } = this.props;
		if (isPriceFetchInProgress) return <PageLoader />;

		const { inventory, inventoryMapByTourDate } = pricing;
		const { inventoryStructure } = inventoryData;
		const isSingleDateProduct =
			isSingleDateProductFromBookingFlowUtils(inventoryStructure);
		const isSingleTour = isSingleTourProduct(inventoryStructure);
		const inventoryTimeSlots =
			inventoryMapByTourDate?.[selectedTourId]?.[selectedDate];
		const isSingleTime = inventoryTimeSlots?.length === 1;
		const timeSelectionTitle = this.getTourTimeSectionTitle();
		const bookPageInstructions = getBookPageInstructions(product);
		const hasBookPageInstructions = !!bookPageInstructions;
		return (
			<SelectScreenWrapper
				hasBookPageInstructions={hasBookPageInstructions}
				className='select-screen-page-wrapper m-b-50'
			>
				<Conditional if={this.state.showPromoBanner}>
					<PromoBanner
						bannerNotification={strings.CPCD_PROMO_CODE_APPLIED}
						onClickCloseBanner={this.closePromoBanner}
					/>
				</Conditional>
				{hasBookPageInstructions && (
					<BookPageBanner markdown={bookPageInstructions} />
				)}
				<Conditional if={!isOpenDated}>
					<Section>
						<TextBlock
							className='block'
							typeSetLabel={TYPE_LABELS.HEADING_XS}
						>
							{isSingleDateProduct
								? strings.VP_TITLE_DATE
								: strings.VP_TITLE_SELECT_DATE}
						</TextBlock>
						{!isSingleDateProduct ? (
							<DateList
								id={id}
								onClickMoreDates={this.onMoreDatesClick}
								onClickClosestAvailableDate={
									this.onClickClosestAvailableDate
								}
								onClose={this.onCalendarClose}
								isNextAvailableDateClick={
									isNextAvailableDateClick
								}
								isCalendarOpen={isCalendarOpen}
								inventoryStructure={inventoryStructure}
							/>
						) : (
							<SingleDateBlock id={id} />
						)}
					</Section>
				</Conditional>
				<Section>
					<Conditional if={timeSelectionTitle}>
						<TextBlock
							className='block'
							typeSetLabel={TYPE_LABELS.HEADING_XS}
						>
							{timeSelectionTitle}
						</TextBlock>
					</Conditional>
					{/* {this.getTourTimeSectionHTML()} */}
					<Conditional if={!isSingleTour}>
						<TourWrapperSection
							id={id}
							onClosestAvailableClick={
								this.onClickClosestAvailableDate
							}
							isOpenDated={isOpenDated}
						/>
					</Conditional>
					<Conditional
						if={
							isSingleTour ||
							(isSingleTime &&
								selectedDate &&
								selectedTourId &&
								!isOpenDated)
						}
					>
						{this.getTimeSectionHTML()}
					</Conditional>
				</Section>
				{children}
				<Conditional
					if={
						(subStage === '' ||
							subStage === BOOKING_FLOW_SUBSTAGE.TIME) &&
						selectedTourId
					}
				>
					{this.showBottomBar(!(isSingleTour || isSingleTime))}
				</Conditional>
				{showLoader && !isCalendarOpen && inventory ? (
					<PageLoader className={'more-date-loader'} />
				) : null}
			</SelectScreenWrapper>
		);
	}
}

const mapStateToProps = (state, ownProps) => {
	const { id } = ownProps.router.query;
	const pricing = getPricing(state, id);
	const product = getProduct(state, id);
	const booking = getBooking(state, id);
	const isPriceFetchInProgress = getPriceFetchingStatus(state, id);
	const { selectedDate, selectedTime, selectedTourId, selectedVariantId } =
		getBooking(state, id);
	const inventoryData = getCalendarInventories(state, id);

	return {
		id,
		params: ownProps.router.query,
		location: getLocationObjectFromRouter(
			ownProps.router.query,
			ownProps.router.pathname,
			ownProps.router.asPath,
		),
		product,
		pricing,
		booking,
		selectedDate,
		selectedTourId,
		selectedVariantId,
		selectedTime,
		isPriceFetchInProgress,
		domainConfig: getDomainConfig(state),
		inventoryData,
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
	setBookingVariant({ id, variantId, defaultSelection }) {
		dispatch(
			setBookingVariantId({
				id,
				variantId: Number(variantId),
				defaultSelection,
			}),
		);
	},
	setBookingTour(id, tourId, defaultSelection) {
		dispatch(
			setBookingTourId({
				id,
				tourId: parseInt(tourId, 10),
				defaultSelection,
			}),
		);
	},
	clearBookingTime(id) {
		dispatch(setBookingTime({ id, time: null }));
	},
	onFetchCheckoutMetadata({ id, requestArray }) {
		dispatch(fetchCheckoutMetadata({ id, requestArray }));
	},
});

const SelectPage = withRouter(
	connect(mapStateToProps, mapDispatchToProps)(SelectScreen),
);

export default SelectPage;
