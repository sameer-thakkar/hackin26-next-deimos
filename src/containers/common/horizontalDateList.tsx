import React, { PureComponent, useMemo } from 'react';
/* eslint-disable-next-line import/no-named-as-default -- next/router default export */
import Router from 'next/router';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';
import { getCitiesMap as getZCitiesMap } from 'Zustand/slices/cities/utils';
import type { TStoreState } from 'Zustand/type';
import { useZStore } from 'Zustand/ZustandProvider';

import { DateStrip } from '@headout/eevee';

import withCookies from 'HOC/withCookies';

import Calendar from 'Containers/common/calendar';

import Conditional from 'Components/common/conditional';

import { useAppDispatch } from 'Hooks/useAppDispatch';
import { useAppSelector } from 'Hooks/useAppSelector';
import { trackDateSelected, trackEvent } from 'Utils/analytics';
import { arrayMedian } from 'Utils/arrayUtils';
import {
	getAnalyticsFlowType,
	getAvailableToursCount,
	getBookingFlowRoute,
	getBookingFlowUrl,
} from 'Utils/bookingFlowUtils';
import { getDatesToDisplay as getFormattedDatesForStrip } from 'Utils/bookingUtils';
import {
	getCalendarFetchStatus,
	getPricesToDisplay,
	getPriceTagFromCalendarInv,
} from 'Utils/calendarUtils';
import { getPricingTrimRule } from 'Utils/currencyUtils';
import { computeDaysTillExperience } from 'Utils/dateUtils';
import dayjs from 'Utils/dayjsUtil';
import { getLinkedCalendarInventories } from 'Utils/linkedTgidCalendarUtils';
import { checkIsLivePricingEnabled } from 'Utils/livePricingUtils';
import PlatformUtils from 'Utils/platformUtils';
import { getDistinctTimes } from 'Utils/pricingUtils';
import {
	hasMultipleAvailableVariants,
	isLttCollectionId,
} from 'Utils/productUtils';
import {
	getBooking,
	getCalendarInventories,
	getCurrenciesMap,
	getPricing,
	getProduct,
	getSelectPageExperimentFlow,
} from 'Utils/stateUtils';
import type { TIntlAdapter } from 'I18n/types';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import {
	setBookingDate,
	setBookingFilterValue,
	setBookingTourId,
	setBookingVariantId,
} from 'Actions/booking';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import {
	ANALYTICS_FLOW_TYPE,
	BOOKING_FLOW_STAGE,
	BOOKING_FLOW_TYPE,
	CALENDAR_CONSTS,
	PAGE_TYPE,
	TOUR_FLOW_TYPE,
} from 'Constants/constants';
import type { ICurrency } from 'Constants/currency';
import {
	getLinkedTgidConfig,
	getTgidForDate,
	shouldRedirectForDate,
} from 'Constants/linkedTgids';

const DateListWrapper = styled.div<{
	isSelectPageExperimentFlow?: any;
}>`
	position: relative;

	-ms-overflow-style: none;
	scrollbar-width: none;

	&::-webkit-scrollbar {
		display: none;
	}

	.date-list-container {
		padding: 0;
		justify-content: space-between;

		button:focus-visible {
			outline: none !important;
		}
		.comparison-table {
			padding: 0;
			flex: 1;
			justify-content: space-between;
			align-items: center;
		}

		.month-text {
			display: none;
		}
	}

	.calendar-main-wrapper {
		right: 0;
	}

	@media (max-width: 768px) {
		width: 100%;
		height: 100%;
		overflow-x: auto;
		overflow-y: hidden;

		.date-list-container {
			padding: 0 1rem;
			-ms-overflow-style: none;
			scrollbar-width: none;
			-webkit-overflow-scrolling: touch;
			padding-bottom: 1rem;
			margin-bottom: -1rem;
			gap: 0;

			::-webkit-scrollbar {
				width: 0;
				background: transparent;
			}

			::-webkit-scrollbar-thumb {
				background: transparent;
			}
		}
	}
`;

const { HORIZONTAL_DATE_LIST } = CALENDAR_CONSTS;
const {
	SHOW_MAX_DATES_DESKTOP,
	SHOW_MAX_DATES_MWEB,
	SHOW_MAX_DATES_COMPACT_DATE_LIST,
	SHOW_MAX_DATES_DESKTOP_COMPACT,
} = HORIZONTAL_DATE_LIST;
const SHOW_MAX_DATES_COMPARISION_TABLE = 4;

export interface TrackDateChangeFuncArgs {
	date: string;
	prevDate?: string;
	isDefaultDate: boolean;
	price?: string;
	currency?: string;
	placement?: string;
	tourId?: string;
}

type HorizontalDateListProps = {
	id?: string;
	pricing?: any;
	inventoryDate?: any;
	selectedDate?: string;
	onDateChange?: (...args: any[]) => any;
	afterDateChange?: (...args: any[]) => any;
	onClickMoreDates?: (...args: any[]) => any;
	trackDateChangeFunc?: ({
		date,
		tourId,
		prevDate,
		isDefaultDate,
		price,
		currency,
		placement,
	}: TrackDateChangeFuncArgs) => void;
	onClose?: (...args: any[]) => any;
	isCalendarOpen?: boolean;
	cookies?: any;
	isNarrow?: boolean;
	isTourItemWhiteWashed?: boolean;
	hidePrice?: boolean;
	isCalendarFetchInProgress: boolean;
	product: any;
	showTimeSlotsInCalendar?: boolean;
	booking?: any;
	inventoryData?: any;
	routeToBookingFlow?: boolean;
	highlightSelectedDateInCalendar?: boolean;
	currenciesMap: ICurrency[];
	closeDateChangedBanner?: any;
	wrapperClassName?: string;
	onDateClick?: any;
	isSelectPageExperiment?: boolean;
	isComparisonTable?: boolean;
	onTourChange?: (args: any) => void;
	onFilterChange?: (args: any) => void;
	onVariantChange?: (args: any) => void;
	isSeatMap?: boolean;
	onSeatMapDateChange?: (date: string) => void;
	isAltFlow?: boolean;
	selectPageExperimentFlow?: any;
	cities?: any;
	intl: TIntlAdapter;
};

type HorizontalDateListState = any;

class HorizontalDateList extends PureComponent<
	HorizontalDateListProps,
	HorizontalDateListState
> {
	static getDateStrFromMomentDate(date: any) {
		return date.format('YYYY-MM-DD');
	}

	static shouldShowMonth(prevDate: any, currDate: any) {
		if (!PlatformUtils.isDesktop()) return false;
		if (!prevDate) return true; // First element always show month
		if (dayjs(prevDate).month() !== dayjs(currDate).month()) return true; // Month changed, assuming sorted.
		return false;
	}

	constructor(props: HorizontalDateListProps) {
		super(props);

		const { selectedDate, inventoryData, selectPageExperimentFlow } =
			this.props;

		const toStartDate = this.getFirstDateToShow(selectedDate);

		(this as any).SHOW_MAX_DATES = PlatformUtils.isDesktop()
			? selectPageExperimentFlow?.desktop &&
			  typeof window !== 'undefined' &&
			  window?.innerWidth < 1260
				? SHOW_MAX_DATES_DESKTOP_COMPACT
				: SHOW_MAX_DATES_DESKTOP
			: selectPageExperimentFlow?.mweb
			? SHOW_MAX_DATES_COMPACT_DATE_LIST
			: SHOW_MAX_DATES_MWEB;

		// Calculate dates that actually should be displayed in horizontal date list
		(this as any).datesToDisplay = this.getDatesToDisplay({ toStartDate });

		// Compute is each date sold out or not to avoid computation
		(this as any).isDateSoldOutMap = this.computeIsDateSoldOutMap();
		// Auto Select First date if available, but only if no date selected
		const { inventoryMap } = inventoryData;

		const firstDateToDisplay = (this as any).datesToDisplay?.[0];

		// Hack for opening calendar on Desktop for specific TGIDs
		if (inventoryMap?.[firstDateToDisplay] && !selectedDate) {
			this.onDateBlockClick({
				selectedDateKey: firstDateToDisplay,
				defaultSelection: true,
			});
		}
	}

	state = {
		isSingleCalendarMonth: false,
		trimRule: undefined,
	};

	componentDidMount() {
		const { selectedDate, inventoryData, product } = this.props;
		const toStartDate = this.getFirstDateToShow(this.props.selectedDate);

		// Calculate dates that actually should be displayed in horizontal date list
		(this as any).datesToDisplay = this.getDatesToDisplay({ toStartDate });

		// Compute is each date sold out or not to avoid computation
		(this as any).isDateSoldOutMap = this.computeIsDateSoldOutMap();
		// Auto Select First date if available, but only if no date selected

		const { inventoryMap } = inventoryData;

		const pricesToDisplay = getPricesToDisplay(
			inventoryData,
			(this as any).datesToDisplay,
			this.props.currenciesMap,
		);

		this.setState({ trimRule: getPricingTrimRule(pricesToDisplay) });

		const firstDateToDisplay = (this as any).datesToDisplay?.[0];
		// Hack for opening calendar on Desktop for specific TGIDs

		const isSharedAirportTransferFlow =
			product?.flowType === BOOKING_FLOW_TYPE.SHARED_AIRPORT_TRANSFER ||
			product?.flowType === BOOKING_FLOW_TYPE.POINT_TO_POINT_TRANSPORT;
		if (
			inventoryMap?.[firstDateToDisplay] &&
			!selectedDate &&
			!isSharedAirportTransferFlow // shared transfer flow takes care of selecting a date
		) {
			this.onDateBlockClick({
				selectedDateKey: firstDateToDisplay,
				defaultSelection: true,
				isOnMount: true,
			});
		}
		try {
			if (selectedDate && this.props.trackDateChangeFunc) {
				let minInventoryMap = new Map(Object.entries(inventoryMap));
				const minInventory = minInventoryMap.get(selectedDate);
				const priceTag = getPriceTagFromCalendarInv(
					minInventory,
					inventoryData.currency,
				);
				this.props.trackDateChangeFunc?.({
					date: selectedDate,
					isDefaultDate: true,
					currency:
						this.props.currenciesMap[inventoryData.currency]?.code,
					price: priceTag?.price,
					tourId: this.props.booking?.selectedTourId,
				});
			}
		} catch (error) {
			// do nothing
		}
	}

	componentDidUpdate(): void {
		const { inventoryData } = this.props;
		const { sortedInventoryDates } = inventoryData;
		const firstAvailDate = sortedInventoryDates[0];
		if (!this.props.selectedDate) {
			this.onDateBlockClick({
				selectedDateKey: firstAvailDate,
			});
		}
	}

	UNSAFE_componentWillUpdate(nextProps: any) {
		// If the user changed selected date via calendar, we will need to update horizontal list.
		// In the case, list should start with the date selected => date in booking store.
		const currSelectedDate = nextProps.selectedDate;
		if (
			currSelectedDate &&
			(this as any).datesToDisplay &&
			!(this as any).datesToDisplay.find(
				(date: any) => date === currSelectedDate,
			)
		) {
			const toStartDate = this.getFirstDateToShow(nextProps.selectedDate);
			(this as any).datesToDisplay = this.getDatesToDisplay({
				toStartDate,
			});
			(this as any).dateScroll.scrollLeft = 0;
		} else if (!nextProps.isCalendarOpen && this.props.isCalendarOpen) {
			const datesToDisplay = (this as any).datesToDisplay;
			const index = datesToDisplay.indexOf(currSelectedDate);
			const width = (this as any).dateScroll.scrollWidth;
			(this as any).dateScroll.scrollLeft =
				((index - 1.5) / (datesToDisplay.length + 1)) * width; // To align it to center
			// To align it to center
		}
	}

	onDateBlockClick = ({
		selectedDateKey,
		defaultSelection,
		isOnMount,
		price,
		currency,
	}: any) => {
		const {
			id,
			inventoryData,
			onDateChange,
			isComparisonTable,
			onTourChange,
			onVariantChange,
			isSeatMap,
			onSeatMapDateChange,
			isAltFlow,
			booking,
			pricing,
			product,
			selectedDate: prevDate,
			trackDateChangeFunc,
			closeDateChangedBanner,
			onDateClick,
		} = this.props;

		const { inventoryMap } = inventoryData;
		const { selectedTourId } = booking ?? {};
		const inventory = inventoryMap?.[selectedDateKey];
		if (!inventory || selectedDateKey === prevDate) {
			return;
		}

		// Check for linked TGID redirect (skip on default/mount selection)
		if (!defaultSelection && !isOnMount && id) {
			const linkedConfig = getLinkedTgidConfig(id);
			if (linkedConfig && shouldRedirectForDate(id, selectedDateKey)) {
				const targetTgid = getTgidForDate(id, selectedDateKey);
				// @ts-expect-error TS(2339): Property 'lang' does not exist on type 'Readonly<H... Remove this comment to see the full error message
				const { lang, couponCode } = this.props;
				const url = getBookingFlowUrl({
					id: targetTgid,
					lang,
					stage: BOOKING_FLOW_STAGE.SEATMAP_VARIANT,
					date: selectedDateKey,
					couponCode,
				});
				window.location.href = url;
				return;
			}
		}

		onDateClick?.(selectedDateKey);

		if (onSeatMapDateChange && !isOnMount) {
			if (pricing) {
				const { availabilities } = pricing;
				const allTimes = getDistinctTimes(
					availabilities,
					{ date: selectedDateKey },
					true,
				);
				trackDateSelected({
					eventName: ANALYTICS_EVENTS.QUICK_DATE_SELECTED,
					date: selectedDateKey,
					tgid: id,
					flowType: BOOKING_FLOW_TYPE.SEATMAP,
					tourId: selectedTourId,
					[ANALYTICS_PROPERTIES.NO_OF_TIME_SLOTS]: allTimes?.length,
				});
			}
			onSeatMapDateChange(selectedDateKey);
		} else {
			onDateChange?.({
				id,
				date: selectedDateKey,
				isComparisonTable,
				defaultSelection,
			});
			trackDateChangeFunc?.({
				date: selectedDateKey,
				prevDate,
				isDefaultDate: defaultSelection,
				price,
				currency,
			});
		}

		if (closeDateChangedBanner) closeDateChangedBanner();

		/* Clear Tour Selection on Date Change
		 isAltFlow - Alternate flow doesn't allow variants to be changed
		 @remark - Alternate flow includes Shared airport transfers
		*/
		if (
			hasMultipleAvailableVariants(product) &&
			!isSeatMap &&
			!isAltFlow &&
			!booking?.isExperimentalFlow
		) {
			onTourChange?.({ id, defaultSelection: true });
			onVariantChange?.({ id, defaultSelection: true });
		}
	};

	sendComparisonTableDateSelectedEvent = (dateStr: any) => {
		const {
			id,
			cities,
			// @ts-expect-error TS(2339): Property 'comparisonTableProductInfo' does not exi... Remove this comment to see the full error message
			comparisonTableProductInfo: { cityCode },
			booking,
			product,
			inventoryData,
		} = this.props;
		const { selectedTourId, selectedDate } = booking;
		const flowType = getAnalyticsFlowType(product);
		const timeZone = cities?.[cityCode]?.timeZone;
		const availableToursCount =
			flowType === ANALYTICS_FLOW_TYPE.MULTI_TOUR ||
			flowType === ANALYTICS_FLOW_TYPE.SINGLE_TOUR
				? getAvailableToursCount(inventoryData, selectedDate)
				: null;

		trackDateSelected({
			date: dateStr,
			leadingDays: computeDaysTillExperience(dateStr, timeZone),
			tgid: id,
			flowType,
			tourId: selectedTourId,
			availableToursCount,
		});
	};

	goToBookingFlow = (dateStr: any) => {
		// @ts-expect-error TS(2339): Property 'lang' does not exist on type 'Readonly<H... Remove this comment to see the full error message
		const { id, lang } = this.props;
		this.sendComparisonTableDateSelectedEvent(dateStr);
		const stage = BOOKING_FLOW_STAGE.SELECT;

		Router.push(
			getBookingFlowRoute({ id, lang, stage, date: dateStr }),
			getBookingFlowUrl({ id, lang, stage, date: dateStr }),
		);
	};

	onClickMoreDates = () => {
		const { onClickMoreDates } = this.props;
		if (onClickMoreDates) {
			this.sendAnalyticsEvent();
			onClickMoreDates();
		}
	};

	getDateBlocks = () => {
		const {
			selectedDate,
			inventoryData,
			isCalendarFetchInProgress,
			product,
			isNarrow = false,
			onClickMoreDates,
			currenciesMap,
			isSeatMap,
			intl,
		} = this.props;

		const { livePricingSupported } = product;
		const isLivePricingEnabled = checkIsLivePricingEnabled(
			PAGE_TYPE.BOOKING,
			livePricingSupported,
		);
		const shouldShowLoader =
			isLivePricingEnabled && isCalendarFetchInProgress;

		const datesToDisplay = isNarrow
			? (this as any).datesToDisplay.slice(
					0,
					SHOW_MAX_DATES_COMPARISION_TABLE,
			  )
			: (this as any).datesToDisplay;
		const { inventoryMap, currency } = inventoryData;
		let minInventoryMap = new Map(Object.entries(inventoryMap));

		const priceOf = (inventory: any) => {
			if (!inventory) return Number.MAX_SAFE_INTEGER;
			return inventory?.listingPrice;
		};

		const getMedianPrice = () => {
			const priceList = new Set();
			minInventoryMap.forEach((inv: any) => {
				const price = priceOf(inv);
				priceList.add(price);
			});
			let median = arrayMedian([
				...(priceList as unknown as Array<number>),
			]);

			// Don't show the only price as discounted
			if (priceList.size === 1) median -= 1;
			return median;
		};

		// Format dates for the new DateStrip component
		const formattedDates = getFormattedDatesForStrip({
			dates: datesToDisplay,
			inventoryData,
			isDateSoldOutMap: (this as any).isDateSoldOutMap,
			minInventoryMap,
			currenciesMap,
			isPriceFetchInProgress: shouldShowLoader,
			showOriginalPriceAsPrimary: false,
			medianPrice: getMedianPrice(),
		});

		const shouldShowMoreDates = this.shouldShowMoreDatesButton();

		const handleDateSelect = (dateId: string) => {
			const minInventory = minInventoryMap.get(dateId);
			const priceTag = getPriceTagFromCalendarInv(minInventory, currency);
			this.onDateBlockClick({
				selectedDateKey: dateId,
				price: priceTag?.price,
				currency: priceTag?.currency,
			});
		};

		return (
			<DateStrip
				isMobile={isSeatMap || !PlatformUtils.isDesktop()}
				dates={formattedDates}
				selectedDate={selectedDate}
				onDateSelect={handleDateSelect}
				className='date-list-container'
				{...(shouldShowMoreDates && onClickMoreDates
					? {
							shouldShowMoreDatesButton: true,
							onMoreDatesClick: onClickMoreDates,
							moreDatesLocalisedLabel: intl.t(
								'HORIZONTAL_DATE_LIST.MORE_DATES',
							),
					  }
					: { shouldShowMoreDatesButton: false })}
			/>
		);
	};

	setSingleCalendarMonth = (val: any) => {
		this.setState({
			isSingleCalendarMonth: val,
		});
	};

	getDatesToDisplay = ({ toStartDate }: any) => {
		const { isComparisonTable, inventoryData, isNarrow, selectedDate } =
			this.props;
		let firstDateInView: any;
		if (isNarrow) {
			firstDateInView = dayjs(selectedDate);
		} else if (toStartDate) {
			firstDateInView = dayjs(toStartDate);
		} else {
			const { sortedInventoryDates } = inventoryData;
			const firstAvailDate = sortedInventoryDates[0];
			// If no date available, let firstAvail Date be today.
			firstDateInView = firstAvailDate ? dayjs(firstAvailDate) : dayjs();
		}

		const datesToDisplay = [
			...Array(
				isComparisonTable || isNarrow
					? SHOW_MAX_DATES_COMPARISION_TABLE
					: (this as any).SHOW_MAX_DATES,
			),
		].map((_, i) =>
			firstDateInView
				.clone()
				.add(isNarrow ? i - 1 : i, 'days')
				.locale('en')
				.format('YYYY-MM-DD'),
		);

		return datesToDisplay;
	};

	/* Show more dates button if any available date not in list*/
	shouldShowMoreDatesButton = () => {
		const { inventoryMap, sortedInventoryDates } = this.props.inventoryData;
		if (!(this as any).datesToDisplay || !inventoryMap) {
			return false;
		}
		const availableDatesInDisplay = (this as any).datesToDisplay.filter(
			(date: any) => !!inventoryMap?.[date],
		);
		return availableDatesInDisplay.length < sortedInventoryDates.length;
	};

	computeIsDateSoldOutMap() {
		const {
			inventoryData: { inventoryMap },
		} = this.props;
		return Object.keys(inventoryMap).map(date => [
			date,
			!Object.values(inventoryMap?.[date]).some(
				inv => (inv as any)?.availability !== 'CLOSED',
			),
		]);
	}

	getFirstDateToShow(selectedDate: any) {
		// If no selected, return nothing.
		if (!selectedDate) {
			return null;
		}
		// Else first date within selected date - 2 days is the start date.

		const {
			inventoryData: { sortedInventoryDates },
		} = this.props;
		const toStartDate = dayjs(selectedDate).subtract(2, 'days');
		if (toStartDate.isAfter(dayjs(sortedInventoryDates[0]))) {
			return HorizontalDateList.getDateStrFromMomentDate(toStartDate);
		}
		return sortedInventoryDates[0];
	}

	sendAnalyticsEvent = () => {
		const { id, product } = this.props;
		const isMultiVariant = hasMultipleAvailableVariants(product);
		// Analytics Desktop Events # Calendar Viewed
		trackEvent({
			eventName: 'Calendar Viewed',
			'Tour Group ID': id,
			'Calendar Type': 'popup',
			'Flow Type': isMultiVariant
				? TOUR_FLOW_TYPE.MULTI_TOUR_FLOW
				: TOUR_FLOW_TYPE.SINGLE_TOUR_FLOW,
		});
	};

	render() {
		const {
			inventoryData,
			id,
			isCalendarOpen,
			onClose,
			afterDateChange,
			hidePrice,
			isSeatMap,
			isAltFlow,
			showTimeSlotsInCalendar,
			routeToBookingFlow,
			highlightSelectedDateInCalendar = true,
			wrapperClassName,
			product,
			closeDateChangedBanner,
			isSelectPageExperiment,
			selectPageExperimentFlow,
			trackDateChangeFunc,
		} = this.props;

		if (!inventoryData) return null;
		const isLtt = isLttCollectionId(product);

		return (
			<DateListWrapper
				isSelectPageExperimentFlow={selectPageExperimentFlow}
				className={wrapperClassName}
			>
				<div
					ref={node => {
						(this as any).dateScroll = node;
					}}
				>
					{this.getDateBlocks()}
				</div>

				<Conditional if={isCalendarOpen}>
					<Calendar
						id={id}
						onClose={onClose}
						routeToBookingFlow={routeToBookingFlow}
						showTimeSlots={showTimeSlotsInCalendar}
						trackCalendarDateSelected={!isSeatMap}
						excludedClassesForClosingCalendar={[
							'more-dates-button',
							'more-dates-button-wrapper',
							'more-dates-button-text',
						]}
						hidePrice={hidePrice}
						isSeatmap={isSeatMap}
						isAltFlow={isAltFlow}
						isLtt={isLtt}
						afterDateChange={afterDateChange}
						highlightSelectedDate={highlightSelectedDateInCalendar}
						closeDateChangedBanner={closeDateChangedBanner}
						showLoader={isSelectPageExperiment}
						trackDateSelected={
							trackDateChangeFunc
								? ({
										date,
										price,
										currency,
								  }: TrackDateChangeFuncArgs) => {
										trackDateChangeFunc({
											date,
											price,
											currency,
											isDefaultDate: false,
											placement: 'Calendar',
										});
								  }
								: undefined
						}
					/>
				</Conditional>
			</DateListWrapper>
		);
	}
}

const mapStateToProps = (state: any, ownProps: any) => {
	const { id } = ownProps;
	// Use merged calendar data for linked TGIDs
	const linkedConfig = id ? getLinkedTgidConfig(id) : null;
	const inventoryData = linkedConfig
		? getLinkedCalendarInventories(state, id)
		: getCalendarInventories(state, id);

	return {
		id,
		pricing: getPricing(state, id),
		inventoryData,
		cities: getZCitiesMap(ownProps?.zState),
		selectedDate:
			ownProps.selectedDate ?? getBooking(state, id)?.selectedDate,
		currenciesMap: getCurrenciesMap(state),
		product: getProduct(state, id),
		booking: getBooking(state, id),
		selectPageExperimentFlow: getSelectPageExperimentFlow(state, id),
		isCalendarFetchInProgress: getCalendarFetchStatus({
			state,
			id,
		}),
	};
};

const mapDispatchToProps = {
	onDateChange: setBookingDate,
	onTourChange: setBookingTourId,
	onVariantChange: setBookingVariantId,
	onFilterChange: setBookingFilterValue,
};

const HorizontalDateListWithIntl = (
	props: Omit<HorizontalDateListProps, 'intl'>,
) => {
	const intl = useIntlAdapter();
	return <HorizontalDateList {...props} intl={intl} />;
};

const selectHorizontalDateListZState = (state: TStoreState) => ({
	cities: getZCitiesMap(state),
});

const ConnectedDateList = (ownProps: any) => {
	const zState = useZStore(selectHorizontalDateListZState);
	const stateProps = useAppSelector((state: any) =>
		mapStateToProps(state, { ...ownProps, zState }),
	);
	const dispatch = useAppDispatch();
	const dispatchProps = useMemo(() => {
		const b: any = {};
		for (const k of Object.keys(mapDispatchToProps))
			b[k] = (...a: any[]) =>
				dispatch((mapDispatchToProps as any)[k](...a));
		return b;
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [dispatch]);
	return (
		<HorizontalDateListWithIntl
			{...ownProps}
			{...stateProps}
			{...dispatchProps}
		/>
	);
};

export default withCookies(ConnectedDateList);
