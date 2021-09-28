import React from 'react';
import PropTypes from 'prop-types';
import styled from 'styled-components';
import { TextBlock } from '@headout/aer';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';
import { getBooking, getPricing, getProduct } from 'Utils/stateUtils';
import { trackEvent } from 'Utils/analytics';
import {
	getAnalyticsFlowType,
	getBookingFlowRoute,
	getBookingFlowUrl,
	isSingleDateProduct as isSingleDateProductFromBookingFlowUtils,
	isSingleTourProduct,
	isUnavailableProduct,
} from 'Utils/bookingFlowUtils';
import {
	setBookingTime,
	setBookingTourId,
	setBookingVariantId,
} from 'Actions/booking';
import { fetchPricing } from 'Thunks/pricing';
import SingleDateBlock from '../common/singleDate';
import TimeList from './timeListRevamped';
import PageLoader from 'Components/common/pageLoader';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import DateList from 'Containers/common/horizontalDateListRevamped';
import BottomBar from './bottomBarRevamped';
import { strings } from 'Constants/strings';
import {
	BOOKING_FLOW_STAGE,
	BOOKING_FLOW_SUBSTAGE,
	TOUR_FLOW_TYPE,
} from 'Constants/constants';
import Conditional from 'Components/common/conditional';
import ValidityStrip from 'Components/common/validityStrip';
import { getLocationObjectFromRouter } from 'Utils/urlUtils';
import colors from 'Static/typography/colors';
import { CalendarIconSvg } from 'Assets/svg/mobile/bookingPage';
import { selectPageEvents } from 'Utils/bookingUtils';
import TourWrapperSection from 'Containers/desktop/tourWrapperRevamped';
import TYPE_LABELS from 'Static/typography/labels';
import { VARIANTS } from 'Constants/experiments';

const SelectScreenWrapper = styled.div`
	display: flex;
	row-gap: 4rem;
	flex-direction: column;
	margin: 3.2rem auto;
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

const ValidityContainer = styled.div`
	padding-top: 1rem;
	padding-bottom: 1.2rem;
	border-bottom: 0.1em solid ${colors.GREY['EC']};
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
	};

	componentDidMount() {
		const { id, onMountDispatch, pricing, product, router } = this.props;
		onMountDispatch(id);
		const { listingPrice } = product;
		if (!listingPrice) return;

		const { tours } = pricing;
		const toursCount = tours?.size;
		const { finalPrice, currencyCode } = listingPrice;
		const flowType = getAnalyticsFlowType(pricing);

		selectPageEvents(
			flowType,
			finalPrice,
			currencyCode,
			router.query?.currencyCode,
			toursCount,
			VARIANTS.REVAMPED_SELECT_SCREEN,
		);
	}

	componentDidUpdate() {
		const { selectedTourId, pricing } = this.props;
		if (!pricing) return;
		const { inventoryStructure } = pricing;
		if (!selectedTourId && isSingleTourProduct(inventoryStructure)) {
			this.setDefaultTour();
		}
	}

	onMoreDatesClick = () => {
		const {
			id,
			pricing: { inventoryStructure },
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

	onClickNextAvailableDate = val => {
		this.setState({
			isNextAvailableDateClick: val,
		});
	};

	setDefaultTour = () => {
		const { id, pricing, setBookingTour, setBookingVariant } = this.props;
		const { inventoryList, tourMap } = pricing;
		// For page to function, need to set tourId if single tour products
		if (inventoryList.size > 0) {
			const { tourId } = inventoryList.first();
			const tour = tourMap.getIn([String(tourId), 0]);
			const variantId = tour?.get('variantId');
			setBookingVariant({ id, variantId });
			setBookingTour(id, tourId);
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
		const {
			id,
			selectedDate,
			selectedTime,
			selectedTourId,
			selectedVariantId,
			params: { lang },
		} = this.props;
		const stage = BOOKING_FLOW_STAGE.SELECT;
		const subStage = BOOKING_FLOW_SUBSTAGE.PAX;
		const nextRoute = getBookingFlowRoute({
			lang,
			stage,
			subStage,
			date: selectedDate,
			time: selectedTime,
			tourId: selectedTourId,
			variantId: selectedVariantId,
		});
		const nextUrl = getBookingFlowUrl({
			id,
			lang,
			stage,
			subStage,
			date: selectedDate,
			time: selectedTime,
			tourId: selectedTourId,
			variantId: selectedVariantId,
		});

		return (
			<Conditional if={!!selectedTourId}>
				<SingleTourTimeList>
					<TimeList id={id} tourId={selectedTourId} />
					<BottomBar
						id={id}
						show={!!selectedTourId}
						nextRoute={nextRoute}
						nextUrl={nextUrl}
					/>
				</SingleTourTimeList>
			</Conditional>
		);
	};

	getTourTimeSectionTitle = () => {
		const {
			pricing: { inventoryStructure },
		} = this.props;

		if (isUnavailableProduct(inventoryStructure)) {
			return null;
		}

		if (isSingleTourProduct(inventoryStructure)) {
			return strings.VP_TITLE_TIME;
		}

		return strings.VP_TITLE_SELECT_PREFERENCE; // Multi Tour
	};

	render() {
		const {
			isCalendarOpen,
			showLoader,
			isNextAvailableDateClick,
		} = this.state;
		const { id, children, pricing, product } = this.props;
		if (!pricing) return <PageLoader />;

		const { validity } = product;

		const { inventory, inventoryStructure } = pricing;
		const isSingleDateProduct = isSingleDateProductFromBookingFlowUtils(
			inventoryStructure,
		);
		const isSingleTour = isSingleTourProduct(inventoryStructure);
		const timeSelectionTitle = this.getTourTimeSectionTitle();

		return (
			<SelectScreenWrapper className='select-screen-page-wrapper m-b-50'>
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
							onClickNextAvailableDate={
								this.onClickNextAvailableDate
							}
							onClose={this.onCalendarClose}
							isNextAvailableDateClick={isNextAvailableDateClick}
							isCalendarOpen={isCalendarOpen}
							inventoryStructure={inventoryStructure}
						/>
					) : (
						<SingleDateBlock id={id} />
					)}
				</Section>

				<Conditional if={validity}>
					<ValidityContainer className='p-lr-20'>
						<ValidityStrip validity={validity} isSelectScreen />
					</ValidityContainer>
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
							onNextAvailableClick={this.onClickNextAvailableDate}
						/>
					</Conditional>
					<Conditional if={isSingleTour}>
						{this.getTimeSectionHTML()}
					</Conditional>
				</Section>
				{children}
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
	const {
		selectedDate,
		selectedTime,
		selectedTourId,
		selectedVariantId,
	} = getBooking(state, id);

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
	};
};

const mapDispatchToProps = (dispatch, ownProps) => ({
	onMountDispatch(id) {
		dispatch(
			fetchPricing({
				productId: id,
				useSeatmapPrices: false,
				lang: ownProps.router.query.lang,
			}),
		);
	},
	onTimeListClose(id) {
		dispatch(setBookingTourId({ id, tourId: null }));
		dispatch(setBookingVariantId({ id, variantId: null }));
		dispatch(setBookingTime({ id, time: null }));
	},
	setBookingVariant({ id, variantId }) {
		dispatch(setBookingVariantId({ id, variantId: Number(variantId) }));
	},
	setBookingTour(id, tourId) {
		dispatch(setBookingTourId({ id, tourId: parseInt(tourId, 10) }));
	},
});

const SelectPage = withRouter(
	connect(mapStateToProps, mapDispatchToProps)(SelectScreen),
);

export default SelectPage;
