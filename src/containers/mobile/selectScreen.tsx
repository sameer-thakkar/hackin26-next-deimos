import React from 'react';
import { connect } from 'react-redux';
import dynamic from 'next/dynamic';
import { withRouter } from 'next/router';
import styled from 'styled-components';

import TextBlock from '@headout/aer/src/atoms/TextBlock';

import DateList from 'Containers/common/horizontalDateList';
import VariantCardList from 'Containers/common/variantCardList';

import BookPageBanner from 'Components/common/bookPageBanner';
import Conditional from 'Components/common/conditional';
import { LiveInventoryModal } from 'Components/common/liveInventoryModal';
import LivePriceBanner from 'Components/common/livePriceBanner';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import PageLoader from 'Components/common/pageLoader';
import { MbSelectScreen } from 'Components/mobile/mbSelectScreen';

import { CalendarIconSvg } from 'Assets/svg/mobile/bookingPage';

import { useLiveInventoryPopup } from 'Hooks/useLiveInventoryPopup';
import { trackEvent, trackPageLoaded } from 'Utils/analytics';
import {
	getAnalyticsFlowType,
	getBookingFlowRoute,
	getBookingFlowUrl,
	getCheckoutMetadataRequestObject,
	isSingleDateProduct,
	isUnavailableProduct,
} from 'Utils/bookingFlowUtils';
import { triggerSelectPageEvents } from 'Utils/bookingUtils';
import { checkIsLivePricingEnabled } from 'Utils/livePricingUtils';
import {
	getBookPageInstructions,
	hasMultipleAvailableVariants,
	isSingleVariantProduct,
} from 'Utils/productUtils';
import { getReviewsFromStore } from 'Utils/reviewUtils';
import {
	getBooking,
	getCalendarInventories,
	getCurrenciesMap,
	getDomainConfig,
	getPriceFetchingStatus,
	getPricing,
	getProduct,
} from 'Utils/stateUtils';
import { getLocationObjectFromRouter } from 'Utils/urlUtils';

import { fetchCheckoutMetadata } from 'Thunks/checkoutMetadata';
import {
	setBookingDate,
	setBookingSlot,
	setBookingTime,
	setBookingTourId,
	setBookingVariantId,
} from 'Actions/booking';

import {
	BOOKING_FLOW_STAGE,
	BOOKING_FLOW_SUBSTAGE,
	MWEB_DRAWER_TYPES,
	PAGE_TYPE,
	TOUR_FLOW_TYPE,
} from 'Constants/constants';
import { ICurrency } from 'Constants/currency';
import { strings } from 'Constants/strings';

import TYPE_LABELS from 'Static/typography/labels';

import SingleDateBlock from '../common/singleDate';

import BottomBar from './bottomBar';
import TimeList from './timeList';

const PromoBanner = dynamic(() => import('Components/common/promoBanner'));

const SelectScreenWrapper = styled.div`
	display: flex;
	row-gap: 4rem;
	flex-direction: column;
	margin: ${({
		// @ts-expect-error TS(2339): Property 'hasBookPageInstructions' does not exist ... Remove this comment to see the full error message
		hasBookPageInstructions,
	}) => (hasBookPageInstructions ? '1.6rem auto 3.2rem' : '3.2rem auto')};

	.page-loader {
		z-index: 10;
		position: fixed;
	}
`;

const Section = styled.div<{ addBottomMargin?: boolean }>`
	display: flex;
	flex-direction: column;
	row-gap: 2.4rem;
	& > p {
		margin-left: 2.4rem;
	}

	${({ addBottomMargin }) => addBottomMargin && '	margin-bottom: 6.2rem;'}
`;

const SingleTourTimeList = styled.div`
	margin: 0 2.4rem;
	.single-time-slot-mode {
		margin: 0;
	}

	& > div:first-child {
		padding-bottom: 0;
	}
`;

type SelectScreenProps = {
	id?: string;
	params?: any;
	location?: any;
	product?: any;
	pricing?: any;
	booking?: any;
	onMountDispatch?: (...args: any[]) => any;
	onTimeListClose?: (...args: any[]) => any;
	selectedDate?: string;
	selectedTourId?: number;
	selectedVariantId?: number;
	selectedTime?: string;
	setBookingVariant: (...args: any[]) => any;
	setBookingTour: (...args: any[]) => any;
	setBookingDate: (...args: any[]) => any;
	setBookingTime: (...args: any[]) => any;
	setBookingSlot: (...args: any[]) => any;
	reviews?: any;
	showRevampExperiment?: boolean;
	currenciesMap: ICurrency[];
};

type SelectScreenState = any;

class SelectScreen extends React.Component<
	SelectScreenProps,
	SelectScreenState
> {
	state = {
		isCalendarOpen: false,
		calendarComp: null,
		showLoader: false,
		isNextAvailableDateClick: false,
		showPromoBanner: false,
		overlayed: false,
	};

	componentDidMount() {
		// @ts-expect-error TS(2339): Property 'router' does not exist on type 'Readonly... Remove this comment to see the full error message
		const { pricing, product, router, domainConfig } = this.props;
		const { couponCode } = router.query;
		if (couponCode) this.setState({ showPromoBanner: true });
		const { listingPrice, id, livePricingSupported } = product;
		if (!listingPrice) return;

		const mbName =
			domainConfig.name === 'Headout' ? null : domainConfig.name;

		const { tours } = pricing;
		const toursCount = tours?.length;
		const { finalPrice, currencyCode } = listingPrice;
		const flowType = getAnalyticsFlowType(product);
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
	}

	componentDidUpdate(prevProps: SelectScreenProps) {
		const {
			id,
			selectedTourId,
			selectedDate,
			pricing,
			// @ts-expect-error TS(2339): Property 'isPriceFetchInProgress' does not exist o... Remove this comment to see the full error message
			isPriceFetchInProgress,
			// @ts-expect-error TS(2339): Property 'clearBookingTime' does not exist on type... Remove this comment to see the full error message
			clearBookingTime,
			// @ts-expect-error TS(2339): Property 'isOpenDated' does not exist on type 'Rea... Remove this comment to see the full error message
			isOpenDated,
			booking,
			// @ts-expect-error TS(2339): Property 'onFetchCheckoutMetadata' does not exist ... Remove this comment to see the full error message
			onFetchCheckoutMetadata,
			product,
		} = this.props;
		const {
			selectedDate: prevSelectedDate,
			selectedTourId: prevSelectedTourId,
		} = prevProps;
		if (!pricing || isPriceFetchInProgress) return;
		if (!selectedTourId && !hasMultipleAvailableVariants(product)) {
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

		if (!(this.state as any).isPageLoadTracked)
			this.setState(
				{
					isPageLoadTracked: true,
				},
				() => {
					trackPageLoaded({
						pageType: PAGE_TYPE.SELECT,
						'Flow Type': getAnalyticsFlowType(product),
					});
				},
			);
	}

	onMoreDatesClick = () => {
		const { id, product } = this.props;
		const isMultiVariant = hasMultipleAvailableVariants(product);
		this.setState({ showLoader: true });
		import(
			/* webpackChunkName: 'MobileBookingCalendar' */ './moreDatesPopup'
		).then(component => {
			this.setState({
				isCalendarOpen: true,
				calendarComp: component.default,
				showLoader: false,
			});

			setTimeout(() => {
				this.setState({ overlayed: true });
			}, 350);
		});
		trackEvent({
			eventName: 'Calendar Viewed',
			'Tour Group ID': id,
			'Calendar Type': 'popup',
			'Flow Type': isMultiVariant
				? TOUR_FLOW_TYPE.MULTI_TOUR_FLOW
				: TOUR_FLOW_TYPE.SINGLE_TOUR_FLOW,
		});
	};

	onCalendarClose = () => {
		this.setState({ isCalendarOpen: false, overlayed: false });
	};

	onClickClosestAvailableDate = (val: any) => {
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
			setBookingTour({ id, tourId, defaultSelection: true });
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
			// @ts-expect-error TS(2538): Type 'undefined' cannot be used as an index type.
			inventoryMapByTourDate?.[selectedTourId]?.[selectedDate];
		const isSingleTime = inventoryTimeSlots?.length === 1;

		return (
			<Conditional if={!!selectedTourId}>
				<SingleTourTimeList>
					<TimeList
						id={id}
						tourId={selectedTourId}
						shouldAutoScroll={isSingleTime}
					/>
				</SingleTourTimeList>
			</Conditional>
		);
	};

	getTourTimeSectionTitle = () => {
		const {
			product,
			// @ts-expect-error TS(2339): Property 'inventoryData' does not exist on type 'R... Remove this comment to see the full error message
			inventoryData: { inventoryMap },
		} = this.props;

		if (isUnavailableProduct(inventoryMap)) {
			return null;
		}

		if (!hasMultipleAvailableVariants(product)) {
			return strings.VP_TITLE_TIME;
		}

		return strings.VP_TITLE_SELECT_PREFERENCE; // Multi Tour
	};

	showBottomBar = (
		showTimeStep: any,
		isRevampExp: boolean = false,
		tabState?: string,
	) => {
		const {
			id,
			selectedDate,
			selectedTime,
			selectedTourId,
			selectedVariantId,
			// @ts-expect-error TS(2339): Property 'subStage' does not exist on type 'Readon... Remove this comment to see the full error message
			subStage,
			params: { lang, couponCode },
			// @ts-expect-error TS(2339): Property 'isOpenDated' does not exist on type 'Rea... Remove this comment to see the full error message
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
				isRevampExp={isRevampExp}
				tabState={tabState}
				tourId={selectedTourId}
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
			// @ts-expect-error TS(2339): Property 'isPriceFetchInProgress' does not exist o... Remove this comment to see the full error message
			isPriceFetchInProgress,
			// @ts-expect-error TS(2339): Property 'inventoryData' does not exist on type 'R... Remove this comment to see the full error message
			inventoryData,
			// @ts-expect-error TS(2339): Property 'subStage' does not exist on type 'Readon... Remove this comment to see the full error message
			subStage,
			// @ts-expect-error TS(2339): Property 'isOpenDated' does not exist on type 'Rea... Remove this comment to see the full error message
			isOpenDated,
			reviews,
			showRevampExperiment,
			location,
			currenciesMap,
			params,
			setBookingVariant,
			setBookingTour,
			setBookingDate,
			setBookingTime,
			setBookingSlot,
			selectedVariantId,
		} = this.props;

		const { selectedDate, selectedTourId } = this.props;

		if (!pricing && isPriceFetchInProgress) {
			return <PageLoader />;
		}

		const { inventory, inventoryMapByTourDate } = pricing;
		const { inventoryMap, inventoryStructure } = inventoryData;
		const isSingleDate = isSingleDateProduct(inventoryMap);
		const hasSingleVariant = isSingleVariantProduct(product);
		const inventoryTimeSlots =
			// @ts-expect-error TS(2538): Type 'undefined' cannot be used as an index type.
			inventoryMapByTourDate?.[selectedTourId]?.[selectedDate];
		const isSingleTime = inventoryTimeSlots?.length === 1;
		const timeSelectionTitle = this.getTourTimeSectionTitle();
		const bookPageInstructions = getBookPageInstructions(product);
		const hasBookPageInstructions = !!bookPageInstructions;
		const currencyCode = product?.listingPrice?.currencyCode;
		if (showRevampExperiment)
			return (
				<MbSelectScreen
					id={id as string}
					product={product}
					pricing={pricing}
					state={this.state}
					closePromoBanner={this.closePromoBanner}
					isOpenDated={isOpenDated}
					inventoryStructure={inventoryStructure}
					onMoreDatesClick={this.onMoreDatesClick}
					overlayed={this.state.overlayed}
					onClickClosestAvailableDate={
						this.onClickClosestAvailableDate
					}
					selectedTime={this.props.selectedTime}
					hasSingleVariant={hasSingleVariant}
					location={location}
					onCalendarClose={this.onCalendarClose}
					isNextAvailableDateClick={isNextAvailableDateClick}
					isCalendarOpen={isCalendarOpen}
					timeSelectionTitle={timeSelectionTitle}
					getTimeSectionHTML={this.getTimeSectionHTML}
					isSingleTime={isSingleTime}
					isSingleDateProduct={isSingleDateProduct}
					isSingleTour={hasSingleVariant}
					selectedDate={selectedDate}
					selectedTourId={selectedTourId}
					reviews={reviews}
					subStage={subStage}
					showBottomBar={this.showBottomBar}
					showLoader={showLoader}
					inventory={inventory}
					params={params}
					onVariantChange={setBookingVariant}
					onTourClick={setBookingTour}
					onSlotSelect={setBookingSlot}
					setClosestAvailableDate={setBookingDate}
					setBookingTime={setBookingTime}
					selectedVariantId={selectedVariantId}
					inventoryData={inventoryData}
					isPriceFetchInProgress={isPriceFetchInProgress}
				>
					{children}
				</MbSelectScreen>
			);

		return (
			<SelectScreenWrapper
				// @ts-expect-error TS(2769): No overload matches this call.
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
						<div style={{ marginLeft: '2.4rem' }}>
							<TextBlock
								as='h2'
								style={{ marginBottom: '0.4rem' }}
								className='block'
								typeSetLabel={TYPE_LABELS.HEADING_XS}
							>
								{isSingleDate
									? strings.VP_TITLE_DATE
									: strings.VP_TITLE_SELECT_DATE}
							</TextBlock>
							<TextBlock
								className='block'
								typeSetLabel={TYPE_LABELS.UI_LABEL_SMALL}
							>
								{strings.formatString(
									strings.HORIZONTAL_DATE_LIST.FOOTNOTE,
									`${currencyCode} (${currenciesMap[currencyCode].localSymbol})`,
								)}
							</TextBlock>
						</div>

						{!isSingleDate ? (
							<DateList
								// @ts-expect-error TS(2769): No overload matches this call.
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
							/>
						) : (
							<SingleDateBlock id={id} />
						)}
					</Section>
				</Conditional>
				<Section addBottomMargin>
					<Conditional if={timeSelectionTitle}>
						<TextBlock
							as='h2'
							style={{ marginLeft: '2.4rem' }} // need to apply margin if block isn't a p
							className='block'
							typeSetLabel={TYPE_LABELS.HEADING_XS}
						>
							{timeSelectionTitle}
						</TextBlock>
					</Conditional>
					{/* {this.getTourTimeSectionHTML()} */}

					<Conditional if={!hasSingleVariant}>
						<VariantCardList
							id={id}
							product={product}
							pricing={pricing}
							onClosestAvailableClick={
								this.onClickClosestAvailableDate
							}
							isOpenDated={isOpenDated}
							params={params}
							onVariantChange={setBookingVariant}
							onTourClick={setBookingTour}
							onSlotSelect={setBookingSlot}
							setClosestAvailableDate={setBookingDate}
							setBookingTime={setBookingTime}
							selectedDate={selectedDate}
							selectedVariantId={selectedVariantId}
							inventoryData={inventoryData}
							isPriceFetchInProgress={isPriceFetchInProgress}
						/>
					</Conditional>

					<Conditional
						if={
							hasSingleVariant ||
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
				<LivePriceBanner />

				<Conditional
					if={
						(subStage === '' ||
							subStage === BOOKING_FLOW_SUBSTAGE.TIME) &&
						selectedTourId
					}
				>
					{this.showBottomBar(!(hasSingleVariant || isSingleTime))}
				</Conditional>
				{showLoader && !isCalendarOpen && inventory ? (
					<PageLoader className={'more-date-loader'} />
				) : null}
			</SelectScreenWrapper>
		);
	}
}

const mapStateToProps = (state: any, ownProps: any) => {
	const { id } = ownProps.router.query;
	const pricing = getPricing(state, id);
	const product = getProduct(state, id);
	const booking = getBooking(state, id);
	const isPriceFetchInProgress = getPriceFetchingStatus(state, id);
	const { selectedDate, selectedTime, selectedTourId, selectedVariantId } =
		getBooking(state, id);
	const inventoryData = getCalendarInventories(state, id);
	const reviews = getReviewsFromStore(state?.reviewStore, id);
	const currenciesMap = getCurrenciesMap(state);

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
		reviews,
		currenciesMap,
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
		dispatch(setBookingTime({ id, time: null, defaultSelection: true }));
	},
	setBookingVariant({ id, variantId, defaultSelection }: any) {
		dispatch(
			setBookingVariantId({
				id,
				variantId: Number(variantId),
				defaultSelection,
			}),
		);
	},
	setBookingTour({ id, tourId, defaultSelection }: any) {
		dispatch(
			setBookingTourId({
				id,
				tourId: parseInt(tourId, 10),
				defaultSelection,
			}),
		);
	},
	setBookingDate({ id, date }: any) {
		dispatch(setBookingDate({ id, date }, false));
	},
	setBookingTime({ id, time }: any) {
		dispatch(setBookingTime({ id, time }, false));
	},
	setBookingSlot({ id, pricing, time, tourId }: any) {
		dispatch(setBookingSlot({ id, pricing, time, tourId }));
	},
	clearBookingTime(id: any) {
		dispatch(setBookingTime({ id, time: null }));
	},
	// @ts-expect-error TS(7031): Binding element 'id' implicitly has an 'any' type.
	onFetchCheckoutMetadata({ id, requestArray }) {
		dispatch(fetchCheckoutMetadata({ id, requestArray }));
	},
});

const SelectPageWithLiveInventory = (props: SelectScreenProps) => {
	const [showLiveInventoryPopup, toggleLiveInventoryPopup] =
		useLiveInventoryPopup();

	const onLiveInventoryModalClose = () => toggleLiveInventoryPopup(false);

	return (
		<>
			<SelectScreen {...props} />
			<Conditional if={showLiveInventoryPopup}>
				<LiveInventoryModal
					isMobile
					onClick={onLiveInventoryModalClose}
					onClose={onLiveInventoryModalClose}
				/>
			</Conditional>
		</>
	);
};

const SelectPage = withRouter(
	connect(mapStateToProps, mapDispatchToProps)(SelectPageWithLiveInventory),
);

export default SelectPage;
