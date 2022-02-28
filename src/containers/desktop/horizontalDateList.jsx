/* Node Dependencies */
import React from 'react';
import Router from 'next/router';
import dynamic from 'next/dynamic';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import styled from 'styled-components';
import moment from 'moment';
import withCookies from 'HOC/withCookies';
import classNames from 'classnames';
import { getFontDetailsByLabel } from '@headout/aer';

/* Components/Containers */
import LSpan from 'Components/common/localizedTags/localizedSpan';
import DateButton from 'Components/common/dateButton';
const Calendar = dynamic(() => import('Components/common/calendar'));
import Conditional from 'Components/common/conditional';
import DateBlock from 'Components/desktop/dateBlocks';

/* Utilities */
import PlatformUtils from 'Utils/platformUtils';
import {
	handleCachedDateExpiry,
	isSingleTourProduct,
	validateDateSelection,
} from 'Utils/bookingFlowUtils';
import { getBooking, getCitiesMap, getPricing } from 'Utils/stateUtils';
import { trackDateSelected, trackEvent } from 'Utils/analytics';
import {
	getListingPriceFromPriceProfile,
	getPriceTag,
} from 'Utils/pricingUtils';
import { flatten, floorPrice, formatPrice } from 'Utils/gen';
import { computeDaysTillExperience } from 'Utils/dateUtils';

/* Actions */
import { setBookingDate } from 'Actions/booking';

/* Constants */
import { strings } from 'Constants/strings';
import { TOUR_FLOW_TYPE } from 'Constants/constants';

/* Assets */
import { CalendarIconSvg } from 'Assets/svg/mobile/bookingPage';
import { CalendarSvg } from 'Assets/svg/calendar';

/* Typography */
import TYPE_LABELS from 'Static/typography/labels';
import colors from 'Static/typography/colors';
import { readDateSelection } from 'Utils/localStorageUtils';

const SHOW_MAX_DATES = 7;
const SHOW_MAX_DATES_COMPARISION_TABLE = 4;

const MoreDatesBlock = styled.div`
	display: flex;
	width: 4em;
	justify-content: center;
	align-items: center;
	flex-direction: column;
	cursor: pointer;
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

class HorizontalDateList extends React.PureComponent {
	static getDateStrFromMomentDate(date) {
		return date.format('YYYY-MM-DD');
	}

	static shouldShowMonth(prevDate, currDate) {
		if (!prevDate) return true; // First element always show month
		if (moment(prevDate).month() !== moment(currDate).month()) return true; // Month changed, assuming sorted.
		return false;
	}

	static propTypes = {
		id: PropTypes.string,
		pricing: PropTypes.object,
		selectedDate: PropTypes.string,
		onDateChange: PropTypes.func,
		onClickMoreDates: PropTypes.func,
		onClose: PropTypes.func,
		isCalendarOpen: PropTypes.bool,
		cookies: PropTypes.object,
	};

	constructor(props) {
		super(props);
		const { id, selectedDate, pricing, onClickMoreDates } = this.props;
		const toStartDate = this.computeToStartDateFromSelectedDate(
			selectedDate,
		);
		// Calculate dates that actually should be displayed in horizontal date list
		this.datesToDisplay = this.getDatesToDisplay({ toStartDate });

		// Compute is each date sold out or not to avoid computation
		this.isDateSoldOutMap = this.computeIsDateSoldOutMap();
		// Auto Select First date if available, but only if no date selected
		const { inventoryMap } = pricing;
		const cachedDate = readDateSelection(id);
		const validCachedDate = validateDateSelection(pricing, cachedDate);
		if (cachedDate && !validCachedDate)
			handleCachedDateExpiry(id, cachedDate);
		const firstDateToDisplay = validCachedDate || this.datesToDisplay?.[0];
		// Hack for opening calendar on Desktop for specific TGIDs
		if (inventoryMap?.[firstDateToDisplay] && !selectedDate) {
			this.onDateBlockClick({
				selectedDateKey: firstDateToDisplay,
				defaultSelection: true,
			});
			// open full calendar if auto-selecting future date
			if (
				!PlatformUtils.isDesktop() &&
				!moment(firstDateToDisplay).isSame(moment(), 'day')
			) {
				onClickMoreDates();
			}
		}
	}

	state = {
		isSingleCalendarMonth: false,
	};

	componentDidMount() {
		const { id, selectedDate, pricing, onClickMoreDates } = this.props;
		const toStartDate = this.computeToStartDateFromSelectedDate(
			this.props.selectedDate,
		);

		// Calculate dates that actually should be displayed in horizontal date list
		this.datesToDisplay = this.getDatesToDisplay({ toStartDate });

		// Compute is each date sold out or not to avoid computation
		this.isDateSoldOutMap = this.computeIsDateSoldOutMap();
		// Auto Select First date if available, but only if no date selected
		const { inventoryMap } = pricing;
		const cachedDate = readDateSelection(id);
		const validCachedDate = validateDateSelection(pricing, cachedDate);
		if (cachedDate && !validCachedDate)
			handleCachedDateExpiry(id, cachedDate);
		const firstDateToDisplay = validCachedDate || this.datesToDisplay?.[0];
		// Hack for opening calendar on Desktop for specific TGIDs
		if (inventoryMap?.[firstDateToDisplay] && !selectedDate) {
			this.onDateBlockClick({
				selectedDateKey: firstDateToDisplay,
				defaultSelection: true,
			});
			// open full calendar if auto-selecting future date
			if (
				!PlatformUtils.isDesktop() &&
				!moment(firstDateToDisplay).isSame(moment(), 'day')
			) {
				onClickMoreDates();
			}
		}
	}

	componentWillUpdate(nextProps) {
		// If the user changed selected date via calendar, we will need to update horizontal list.
		// In the case, list should start with the date selected => date in booking store.
		const currSelectedDate = nextProps.selectedDate;
		if (
			currSelectedDate &&
			this.datesToDisplay &&
			!this.datesToDisplay.find(date => date === currSelectedDate)
		) {
			const toStartDate = this.computeToStartDateFromSelectedDate(
				nextProps.selectedDate,
			);
			this.datesToDisplay = this.getDatesToDisplay({ toStartDate });
			this.dateScroll.scrollLeft = 0;
		} else if (!nextProps.isCalendarOpen && this.props.isCalendarOpen) {
			const datesToDisplay = this.datesToDisplay;
			const index = datesToDisplay.indexOf(currSelectedDate);
			const width = this.dateScroll.scrollWidth;
			this.dateScroll.scrollLeft =
				((index - 1.5) / (datesToDisplay.length + 1)) * width; // To align it to center
		}
	}

	onDateBlockClick = ({ selectedDateKey, defaultSelection }) => {
		const { id, pricing, onDateChange, isComparisonTable } = this.props;
		const { inventoryMap } = pricing;
		const invList = inventoryMap?.[selectedDateKey];
		if (!invList) {
			return;
		}
		onDateChange({
			id,
			date: selectedDateKey,
			isComparisonTable,
			defaultSelection,
		});
	};

	sendComparisonTableDateSelectedEvent = dateStr => {
		const {
			id,
			citiesMap,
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

	goToBookingFlow = dateStr => {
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
		const { selectedDate, pricing, isComparisonTable } = this.props;
		const dateBlocks = [];
		const datesToDisplay = this.datesToDisplay;
		const priceOf = inventory => {
			if (!inventory) return Number.MAX_SAFE_INTEGER;
			return getListingPriceFromPriceProfile(
				inventory?.finalPriceProfile,
			);
		};
		datesToDisplay.forEach((dateStr, i) => {
			const { inventoryMap, priceProfileMap, currency } = pricing;
			const invList = inventoryMap?.[dateStr];
			const showMonth = HorizontalDateList.shouldShowMonth(
				datesToDisplay[i - 1],
				datesToDisplay[i],
			);
			const isSoldOut = invList
				? this.isDateSoldOutMap?.[dateStr]
				: false;
			let minInventoryMap = {};
			Object.keys(inventoryMap).forEach(dateKey => {
				const flattenInventoryByDate = flatten(inventoryMap[dateKey]);
				minInventoryMap = {
					...minInventoryMap,
					[dateKey]: flattenInventoryByDate.reduce(
						(current, prev) => {
							return priceOf(current) < priceOf(prev)
								? current
								: prev;
						},
						{},
					),
				};
			});
			const minInventory = minInventoryMap?.[dateStr];
			const priceTag = getPriceTag(
				minInventory,
				priceProfileMap,
				currency,
			);
			let priceAsString;
			if (priceTag) {
				const { price, currency: priceTagCurrency } = priceTag;
				priceAsString = formatPrice(
					floorPrice(price),
					priceTagCurrency,
					true,
				);
			}
			dateBlocks.push(
				isComparisonTable ? (
					<DateBlock
						id={dateStr}
						key={dateStr}
						dateObj={moment(dateStr)}
						isAvailable={Boolean(invList)}
						isSoldOut={isSoldOut}
						priceAsString={priceAsString}
						onClick={() => this.goToBookingFlow(dateStr)}
					/>
				) : (
					<DateButton
						id={dateStr}
						key={dateStr}
						date={moment(dateStr)}
						isAvailable={Boolean(invList)}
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
		return dateBlocks;
	};

	setSingleCalendarMonth = val => {
		this.setState({
			isSingleCalendarMonth: val,
		});
	};

	getMoreDatesButton() {
		const {
			id,
			isCalendarOpen,
			onClose,
			onClickMoreDates,
			isComparisonTable,
			lang,
			comparisonTableProductInfo,
		} = this.props;
		return isComparisonTable ? (
			<MoreDatesBlock
				onClick={onClickMoreDates}
				className={'more-dates-block'}
			>
				<CalendarSvg className={'calendar-icon'} />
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
						setSingleCalendarMonth={this.setSingleCalendarMonth}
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

	getDatesToDisplay = ({ toStartDate }) => {
		// TODO: The naming conv is fucked up repair it
		// Our date list start with day which has first available inventory
		// Or with the date selected in booking
		const { isComparisonTable, pricing } = this.props;
		let startHorizontalListWithDate;
		if (toStartDate) {
			startHorizontalListWithDate = moment(toStartDate);
		} else {
			const { sortedInventoryDates, inventoryMap } = pricing;
			const firstAvailDate = sortedInventoryDates.find(date =>
				Object.values(inventoryMap?.[date]).find(
					inv => inv?.availability !== 'CLOSED',
				),
			);
			// If no date available, let firstAvail Date be today.
			startHorizontalListWithDate = firstAvailDate
				? moment(firstAvailDate)
				: moment();
		}
		const datesToDisplay = [];
		[
			...Array(
				isComparisonTable
					? SHOW_MAX_DATES_COMPARISION_TABLE
					: SHOW_MAX_DATES,
			),
		].forEach((_, i) => {
			const key = startHorizontalListWithDate
				.clone()
				.add(i, 'days')
				.format('YYYY-MM-DD');
			datesToDisplay.push(key);
		});

		// TODO: In these SHOW_MAX_DATES, if more than 4 unavailable, we fuck order and show first seven available.
		return datesToDisplay;
	};

	/* Show more dates button if any available date not in list*/
	shouldShowMoreDatesButton = () => {
		const { sortedInventoryDates, inventoryMap } = this.props.pricing;
		if (!this.datesToDisplay || !inventoryMap) {
			return false;
		}
		const availableDatesInDisplay = this.datesToDisplay.filter(
			date => !!inventoryMap?.[date],
		);
		return availableDatesInDisplay.length < sortedInventoryDates.length;
	};

	computeIsDateSoldOutMap() {
		const {
			pricing: { inventoryMap },
		} = this.props;
		return Object.keys(inventoryMap).map(date => [
			date,
			!Object.values(inventoryMap?.[date]).some(
				inv => inv?.availability !== 'CLOSED',
			),
		]);
	}

	computeToStartDateFromSelectedDate(selectedDate) {
		// If no selected, return nothing.
		if (!selectedDate) {
			return null;
		}
		// Else first date within selected date - 2 days is the start date.
		const {
			pricing: { sortedInventoryDates },
		} = this.props;
		const toStartDate = moment(selectedDate).subtract(2, 'days');
		if (toStartDate.isAfter(moment(sortedInventoryDates[0]))) {
			return HorizontalDateList.getDateStrFromMomentDate(toStartDate);
		}
		return sortedInventoryDates[0];
	}

	sendAnalyticsEvent = () => {
		const {
			id,
			pricing: { inventoryStructure },
		} = this.props;
		const isMultiTour = !isSingleTourProduct(inventoryStructure);
		// Analytics Desktop Events # Calendar Viewed
		trackEvent({
			eventName: 'Calendar Viewed',
			'Tour Group ID': id,
			'Calendar Type': 'popup',
			'Flow Type': isMultiTour
				? TOUR_FLOW_TYPE.MULTI_TOUR_FLOW
				: TOUR_FLOW_TYPE.SINGLE_TOUR_FLOW,
		});
	};

	render() {
		const { pricing, isComparisonTable } = this.props;
		if (!pricing) return <span>No pricing</span>;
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
					this.dateScroll = node;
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

const mapStateToProps = (state, ownProps) => ({
	id: ownProps.id,
	pricing: getPricing(state, ownProps.id),
	citiesMap: getCitiesMap(state),
	selectedDate: ownProps.isComparisonTable
		? null
		: getBooking(state, ownProps.id)?.selectedDate,
});

const mapDispatchToProps = dispatch => ({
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
