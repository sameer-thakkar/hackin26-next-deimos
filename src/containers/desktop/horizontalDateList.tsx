import React from 'react';
import { connect } from 'react-redux';
import dynamic from 'next/dynamic';
import Router from 'next/router';
import { number } from 'card-validator';
import classNames from 'classnames';
import styled from 'styled-components';

import { getFontDetailsByLabel } from '@headout/aer';

import withCookies from 'HOC/withCookies';

import Conditional from 'Components/common/conditional';
import DateButton from 'Components/common/dateButton';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import DateBlock from 'Components/desktop/dateBlocks';

import { CalendarSvg } from 'Assets/svg/calendar';
import { CalendarIconSvg } from 'Assets/svg/mobile/bookingPage';

import { trackDateSelected, trackEvent } from 'Utils/analytics';
import {
	handleCachedDateExpiry,
	validateDateSelection,
} from 'Utils/bookingFlowUtils';
import { getPricesToDisplay,getPriceTagFromCalendarInv } from 'Utils/calendarUtils';
import { getPriceFormatWithTrimRule, getPricingTrimRule } from 'Utils/currencyUtils';
import { computeDaysTillExperience } from 'Utils/dateUtils';
import dayjs from 'Utils/dayjsUtil';
import { floorPrice, formatPrice } from 'Utils/gen';
import { readDateSelection } from 'Utils/localStorageUtils';
import PlatformUtils from 'Utils/platformUtils';
import { hasMultipleAvailableVariants } from 'Utils/productUtils';
import {
	getBooking,
	getCalendarInventories,
	getCitiesMap,
	getCurrenciesMap,
	getPricing,
	getProduct,
} from 'Utils/stateUtils';

import { setBookingDate } from 'Actions/booking';

import { TOUR_FLOW_TYPE } from 'Constants/constants';
import { ICurrency } from 'Constants/currency';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const Calendar = dynamic(() => import('Containers/common/calendar'));

const SHOW_MAX_DATES = 7;
const SHOW_MAX_DATES_COMPARISION_TABLE = 4;

const MoreDatesBlock = styled.div`
	display: flex;
	width: 4em;
	justify-content: center;
	align-items: center;
	flex-direction: column;
	cursor: pointer;
	border-radius: 0.6rem;
	span.more-dates-text {
		width: 4em;
		margin-top: 0.6666666667em;
		color: ${colors.GREY['66']};
		${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_SMALL)};
		text-decoration: underline;
		text-align: center;
	}

	.comparison-table-calendar-content-wrapper {
		min-width: auto;
		min-height: auto;
		box-shadow: none;
		background: none;
	}
`;

type HorizontalDateListProps = {
	id?: string;
	selectedDate?: string;
	onDateChange?: (...args: any[]) => any;
	onClickMoreDates?: (...args: any[]) => any;
	onClose?: (...args: any[]) => any;
	isCalendarOpen?: boolean;
	cookies?: any;
	inventoryData?: any;
	currenciesMap?: any;
	product?: any;
};

class HorizontalDateList extends React.PureComponent<HorizontalDateListProps> {
	static getDateStrFromDayJSDate(date: any) {
		return date.format('YYYY-MM-DD');
	}

	static shouldShowMonth(prevDate: any, currDate: any) {
		if (!prevDate) return true; // First element always show month
		if (dayjs(prevDate).month() !== dayjs(currDate).month()) return true; // Month changed, assuming sorted.
		return false;
	}

	constructor(props: HorizontalDateListProps) {
		super(props);
		// @ts-expect-error TS(2339): Property 'pricing' does not exist on type 'Readonl... Remove this comment to see the full error message
		const { id, selectedDate, pricing, onClickMoreDates, inventoryData } =
			this.props;
		const toStartDate =
			this.computeToStartDateFromSelectedDate(selectedDate);
		// Calculate dates that actually should be displayed in horizontal date list
		(this as any).datesToDisplay = this.getDatesToDisplay({ toStartDate });

		// Compute is each date sold out or not to avoid computation
		(this as any).isDateSoldOutMap = this.computeIsDateSoldOutMap();
		// Auto Select First date if available, but only if no date selected
		const { inventoryMap } = inventoryData;
		const cachedDate = readDateSelection(id);
		const validCachedDate = validateDateSelection(
			inventoryData,
			cachedDate,
		);
		if (cachedDate && !validCachedDate)
			handleCachedDateExpiry(id, cachedDate);
		const firstDateToDisplay =
			validCachedDate || (this as any).datesToDisplay?.[0];
		// Hack for opening calendar on Desktop for specific TGIDs
		if (inventoryMap?.[firstDateToDisplay] && !selectedDate) {
			this.onDateBlockClick({
				selectedDateKey: firstDateToDisplay,
				defaultSelection: true,
			});
			// open full calendar if auto-selecting future date
			if (
				!PlatformUtils.isDesktop() &&
				!dayjs(firstDateToDisplay).isSame(dayjs(), 'day')
			) {
				// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
				onClickMoreDates();
			}
		}
	}

	state = {
		isSingleCalendarMonth: false,
		trimRule: undefined
	};

	componentDidMount() {
		// @ts-expect-error TS(2339): Property 'pricing' does not exist on type 'Readonl... Remove this comment to see the full error message
		const { id, selectedDate, pricing, onClickMoreDates, inventoryData } =
			this.props;
		const toStartDate = this.computeToStartDateFromSelectedDate(
			this.props.selectedDate,
		);

		// Calculate dates that actually should be displayed in horizontal date list
		(this as any).datesToDisplay = this.getDatesToDisplay({ toStartDate });
		
		// Compute is each date sold out or not to avoid computation
		(this as any).isDateSoldOutMap = this.computeIsDateSoldOutMap();
		// Auto Select First date if available, but only if no date selected
		const { inventoryMap } = inventoryData;

		const pricesToDisplay = getPricesToDisplay(inventoryData, (this as any).datesToDisplay, this.props.currenciesMap)
		this.setState({ trimRule: getPricingTrimRule(pricesToDisplay) })
		const cachedDate = readDateSelection(id);
		const validCachedDate = validateDateSelection(
			inventoryData,
			cachedDate,
		);
		if (cachedDate && !validCachedDate)
			handleCachedDateExpiry(id, cachedDate);
		const firstDateToDisplay =
			validCachedDate || (this as any).datesToDisplay?.[0];
		// Hack for opening calendar on Desktop for specific TGIDs
		if (inventoryMap?.[firstDateToDisplay] && !selectedDate) {
			this.onDateBlockClick({
				selectedDateKey: firstDateToDisplay,
				defaultSelection: true,
			});
			// open full calendar if auto-selecting future date
			if (
				!PlatformUtils.isDesktop() &&
				!dayjs(firstDateToDisplay).isSame(dayjs(), 'day')
			) {
				// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
				onClickMoreDates();
			}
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
			const toStartDate = this.computeToStartDateFromSelectedDate(
				nextProps.selectedDate,
			);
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

	onDateBlockClick = ({ selectedDateKey, defaultSelection }: any) => {
		// @ts-expect-error TS(2339): Property 'isComparisonTable' does not exist on typ... Remove this comment to see the full error message
		const { id, inventoryData, onDateChange, isComparisonTable } =
			this.props;
		const { inventoryMap } = inventoryData;
		const invList = inventoryMap?.[selectedDateKey];
		if (!invList) {
			return;
		}
		// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
		onDateChange({
			id,
			date: selectedDateKey,
			isComparisonTable,
			defaultSelection,
		});
	};

	sendComparisonTableDateSelectedEvent = (dateStr: any) => {
		const {
			id,
			// @ts-expect-error TS(2339): Property 'citiesMap' does not exist on type 'Reado... Remove this comment to see the full error message
			citiesMap,
			// @ts-expect-error TS(2339): Property 'comparisonTableProductInfo' does not exi... Remove this comment to see the full error message
			comparisonTableProductInfo: { cityCode },
		} = this.props;
		const timeZone = citiesMap?.[cityCode]?.timeZone;
		trackDateSelected({
			flowType: 'Comparison Table',
			tgid: id,
			date: dateStr,
			leadingDays: computeDaysTillExperience(dateStr, timeZone),
		});
	};

	goToBookingFlow = (dateStr: any) => {
		// @ts-expect-error TS(2339): Property 'lang' does not exist on type 'Readonly<H... Remove this comment to see the full error message
		const { id, lang } = this.props;
		this.sendComparisonTableDateSelectedEvent(dateStr);
		Router.push(
			`/${
				lang && lang !== 'en' ? `[lang]/` : ''
			}book/[id]/select?date=${dateStr}`,
			`/${
				lang && lang !== 'en' ? `${lang}/` : ''
			}book/${id}/select?date=${dateStr}`,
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
			// @ts-expect-error TS(2339): Property 'isComparisonTable' does not exist on typ... Remove this comment to see the full error message
			isComparisonTable,
			currenciesMap,
		} = this.props;
		// @ts-expect-error TS(7034): Variable 'dateBlocks' implicitly has type 'any[]' ... Remove this comment to see the full error message
		const dateBlocks = [];
		const datesToDisplay = (this as any).datesToDisplay;
		datesToDisplay.forEach((dateStr: any, i: any) => {
			const { inventoryMap, currency } = inventoryData;
			const inventory = inventoryMap?.[dateStr];
			const showMonth = HorizontalDateList.shouldShowMonth(
				datesToDisplay[i - 1],
				datesToDisplay[i],
			);
			const isSoldOut = inventory ? false : true;
			const priceTag = getPriceTagFromCalendarInv(inventory, currency);
			let priceAsString;
			if (priceTag) {
				const { price, currency } = priceTag;
				const priceTagCurrency = currenciesMap[currency];
				priceAsString = getPriceFormatWithTrimRule(price, priceTagCurrency, this.state.trimRule)
			}
			dateBlocks.push(
				isComparisonTable ? (
					<DateBlock
						// @ts-expect-error TS(2322): Type '{ id: any; key: any; dateObj: Dayjs; isAvail... Remove this comment to see the full error message
						id={dateStr}
						key={dateStr}
						dateObj={dayjs(dateStr)}
						isAvailable={Boolean(inventory)}
						isSoldOut={isSoldOut}
						priceAsString={priceAsString}
						onClick={() => this.goToBookingFlow(dateStr)}
					/>
				) : (
					<DateButton
						id={dateStr}
						key={dateStr}
						date={dayjs(dateStr)}
						isAvailable={Boolean(inventory)}
						isSoldOut={isSoldOut}
						showMonth={showMonth}
						onClick={id =>
							this.onDateBlockClick({ selectedDateKey: id })
						}
						isHighlighted={selectedDate === dateStr}
					/>
				),
			);
		});
		// @ts-expect-error TS(7005): Variable 'dateBlocks' implicitly has an 'any[]' ty... Remove this comment to see the full error message
		return dateBlocks;
	};

	getMoreDatesButton() {
		const {
			id,
			isCalendarOpen,
			onClose,
			onClickMoreDates,
			// @ts-expect-error TS(2339): Property 'isComparisonTable' does not exist on typ... Remove this comment to see the full error message
			isComparisonTable,
			// @ts-expect-error TS(2339): Property 'lang' does not exist on type 'Readonly<H... Remove this comment to see the full error message
			lang,
			// @ts-expect-error TS(2339): Property 'comparisonTableProductInfo' does not exi... Remove this comment to see the full error message
			comparisonTableProductInfo,
		} = this.props;
		return isComparisonTable ? (
			<MoreDatesBlock
				onClick={onClickMoreDates}
				className={'more-dates-block'}
				role={'button'}
				tabIndex={0}
			>
				<CalendarSvg
					className={'calendar-icon'}
					aria-hidden='true'
					role='img'
				/>
				<LSpan className={'more-dates-text'}>
					{strings.HORIZONTAL_DATE_LIST.MORE_DATES}
				</LSpan>

				<Conditional if={isCalendarOpen}>
					<Calendar
						id={id}
						onClose={onClose}
						isComparisonTable={isComparisonTable}
						excludedClassesForClosingCalendar={[
							'more-dates-block',
							'calendar-icon',
							'more-dates-text',
						]}
						comparisonTableProductInfo={comparisonTableProductInfo}
						lang={lang}
						sendComparisonTableDateSelectedEvent={
							this.sendComparisonTableDateSelectedEvent
						}
						useGetTicketsClicked
						isGetTicketsClicked
					/>
				</Conditional>
			</MoreDatesBlock>
		) : (
			<div className='more-dates-button-wrapper'>
				<div className='more-dates-button' onClick={onClickMoreDates}>
					<CalendarIconSvg />
					<p className='more-dates-button-text'>
						<LSpan>{strings.HORIZONTAL_DATE_LIST.MORE_DATES}</LSpan>
					</p>
				</div>

				<Conditional if={isCalendarOpen}>
					<Calendar
						shouldScrollIntoView
						id={id}
						onClose={onClose}
						excludedClassesForClosingCalendar={[
							'more-dates-button',
							'more-dates-button-wrapper',
							'more-dates-button-text',
						]}
					/>
				</Conditional>
			</div>
		);
	}

	getDatesToDisplay = ({ toStartDate }: any) => {
		// TODO: The naming conv is fucked up repair it
		// Our date list start with day which has first available inventory
		// Or with the date selected in booking
		// @ts-expect-error TS(2339): Property 'isComparisonTable' does not exist on typ... Remove this comment to see the full error message
		const { isComparisonTable, inventoryData } = this.props;
		// @ts-expect-error TS(7034): Variable 'startHorizontalListWithDate' implicitly ... Remove this comment to see the full error message
		let startHorizontalListWithDate;
		if (toStartDate) {
			startHorizontalListWithDate = dayjs(toStartDate);
		} else {
			const { sortedInventoryDates } = inventoryData;
			const firstAvailDate = sortedInventoryDates[0];
			// If no date available, let firstAvail Date be today.
			startHorizontalListWithDate = firstAvailDate
				? dayjs(firstAvailDate)
				: dayjs();
		}
		// @ts-expect-error TS(7034): Variable 'datesToDisplay' implicitly has type 'any... Remove this comment to see the full error message
		const datesToDisplay = [];
		[
			...Array(
				isComparisonTable
					? SHOW_MAX_DATES_COMPARISION_TABLE
					: SHOW_MAX_DATES,
			),
		].forEach((_, i) => {
			// @ts-expect-error TS(7005): Variable 'startHorizontalListWithDate' implicitly ... Remove this comment to see the full error message
			const key = startHorizontalListWithDate
				.clone()
				.add(i, 'days')
				.format('YYYY-MM-DD');
			datesToDisplay.push(key);
		});

		// TODO: In these SHOW_MAX_DATES, if more than 4 unavailable, we fuck order and show first seven available.
		// @ts-expect-error TS(7005): Variable 'datesToDisplay' implicitly has an 'any[]... Remove this comment to see the full error message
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

	computeToStartDateFromSelectedDate(selectedDate: any) {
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
			return HorizontalDateList.getDateStrFromDayJSDate(toStartDate);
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
		// @ts-expect-error TS(2339): Property 'isComparisonTable' does not exist on typ... Remove this comment to see the full error message
		const { inventoryData, isComparisonTable } = this.props;
		if (!inventoryData) return <span>No pricing</span>;
		const dateListWrapperClassName = classNames({
			'date-list-wrapper': true,
			'comparison-table': isComparisonTable,
		});
		const dateListContainerClassName = classNames({
			'date-list-container': true,
			'comparison-table': isComparisonTable,
		});

		return (
			<div
				className={dateListWrapperClassName}
				ref={node => {
					(this as any).dateScroll = node;
				}}
			>
				<div className={dateListContainerClassName}>
					{this.getDateBlocks()}
					{this.shouldShowMoreDatesButton()
						? this.getMoreDatesButton()
						: null}
				</div>
			</div>
		);
	}
}

const mapStateToProps = (state: any, ownProps: any) => ({
	id: ownProps.id,
	inventoryData: getCalendarInventories(state, ownProps.id),
	citiesMap: getCitiesMap(state),
	currenciesMap: getCurrenciesMap(state),
	selectedDate: ownProps.isComparisonTable
		? null
		: getBooking(state, ownProps.id)?.selectedDate,
	pricing: getPricing(state, ownProps.id),
	product: getProduct(state, ownProps.id),
});

const mapDispatchToProps = (dispatch: any) => ({
	// @ts-expect-error TS(7031): Binding element 'id' implicitly has an 'any' type.
	onDateChange({ id, date, isComparisonTable, defaultSelection }) {
		dispatch(
			setBookingDate({ id, date, isComparisonTable, defaultSelection }),
		);
	},
});

const DateList = connect(
	mapStateToProps,
	mapDispatchToProps,
)(HorizontalDateList);

export default withCookies(DateList);
