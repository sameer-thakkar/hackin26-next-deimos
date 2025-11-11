import React, { PureComponent } from 'react';
import { connect } from 'react-redux';
import Router from 'next/router';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { COLORS } from '@headout/fresh-aer';

import withCookies from 'HOC/withCookies';

import Calendar from 'Containers/common/calendar';

import Conditional from 'Components/common/conditional';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import TourDateButton from 'Components/common/tourDateButton';

import { CalendarIconSvg } from 'Assets/svg/mobile/bookingPage';

import { trackDateSelected, trackEvent } from 'Utils/analytics';
import {
	getAnalyticsFlowType,
	getAvailableToursCount,
	getBookingFlowRoute,
	getBookingFlowUrl,
} from 'Utils/bookingFlowUtils';
import {
	getCalendarFetchStatus,
	getPricesToDisplay,
	getPriceTagFromCalendarInv,
} from 'Utils/calendarUtils';
import {
	getPriceFormatWithTrimRule,
	getPricingTrimRule,
} from 'Utils/currencyUtils';
import { computeDaysTillExperience } from 'Utils/dateUtils';
import dayjs from 'Utils/dayjsUtil';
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
	getCitiesMap,
	getCurrenciesMap,
	getPricing,
	getProduct,
	getSelectPageExperimentFlow,
} from 'Utils/stateUtils';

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
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const MoreDatesButtonWrapper = styled.button<{
	isNarrow?: boolean;
	isTourItemWhiteWashed?: boolean;
	isSelectPageExperimentFlow?: any;
}>`
	display: flex;
	flex-direction: column;
	justify-content: center;
	text-align: center;
	align-items: center;
	${({ isSelectPageExperimentFlow }) =>
		!isSelectPageExperimentFlow?.mweb &&
		!isSelectPageExperimentFlow?.desktop &&
		'width: 4.875rem;'}
	padding: 0.625rem 0.625rem 0.75rem;
	border: 1px solid ${colors.WHITE};
	background-color: ${props =>
		(props as any).isSelected ? colors.PURPS_LEVEL[10] : colors.WHITE};
	cursor: pointer;
	border-radius: 8px;
	position: relative;
	height: 5.75rem;
	pointer-events: ${props =>
		(props as any).isCalendarOpen ? 'none' : 'auto'};

	.more-dates-button {
		display: flex;
		flex-direction: column;
		justify-content: center;
		text-align: center;
		align-items: center;

		.more-dates-button-text {
			margin-top: 0.25rem;
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM_HEAVY)};
		}
	}

	.more-dates-button-text {
		span {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM_HEAVY)};
			${({ isSelectPageExperimentFlow }) =>
				!isSelectPageExperimentFlow?.mweb &&
				!isSelectPageExperimentFlow?.desktop &&
				'text-decoration: underline;'}
			display: inline-block;
		}
	}

	@media (hover: hover) {
		&:hover {
			border: 0.0625rem solid ${colors.GREY_DS.G4a};
			border-color: ${props =>
				(props as any).isSelected ? colors.PURPS : colors.GREY_DS.G4a};
			background-color: ${colors.GREY_DS.G8};
		}
	}

	svg {
		height: 1.25rem;
		width: 1.25rem;

		path {
			stroke: ${colors.GREY['66']};
		}
	}

	@media (min-width: 1024px) and (max-width: 1200px) {
		svg {
			height: 1.5625rem;
			width: 1.5625rem;
		}
	}

	${({ isTourItemWhiteWashed }) =>
		isTourItemWhiteWashed &&
		`
        width: 3.5rem;
        height: 4.5rem;
        border-color: ${colors.GREY_DS.G2};
		background: ${colors.GREY_DS.G2};

		svg {
			path {
				stroke: ${colors.WHITE};
			}
		}

		.more-dates-button-text {
			span {
				${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_SMALL)};
			}
		}

		&:hover {
			border-color: ${colors.WHITE};
		}
	`};

	${({ isNarrow }) =>
		isNarrow &&
		`
        background: transparent;
        border:none;
        width: 3.25rem;
        height: 3.875rem;
        padding: 0;
        svg {
            height: 1rem;
            width: 1rem;
		}
		&:hover {
			border: none;
			background-color: ${COLORS.GRAY.G8};
        }
        .more-dates-button-text {
            margin-top: 0.25rem;
            span {
                ${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL_HEAVY)};
				text-decoration: none;
			}
		}
	`};

	@media (max-width: 768px) {
		margin-right: 0;
		right: 0;
		z-index: 1;
		width: 3.5rem;
		height: 4.5rem;

		${({ isNarrow }) =>
			!isNarrow &&
			`.more-dates-button::after {
            content: '';
            display: block;
            height: 100%;
            background: white;
            width: 0.625rem;
            position: absolute;
            right: -0.6875rem;
        }`}

		.more-dates-button {
			.more-dates-button-text {
				margin-top: 0.25rem;

				span {
					color: ${colors.GREY_DS.G3};
					${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL_HEAVY)};
				}
			}
		}
	}
`;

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
		display: grid;
		grid-auto-flow: column;
		align-items: end;
		${({ isSelectPageExperimentFlow }) =>
			!isSelectPageExperimentFlow?.desktop &&
			'justify-content: space-between;'}

		grid-column-gap: ${({
			// @ts-expect-error TS(2339): Property 'isSeatMap' does not exist on type 'Pick<... Remove this comment to see the full error message
			isSeatMap,
			isSelectPageExperimentFlow,
		}) =>
			isSeatMap
				? 0
				: isSelectPageExperimentFlow?.desktop ||
				  isSelectPageExperimentFlow?.mweb
				? '8px'
				: '0px'};
		grid-auto-columns: max-content;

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
			justify-content: space-between;

			padding: 0 1rem;
			-ms-overflow-style: none;
			scrollbar-width: none;
			-webkit-overflow-scrolling: touch;
			padding-bottom: 1rem;
			margin-bottom: -1rem;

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
			// @ts-expect-error TS(2339): Property 'citiesMap' does not exist on type 'Reado... Remove this comment to see the full error message
			citiesMap,
			// @ts-expect-error TS(2339): Property 'comparisonTableProductInfo' does not exi... Remove this comment to see the full error message
			comparisonTableProductInfo: { cityCode },
			booking,
			product,
			inventoryData,
		} = this.props;
		const { selectedTourId, selectedDate } = booking;
		const flowType = getAnalyticsFlowType(product);
		const timeZone = citiesMap?.[cityCode]?.timeZone;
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
			hidePrice,
			isCalendarFetchInProgress,
			product,
			isTourItemWhiteWashed = false,
			isNarrow = false,
		} = this.props;

		const { livePricingSupported } = product;
		const isLivePricingEnabled = checkIsLivePricingEnabled(
			PAGE_TYPE.BOOKING,
			livePricingSupported,
		);
		const shouldShowLoader =
			isLivePricingEnabled && isCalendarFetchInProgress;

		const dateBlocks: any[] = [];
		const datesToDisplay = isNarrow
			? (this as any).datesToDisplay.slice(
					0,
					SHOW_MAX_DATES_COMPARISION_TABLE,
			  )
			: (this as any).datesToDisplay;
		const { inventoryMap, currency } = inventoryData;
		let minInventoryMap = new Map(Object.entries(inventoryMap));

		datesToDisplay.forEach((dateStr: any, i: number) => {
			if (dateStr === 'Invalid Date') return;
			const inventory = inventoryMap?.[dateStr];
			const showMonth = HorizontalDateList.shouldShowMonth(
				datesToDisplay[i - 1],
				datesToDisplay[i],
			);
			const isSoldOut = inventory
				? (this as any).isDateSoldOutMap?.[dateStr]
				: false;
			const minInventory = minInventoryMap.get(dateStr);
			const priceTag = getPriceTagFromCalendarInv(minInventory, currency);
			let priceAsString = '';
			let isDiscounted = false;

			const pricesToDisplay = getPricesToDisplay(
				inventoryData,
				(this as any).datesToDisplay,
				this.props.currenciesMap,
			);

			const trimRule = getPricingTrimRule(pricesToDisplay);

			if (priceTag && trimRule !== null) {
				const { price, currency, discount } = priceTag;
				if (discount) isDiscounted = true;
				const priceTagCurrency = this.props.currenciesMap[currency];
				priceAsString = getPriceFormatWithTrimRule(
					price,
					priceTagCurrency,
					this.state.trimRule,
				);
			}
			dateBlocks.push(
				<TourDateButton
					id={dateStr}
					key={dateStr}
					// @ts-expect-error TS(2322): Type '{ id: any; key: any; showMonth: boolean; dat... Remove this comment to see the full error message
					showMonth={showMonth}
					date={dayjs(dateStr)}
					isAvailable={Boolean(inventory)}
					isSoldOut={isSoldOut}
					onClick={() =>
						this.onDateBlockClick({
							selectedDateKey: dateStr,
							price: priceTag?.price,
							currency: priceTag?.currency,
						})
					}
					isHighlighted={selectedDate === dateStr}
					price={priceAsString}
					hidePrice={hidePrice}
					isNarrow={isNarrow}
					isWhiteWashed={isTourItemWhiteWashed}
					isLoading={shouldShowLoader}
					isDiscounted={isDiscounted}
				/>,
			);
		});
		return dateBlocks;
	};

	setSingleCalendarMonth = (val: any) => {
		this.setState({
			isSingleCalendarMonth: val,
		});
	};

	getMoreDatesButton() {
		const { onClickMoreDates, isTourItemWhiteWashed, isNarrow } =
			this.props;
		return (
			<MoreDatesButtonWrapper
				onClick={onClickMoreDates}
				isTourItemWhiteWashed={isTourItemWhiteWashed}
				isNarrow={isNarrow}
				role='button'
				aria-label={strings.HORIZONTAL_DATE_LIST.MORE_DATES}
				aria-pressed={false}
				className='more-dates-button-wrapper'
			>
				<div className='more-dates-button'>
					<CalendarIconSvg aria-hidden={true} role='img' />
					<p className='more-dates-button-text'>
						<LSpan>{strings.HORIZONTAL_DATE_LIST.MORE_DATES}</LSpan>
					</p>
				</div>
			</MoreDatesButtonWrapper>
		);
	}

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
					className='date-list-container'
				>
					{this.getDateBlocks()}
					{this.shouldShowMoreDatesButton()
						? this.getMoreDatesButton()
						: null}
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

const mapStateToProps = (state: any, ownProps: any) => ({
	id: ownProps.id,
	pricing: getPricing(state, ownProps.id),
	inventoryData: getCalendarInventories(state, ownProps.id),
	citiesMap: getCitiesMap(state),
	selectedDate:
		ownProps.selectedDate ?? getBooking(state, ownProps.id)?.selectedDate,
	currenciesMap: getCurrenciesMap(state),
	product: getProduct(state, ownProps.id),
	booking: getBooking(state, ownProps.id),
	selectPageExperimentFlow: getSelectPageExperimentFlow(state, ownProps.id),
	isCalendarFetchInProgress: getCalendarFetchStatus({
		state,
		id: ownProps.id,
	}),
});

const mapDispatchToProps = {
	onDateChange: setBookingDate,
	onTourChange: setBookingTourId,
	onVariantChange: setBookingVariantId,
	onFilterChange: setBookingFilterValue,
};

const DateList = connect(
	mapStateToProps,
	mapDispatchToProps,
)(HorizontalDateList);

export default withCookies(DateList);
