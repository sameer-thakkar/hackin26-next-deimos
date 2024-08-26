import React from 'react';
import { connect } from 'react-redux';
import dynamic from 'next/dynamic';
import { withRouter } from 'next/router';
import styled, { keyframes } from 'styled-components';

import Button from '@headout/aer/src/atoms/Button';
import TextBlock from '@headout/aer/src/atoms/TextBlock';
import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { COLORS } from '@headout/fresh-aer';

import DateList from 'Containers/common/horizontalDateList';
import VariantCardList from 'Containers/common/variantCardList';

import BookPageBanner from 'Components/common/bookPageBanner';
import Conditional from 'Components/common/conditional';
import { LanguageList } from 'Components/common/langSelector/languageList';
import { LiveInventoryModal } from 'Components/common/liveInventoryModal';
import LivePriceBanner from 'Components/common/livePriceBanner';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import PageLoader from 'Components/common/pageLoader';
import { LanguageVariantSwipeSheet } from 'Components/mobile/languageVariantCardsSwipesheet';
import { MbSelectScreen } from 'Components/mobile/mbSelectScreen';
import SlideUpPopup from 'Components/mobile/slideUpPopup';

import { Info } from 'Assets/commonSvgs';
import { CalendarIconSvg } from 'Assets/svg/mobile/bookingPage';

import { useLiveInventoryPopup } from 'Hooks/useLiveInventoryPopup';
import { trackEvent, trackPageLoaded } from 'Utils/analytics';
import {
	checkNonLanguageToursExist,
	getAnalyticsFlowType,
	getBookingFlowRoute,
	getBookingFlowUrl,
	getCheckoutMetadataRequestObject,
	getFilteredVariantList,
	getGuidedTourLanguageCode,
	getLanguageToursFiltered,
	getLanguageVsTourIdMapping,
	isSingleDateProduct,
	isUnavailableProduct,
} from 'Utils/bookingFlowUtils';
import { triggerSelectPageEvents } from 'Utils/bookingUtils';
import { getHumanReadableDate } from 'Utils/dateUtils';
import { getABTestingVariantBySandboxId } from 'Utils/experiments/experimentUtils';
import fetchWrapper from 'Utils/fetchWrapper';
import { checkIsLivePricingEnabled } from 'Utils/livePricingUtils';
import {
	getBookPageInstructions,
	hasMultipleAvailableVariants,
	isSingleVariantProduct,
} from 'Utils/productUtils';
import { getReviewsFromStore } from 'Utils/reviewUtils';
import { generatePotentialPropertyValuesMap } from 'Utils/sharedAirportTransfer/stateTransformationUtils';
import {
	getBooking,
	getCalendarInventories,
	getCurrenciesMap,
	getDomainConfig,
	getPriceFetchingStatus,
	getPricing,
	getProduct,
	getSandboxID,
} from 'Utils/stateUtils';
import { capitalizeOnlyFirstLetter } from 'Utils/stringUtils';
import { getLocationObjectFromRouter } from 'Utils/urlUtils';

import { fetchCheckoutMetadata } from 'Thunks/checkoutMetadata';
import {
	removeAllRecommendationBookingStore,
	setBookingDate,
	setBookingSlot,
	setBookingTime,
	setBookingTourId,
	setBookingVariantId,
} from 'Actions/booking';

import { ANALYTICS_PROPERTIES, SELECT_PAGE } from 'Constants/analytics';
import {
	BOOKING_FLOW_STAGE,
	BOOKING_FLOW_SUBSTAGE,
	HSID_DEFAULT_VALUE,
	INVENTORY_STATUS,
	MWEB_DRAWER_TYPES,
	PAGE_TYPE,
	TOUR_FLOW_TYPE,
	TOUR_PROPERTIES,
} from 'Constants/constants';
import { ICurrency } from 'Constants/currency';
import { EXPERIMENT_NAMES, VARIANTS } from 'Constants/experiments';
import { strings } from 'Constants/strings';

import TYPE_LABELS from 'Static/typography/labels';

import SingleDateBlock from '../common/singleDate';

import { deleteCart } from './crossSell/recommendationsPage/hooks/useUpsertCart';
import BottomBar, { StyledBottomBar } from './bottomBar';
import TimeList from './timeList';

const PromoBanner = dynamic(() => import('Components/common/promoBanner'));

const SelectScreenWrapper = styled.div`
	display: flex;
	row-gap: 2.5rem;
	flex-direction: column;
	margin: ${({
		// @ts-expect-error TS(2339): Property 'hasBookPageInstructions' does not exist ... Remove this comment to see the full error message
		hasBookPageInstructions,
	}) => (hasBookPageInstructions ? '1rem auto 0' : '2rem auto 0')};
	padding-bottom: 2rem;

	.page-loader {
		z-index: 10;
		position: fixed;
	}
`;

const Section = styled.div<{ addBottomMargin?: boolean }>`
	display: flex;
	flex-direction: column;
	row-gap: 1.5rem;
	& > p {
		margin-left: 1.5rem;
	}

	${({ addBottomMargin }) => addBottomMargin && '\tmargin-bottom: 3.875rem;'}
`;

const SingleTourTimeList = styled.div`
	margin: 0 1.5rem;
	.single-time-slot-mode {
		margin: 0;
	}

	& > div:first-child {
		padding-bottom: 0;
	}
`;

const LanguageListWrapper = styled.div`
	margin: 0 1.5rem;
`;

const DateChangeBannerAnimation = keyframes`
    from {
        max-height: 0;
    } to {
        max-height: 12.5rem;
    }
`;

const DateChangeBanner = styled.div<{ addMargin?: boolean }>`
	padding: 0.625rem 0.75rem;
	border-radius: 0.5rem;
	display: flex;
	gap: 0.625rem;
	align-items: start;
	background-color: ${COLORS.BACKGROUND.FADED_PALE};
	margin: ${({ addMargin }) => addMargin && '0 1rem'};
	overflow: hidden;
	animation: ${DateChangeBannerAnimation} 300ms cubic-bezier(0.7, 0, 0.3, 1);
	svg {
		width: 1rem;
		height: 1rem;
		margin-top: 0.1875rem;
		path {
			stroke: ${COLORS.TEXT.JOY_MUSTARD_3};
		}
	}
	p {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)}
		line-height: 1.375rem;
		b {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR_HEAVY)}
			line-height: 1.375rem;
		}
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
	selectedDate?: string;
	selectedTourId?: number;
	selectedVariantId?: number;
	selectedTime?: string;
	setBookingVariant: (...args: any[]) => any;
	onTimeListClose: (...args: any[]) => any;
	setBookingTour: (...args: any[]) => any;
	setBookingDate: (...args: any[]) => any;
	setBookingTime: (...args: any[]) => any;
	setBookingSlot: (...args: any[]) => any;
	onDeleteCart: (baseTgid: string) => void;
	reviews?: any;
	showRevampExperiment?: boolean;
	currenciesMap: ICurrency[];
	router: any;
	hsid?: string;
	subStage: string;
	isPriceFetchInProgress?: boolean;
	showLangFiltersExperiment?: boolean | null;
	children: React.ReactNode;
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
		languageSelected: null,
		showTicketSwipeSheet: false,
		showDateChangeBanner: false,
		isExperimentTracked: false,
	};
	showLanguageFilters = Object.keys(
		generatePotentialPropertyValuesMap(this.props.pricing.tours),
	).includes(TOUR_PROPERTIES.LANG);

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
			isPriceFetchInProgress,
			// @ts-expect-error TS(2339): Property 'clearBookingTime' does not exist on type... Remove this comment to see the full error message
			clearBookingTime,
			// @ts-expect-error TS(2339): Property 'isOpenDated' does not exist on type 'Rea... Remove this comment to see the full error message
			isOpenDated,
			booking,
			// @ts-expect-error TS(2339): Property 'onFetchCheckoutMetadata' does not exist ... Remove this comment to see the full error message
			onFetchCheckoutMetadata,
			product,
			hsid,
			onDeleteCart,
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
			if (
				id &&
				prevSelectedDate &&
				hsid &&
				hsid !== HSID_DEFAULT_VALUE &&
				getABTestingVariantBySandboxId(
					EXPERIMENT_NAMES.CROSS_SELL_EXPERIMENT,
					hsid,
					true,
				) === VARIANTS.TREATMENT
			) {
				deleteCart(id, hsid);
				onDeleteCart(id);
			}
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
			showDateChangeBanner: true,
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
		const {
			id,
			selectedTourId,
			pricing,
			selectedDate,
			subStage,
			showLangFiltersExperiment,
		} = this.props;
		const { showTicketSwipeSheet, languageSelected } = this.state;
		const { inventoryMapByTourDate } = pricing;
		const inventoryTimeSlots =
			// @ts-expect-error TS(2538): Type 'undefined' cannot be used as an index type.
			inventoryMapByTourDate?.[selectedTourId]?.[selectedDate];
		const isSingleTime = inventoryTimeSlots?.length === 1;
		const languageVsTourIdMapping = getLanguageVsTourIdMapping(pricing);
		if (
			this.showLanguageFilters &&
			showLangFiltersExperiment &&
			(!languageSelected ||
				checkNonLanguageToursExist(pricing) ||
				languageVsTourIdMapping[languageSelected].length !== 1 ||
				!isSingleTime ||
				(subStage !== '' && !isSingleTime))
		)
			return null;
		return (
			<Conditional if={!!selectedTourId}>
				<SingleTourTimeList>
					<TimeList
						id={id}
						tourId={selectedTourId}
						shouldAutoScroll={isSingleTime && !showTicketSwipeSheet}
					/>
				</SingleTourTimeList>
			</Conditional>
		);
	};

	getVariantTimeSectionTitle = () => {
		const {
			product,
			// @ts-expect-error TS(2339): Property 'inventoryData' does not exist on type 'R... Remove this comment to see the full error message
			inventoryData: { inventoryMap },
		} = this.props;

		if (isUnavailableProduct(inventoryMap)) return null;

		if (!hasMultipleAvailableVariants(product))
			return strings.VP_TITLE_TIME;

		if (this.showLanguageFilters && this.props.showLangFiltersExperiment)
			return strings.SELECT_PREFERRED_LANGUAGE;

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
			subStage,
			params: { lang, couponCode },
			// @ts-expect-error TS(2339): Property 'isOpenDated' does not exist on type 'Rea... Remove this comment to see the full error message
			isOpenDated,
			router,
			pricing,
			showLangFiltersExperiment,
		} = this.props;
		const { languageSelected } = this.state;
		const { inventoryMapByTourDate } = pricing;
		const stage = isOpenDated
			? BOOKING_FLOW_STAGE.CHECKOUT
			: BOOKING_FLOW_STAGE.SELECT;
		const nextStage =
			subStage === '' && showTimeStep && !isOpenDated
				? BOOKING_FLOW_SUBSTAGE.TIME
				: BOOKING_FLOW_SUBSTAGE.PAX;

		const inventoryTimeSlots =
			inventoryMapByTourDate?.[selectedTourId ?? '']?.[
				selectedDate ?? ''
			];
		const isSingleTime = inventoryTimeSlots?.length === 1;
		let tourOrTimeError = '';
		if (!selectedVariantId) {
			tourOrTimeError = strings.SELECT_TICKET_TYPE;
		} else if (!selectedTime) {
			tourOrTimeError = strings.SELECT_PREFERRED_TIME;
		}
		const languageVsTourIdMapping = getLanguageVsTourIdMapping(pricing);

		const selectedTour = pricing.tourMap[selectedTourId ?? '']?.[0];
		const selectedTourLanguage = getGuidedTourLanguageCode(selectedTour);

		if (!languageSelected && !selectedTourId) return <></>;

		const nextRoute = getBookingFlowRoute({
			lang,
			stage,
			subStage: nextStage,
			date: selectedDate,
			time: selectedTime,
			tourId: selectedTourId,
			variantId: selectedVariantId,
			couponCode,
			showCustomCheckoutCTA: router.query?.showCustomCheckoutCTA,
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
			showCustomCheckoutCTA: router.query?.showCustomCheckoutCTA,
		});

		if (
			this.showLanguageFilters &&
			showLangFiltersExperiment &&
			!languageSelected &&
			subStage === ''
		)
			return;

		if (
			this.showLanguageFilters &&
			showLangFiltersExperiment &&
			this.state.showTicketSwipeSheet
		)
			return (
				<BottomBar
					id={id}
					show
					nextRoute={nextRoute}
					nextUrl={nextUrl}
					drawerType={MWEB_DRAWER_TYPES.VARIANTS_DRAWER}
					isOpenDated={isOpenDated}
					tourId={selectedTourId}
					showDateOnly
					deactivateNextButton={!selectedTourId}
					defaultName={
						selectedTourId && !selectedTourLanguage
							? selectedTour.variantName ?? selectedTour.name
							: strings.GUIDED_TOUR_LANGUAGES[
									languageSelected ?? ''
							  ]
					}
				/>
			);

		if (
			this.showLanguageFilters &&
			showLangFiltersExperiment &&
			languageSelected &&
			subStage === '' &&
			(checkNonLanguageToursExist(pricing) ||
				languageVsTourIdMapping[languageSelected].length !== 1)
		)
			return (
				<StyledBottomBar>
					<Button
						size='medium'
						color='purps'
						variant='primary'
						onClick={() => {
							trackEvent({
								eventName: SELECT_PAGE.SELECT_PAGE_CTA_CLICKED,
								[ANALYTICS_PROPERTIES.LABEL]: 'Select ticket',
							});
							this.setState({ showTicketSwipeSheet: true });
						}}
						text={strings.NEXT}
					/>
				</StyledBottomBar>
			);

		if (
			this.showLanguageFilters &&
			showLangFiltersExperiment &&
			subStage === '' &&
			!isSingleTime
		)
			return (
				<StyledBottomBar>
					<Button
						size='medium'
						color='purps'
						variant='primary'
						onClick={() => {
							trackEvent({
								eventName: SELECT_PAGE.SELECT_PAGE_CTA_CLICKED,
								[ANALYTICS_PROPERTIES.LABEL]: 'Select time',
							});
							router.push(nextRoute, nextUrl);
						}}
						text={capitalizeOnlyFirstLetter(
							strings.SELECT_TIME.toLowerCase(),
						)}
					/>
				</StyledBottomBar>
			);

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

	getLangFilters = () => {
		const {
			id,
			isPriceFetchInProgress,
			subStage,
			showLangFiltersExperiment,
			pricing,
			selectedDate,
			inventoryData,
			selectedTourId,
		} = this.props as any;

		const { languageSelected } = this.state;

		const langVariantList = getFilteredVariantList({
			pricing,
			selectedDate,
			inventoryData,
			filterAdditionalProperty: TOUR_PROPERTIES.LANG,
		}) as any;

		if ((!this.showLanguageFilters && showLangFiltersExperiment) || !id)
			return null;
		return (
			<LanguageListWrapper>
				<LanguageList
					id={id}
					onClosestAvailableClick={this.onClickClosestAvailableDate}
					clearBookingObjectOnLangChange={subStage === ''}
					selectByDefault={Boolean(selectedTourId)}
					languageSelected={languageSelected}
					showLoading={isPriceFetchInProgress}
					onTourClick={(
						lang?: string | null,
						userTriggered?: boolean,
					) => {
						this.setState({
							languageSelected: lang,
						});

						if (!userTriggered) return;

						const variantList = getLanguageToursFiltered({
							tourList: getFilteredVariantList({
								pricing,
								selectedDate,
								inventoryData,
							}),
							languageSelected: lang as any,
						});

						if (
							variantList?.length > 1 &&
							langVariantList?.length > 1
						) {
							this.setState({
								showTicketSwipeSheet: true,
							});
						}
					}}
				/>
			</LanguageListWrapper>
		);
	};

	getDateChangeBanner = ({ addMargin }: { addMargin?: boolean }) => {
		const {
			selectedDate,
			params: { lang },
		} = this.props;
		const { showDateChangeBanner } = this.state;
		if (!showDateChangeBanner) return null;
		return (
			<DateChangeBanner
				addMargin={addMargin}
				data-qa-marker='select-page-date-changed-banner'
			>
				<Info />
				<p>
					{strings.VP_DATE_CHANGED} <br />
					<b>
						{selectedDate &&
							getHumanReadableDate(selectedDate, lang, 'MMMM Do')}
					</b>
				</p>
			</DateChangeBanner>
		);
	};

	isDateAvailable = (date: string) => {
		const {
			// @ts-expect-error TS(2339): Property 'inventoryData' does not exist on type 'R... Remove this comment to see the full error message
			inventoryData: { inventoryMap },
		} = this.props;

		const inventoryDetails = inventoryMap[date];
		return (
			inventoryDetails?.availableTourIds?.length > 0 &&
			inventoryDetails?.availability !== INVENTORY_STATUS.CLOSED
		);
	};

	render() {
		const {
			isCalendarOpen,
			showLoader,
			isNextAvailableDateClick,
			languageSelected,
			showTicketSwipeSheet,
		} = this.state;

		const {
			id,
			children,
			pricing,
			product,
			isPriceFetchInProgress,
			// @ts-expect-error TS(2339): Property 'inventoryData' does not exist on type 'R... Remove this comment to see the full error message
			inventoryData,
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
			showLangFiltersExperiment,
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
			inventoryMapByTourDate?.[selectedTourId ?? '']?.[
				selectedDate ?? ''
			];
		const isSingleTime = inventoryTimeSlots?.length === 1;
		const variantSelectionTitle = this.getVariantTimeSectionTitle();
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
					timeSelectionTitle={variantSelectionTitle}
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
					isPriceFetchInProgress={Boolean(isPriceFetchInProgress)}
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
						<div style={{ marginLeft: '1.5rem' }}>
							<TextBlock
								as='h2'
								style={{ marginBottom: '0.25rem' }}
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
								closeDateChangedBanner={() => {
									this.setState({
										showDateChangeBanner: false,
									});
								}}
							/>
						) : (
							<SingleDateBlock id={id} />
						)}
					</Section>
				</Conditional>
				{this.getDateChangeBanner({ addMargin: true })}
				<Section addBottomMargin>
					<Conditional if={variantSelectionTitle}>
						<TextBlock
							as='h2'
							style={{ marginLeft: '1.5rem' }} // need to apply margin if block isn't a p
							className='block'
							typeSetLabel={TYPE_LABELS.HEADING_XS}
						>
							{variantSelectionTitle}
						</TextBlock>
					</Conditional>
					<Conditional
						if={
							!hasSingleVariant &&
							!(
								this.showLanguageFilters &&
								showLangFiltersExperiment
							) &&
							this.isDateAvailable(selectedDate as string)
						}
					>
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
							routeToNextStepOnVariantClick={
								!(
									this.showLanguageFilters &&
									showLangFiltersExperiment
								)
							}
						/>
					</Conditional>

					<Conditional
						if={
							this.showLanguageFilters &&
							showLangFiltersExperiment
						}
					>
						{this.getLangFilters()}
					</Conditional>

					<Conditional
						if={
							this.showLanguageFilters &&
							showLangFiltersExperiment &&
							!languageSelected
								? false
								: hasSingleVariant ||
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
				<Conditional if={showTicketSwipeSheet}>
					<SlideUpPopup
						visible={showTicketSwipeSheet}
						heading={strings.VP_TITLE_SELECT_PREFERENCE}
						onClose={() => {
							this.setState({ showTicketSwipeSheet: false });
							this.props.onTimeListClose?.(id);
							this.setState({
								showDateChangeBanner: false,
							});
							trackEvent({
								eventName: 'Select page drawer close',
								[ANALYTICS_PROPERTIES.DRAWER_TYPE]:
									MWEB_DRAWER_TYPES.VARIANTS_DRAWER,
							});
						}}
					>
						<LanguageVariantSwipeSheet
							langSelected={languageSelected ?? ''}
							dateChangeBanner={this.getDateChangeBanner({
								addMargin: false,
							})}
							id={id ?? ''}
							onClosestAvailableClick={
								this.onClickClosestAvailableDate
							}
						/>
					</SlideUpPopup>
				</Conditional>
				<LivePriceBanner />

				<Conditional
					if={
						(subStage === '' ||
							subStage === BOOKING_FLOW_SUBSTAGE.TIME) &&
						(selectedTourId || languageSelected)
					}
				>
					{this.showBottomBar(
						!(
							(hasSingleVariant &&
								!(
									this.showLanguageFilters &&
									showLangFiltersExperiment
								)) ||
							isSingleTime
						) || showTicketSwipeSheet,
					)}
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
	const hsid = getSandboxID(state);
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
	onDeleteCart(baseTgid: string) {
		dispatch(removeAllRecommendationBookingStore(baseTgid));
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
