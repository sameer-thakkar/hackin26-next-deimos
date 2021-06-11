import React from 'react';
import cookie from 'nookies';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import styled from 'styled-components';
import { withRouter } from 'next/router';
import {
	getBooking,
	getPricing,
	getProduct,
	getSandboxID,
	isDiscountedFutureProductType,
	isSingleVariantDiscountedFuture,
} from 'Utils/stateUtils';
import { trackEvent } from 'Utils/analytics';
import {
	getAnalyticsFlowType,
	getBookingFlowRoute,
	getBookingFlowUrl,
	getConfirmationType,
	getExperiencePolicyInfo,
	getOperationalHours,
	isSingleDateProduct as isSingleDateProductFromBookingFlowUtils,
	isSingleVariantProduct,
	isUnavailableProduct,
} from 'Utils/bookingFlowUtils';
import { formatTime } from 'Utils/dateUtils';
import { setBookingTime, setBookingTourId } from 'Actions/booking';
import { fetchPricing } from 'Thunks/pricing';
import LeftRightContent from 'Components/mobile/leftRightContent';
import BookingFlowTitle from 'Components/common/bookingFlowTitle';
import SingleDateBlock from '../common/singleDate';
import TimeList from './timeList';
import VariantSelectionList from 'Components/mobile/variantSelectionList';
import PageLoader from 'Components/common/pageLoader';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import DateList from './horizontalDateList';
import BottomBar from './bottomBar';
import { strings } from 'Constants/strings';
import {
	BOOKING_FLOW_STAGE,
	BOOKING_FLOW_SUBSTAGE,
	INFORMATION_BANNER_TYPE,
	VARIANT_FLOW_TYPE,
	COOKIE,
} from 'Constants/constants';
import InformationalBanner from 'Components/common/informationalBanner';
import Conditional from 'Components/common/conditional';
import ValidityStrip from 'Components/common/validityStrip';
import { getLocationObjectFromRouter } from 'Utils/urlUtils';
import colors from 'Static/typography/colors';

import { CalendarIconSvg } from 'Assets/svg/mobile/bookingPage';
import SelectionAndCheckoutFaqs from 'Components/common/selectionAndCheckoutFaqs';
import JumpToSectionLink from 'Components/common/jumpToSectionLink';

import {
	getCancellationIfFlexiCancellationProduct,
	getCancellationTextFromHTML,
	showFlexiCancellationIfExists,
} from 'Utils/productUtils';
import { fromJS } from 'immutable';
import { selectPageEvents } from 'Utils/bookingUtils';

const ValidityContainer = styled.div`
	padding-top: 1rem;
	padding-bottom: 1.2rem;
	border-bottom: 0.1em solid ${colors.GREY['EC']};
`;

class SelectScreen extends React.Component {
	static propTypes = {
		id: PropTypes.string.isRequired,
		children: PropTypes.node,
		params: PropTypes.object.isRequired,
		location: PropTypes.object.isRequired,
		product: PropTypes.object.isRequired,
		pricing: PropTypes.object.isRequired,
		booking: PropTypes.object.isRequired,
		onMountDispatch: PropTypes.func.isRequired,
		onTimeListClose: PropTypes.func.isRequired,
		selectedDate: PropTypes.string,
		selectedTourId: PropTypes.number,
		selectedTime: PropTypes.string,
		setBookingVariant: PropTypes.func.isRequired,
		isDiscountedFutureProduct: PropTypes.bool,
		isSingleVariantDiscountedFuture: PropTypes.bool,
	};

	state = {
		isCalendarOpen: false,
		calendarComp: null,
		showLoader: false,
		isNextAvailableDateClick: false,
	};

	componentDidMount() {
		const {
			id,
			onMountDispatch,
			hsidCookie,
			pricing,
			product,
			router,
		} = this.props;
		onMountDispatch(id);

		const {
			listingPrice: { finalPrice, currencyCode },
		} = product;

		// Flexi cancellation experiment
		const updatedHsid =
			hsidCookie.get(COOKIE.SANDBOX_ID) ||
			cookie.get()[COOKIE.SANDBOX_ID];

		this.showFlexiCancellation = showFlexiCancellationIfExists(
			product,
			fromJS({
				[COOKIE.SANDBOX_ID]: updatedHsid,
			}),
		);

		const flowType = getAnalyticsFlowType(pricing);

		selectPageEvents(
			flowType,
			finalPrice,
			currencyCode,
			router.query?.currencyCode,
		);
	}

	componentDidUpdate(prevProps) {
		const { selectedTourId, pricing, hsidCookie, product } = this.props;
		if (!pricing) return;
		const { inventoryStructure } = pricing;
		if (!selectedTourId && isSingleVariantProduct(inventoryStructure)) {
			this.setDefaultVariant();
		}

		// Flexi cancellation experiment
		const updatedHsid =
			hsidCookie.get(COOKIE.SANDBOX_ID) ||
			cookie.get()[COOKIE.SANDBOX_ID];

		if (
			prevProps.hsidCookie.get(COOKIE.SANDBOX_ID) !== updatedHsid &&
			this.showFlexiCancellation === undefined
		) {
			this.showFlexiCancellation = showFlexiCancellationIfExists(
				product,
				fromJS({
					[COOKIE.SANDBOX_ID]: updatedHsid,
				}),
			);
		}
	}

	onMoreDatesClick = () => {
		const {
			id,
			pricing: { inventoryStructure },
		} = this.props;
		const isMultiVariant = !isSingleVariantProduct(inventoryStructure);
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
			'Flow Type': isMultiVariant
				? VARIANT_FLOW_TYPE.MULTI_VARIANT_FLOW
				: VARIANT_FLOW_TYPE.SINGLE_VARIANT_FLOW,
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

	setDefaultVariant = () => {
		const { pricing, setBookingVariant, id } = this.props;
		const { inventoryList } = pricing;
		// For page to function, need to set tourId if single variant products
		if (inventoryList.size > 0) {
			const { tourId } = inventoryList.first();
			setBookingVariant(id, tourId);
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

	getVariantTimeSectionHTML = () => {
		const {
			id,
			pricing: { inventoryStructure },
			selectedDate,
			selectedTime,
			selectedTourId: selectedVariantId,
			params: { lang },
			isDiscountedFutureProduct,
		} = this.props;
		const stage = BOOKING_FLOW_STAGE.SELECT;
		const subStage = BOOKING_FLOW_SUBSTAGE.PAX;
		const nextRoute = getBookingFlowRoute({
			lang,
			stage,
			subStage,
			date: selectedDate,
			time: selectedTime,
			variantId: selectedVariantId,
		});
		const nextUrl = getBookingFlowUrl({
			id,
			lang,
			stage,
			subStage,
			date: selectedDate,
			time: selectedTime,
			variantId: selectedVariantId,
		});
		return !isSingleVariantProduct(inventoryStructure) ? (
			<div className='p-lr-20 p-b-20'>
				<VariantSelectionList
					id={id}
					onClickNextAvailableDate={this.onClickNextAvailableDate}
					isDiscountedFutureProduct={isDiscountedFutureProduct}
				/>
			</div>
		) : (
			<Conditional if={!!selectedVariantId}>
				<div className='p-b-20'>
					<TimeList id={id} variantId={selectedVariantId} />
					<BottomBar
						id={id}
						show={!!selectedVariantId}
						nextRoute={nextRoute}
						nextUrl={nextUrl}
					/>
				</div>
			</Conditional>
		);
	};

	getVariantTimeSectionTitle = () => {
		const {
			pricing: { inventoryStructure },
		} = this.props;
		if (isUnavailableProduct(inventoryStructure)) {
			return null;
		}
		if (isSingleVariantProduct(inventoryStructure)) {
			return strings.VP_TITLE_TIME;
		}
		return strings.VP_TITLE_SELECT_VARIANT; // Multi Variant
	};

	render() {
		const {
			calendarComp: BookingCalendar,
			isCalendarOpen,
			showLoader,
			isNextAvailableDateClick,
		} = this.state;
		const {
			booking,
			id,
			children,
			pricing,
			isDiscountedFutureProduct,
			isSingleVariantDiscountedFuture,
			product,
		} = this.props;
		if (!pricing) return <PageLoader />;

		const {
			cancellation: cancellationFromProduct,
			validity: validityFromProduct,
		} = product;
		const confirmationType = getConfirmationType(id, product);

		const {
			isStrictBookingPolicy,
			amendableUntil,
		} = getExperiencePolicyInfo(pricing, booking, product);
		const operationalHours = getOperationalHours(pricing, booking);

		const { inventory, inventoryStructure } = pricing;
		const isSingleDateProduct = isSingleDateProductFromBookingFlowUtils(
			inventoryStructure,
		);

		const validity = this.showFlexiCancellation
			? getCancellationTextFromHTML(cancellationFromProduct)
			: validityFromProduct;

		const cancellation =
			getCancellationIfFlexiCancellationProduct(
				this.showFlexiCancellation,
				true,
			) ?? cancellationFromProduct;

		return (
			<div className='select-screen-page-wrapper m-b-50'>
				<Conditional if={isDiscountedFutureProduct}>
					<InformationalBanner
						type={INFORMATION_BANNER_TYPE.DISCOUNTED_FUTURES}
					/>
				</Conditional>
				<Conditional if={!isDiscountedFutureProduct}>
					<LeftRightContent
						left={
							<BookingFlowTitle
								title={
									isSingleDateProduct
										? strings.VP_TITLE_DATE
										: strings.VP_TITLE_SELECT_DATE
								}
							>
								<JumpToSectionLink
									title={strings.VP_HAVE_QUESTIONS}
									to='booking-flow-faqs'
								/>
							</BookingFlowTitle>
						}
						right={
							isSingleDateProduct ? null : this.getMoreDatesHTML()
						}
						className={'p-t-30 p-b-20 p-lr-20'}
					/>
					{!isSingleDateProduct ? (
						<DateList
							id={id}
							onClickMoreDates={this.onMoreDatesClick}
							onClickNextAvailableDate={
								this.onClickNextAvailableDate
							}
							isNextAvailableDateClick={isNextAvailableDateClick}
							isCalendarOpen={isCalendarOpen}
							inventoryStructure={inventoryStructure}
						/>
					) : (
						<SingleDateBlock id={id} />
					)}
					<Conditional if={validity}>
						<ValidityContainer className='p-lr-20'>
							<ValidityStrip validity={validity} isSelectScreen />
						</ValidityContainer>
					</Conditional>
				</Conditional>
				<LeftRightContent
					left={
						<BookingFlowTitle
							title={this.getVariantTimeSectionTitle()}
						/>
					}
					className={'p-t-30 p-b-20 p-lr-20'}
				/>
				{!isSingleVariantDiscountedFuture &&
					this.getVariantTimeSectionHTML()}
				{isCalendarOpen && BookingCalendar ? (
					<BookingCalendar id={id} onClose={this.onCalendarClose} />
				) : null}
				{children}
				{showLoader && !isCalendarOpen && inventory ? (
					<PageLoader className={'more-date-loader'} />
				) : null}
				<SelectionAndCheckoutFaqs
					id={id}
					selectionPageData={{
						cancellationPolicy: cancellation,
						operationalHours: operationalHours
							? strings.formatString(
									strings.FROM_TO_TIME,
									formatTime(operationalHours.startTime),
									formatTime(operationalHours.endTime),
							  )
							: null,
						confirmationType,
						isStrictBookingPolicy,
						amendableUntil,
					}}
				/>
			</div>
		);
	}
}

const mapStateToProps = (state, ownProps) => {
	const { id } = ownProps.router.query;
	const pricing = getPricing(state, id);
	const product = getProduct(state, id);
	const booking = getBooking(state, id);
	const { selectedDate, selectedTourId, selectedTime } = getBooking(
		state,
		id,
	);
	const hsidCookie = fromJS({ [COOKIE.SANDBOX_ID]: getSandboxID(state) });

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
		selectedTime,
		isDiscountedFutureProduct: isDiscountedFutureProductType(state),
		isSingleVariantDiscountedFuture: isSingleVariantDiscountedFuture(state),
		hsidCookie,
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
		dispatch(setBookingTime({ id, time: null }));
	},
	setBookingVariant(id, variantId) {
		dispatch(setBookingTourId({ id, tourId: parseInt(variantId, 10) }));
	},
});

const SelectScreenPage = withRouter(
	connect(mapStateToProps, mapDispatchToProps)(SelectScreen),
);

export default SelectScreenPage;
