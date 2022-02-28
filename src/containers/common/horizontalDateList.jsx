/* Node Dependencies */
import React from 'react';
import Router from 'next/router';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import styled from 'styled-components';
import moment from 'moment';
import withCookies from 'HOC/withCookies';
import { getFontDetailsByLabel } from '@headout/aer';

/* Components/Containers */
import LSpan from 'Components/common/localizedTags/localizedSpan';
import Calendar from 'Components/common/calendar';
import TourDateButton from 'Components/common/tourDateButton';
import Conditional from 'Components/common/conditional';

/* Utilities */
import PlatformUtils from 'Utils/platformUtils';
import {
	getAnalyticsFlowType,
	getBookingFlowRoute,
	getBookingFlowUrl,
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
import { flatten, formatPrice, toFixedWithPrecision } from 'Utils/gen';
import { computeDaysTillExperience } from 'Utils/dateUtils';
import { readDateSelection } from 'Utils/localStorageUtils';

/* Actions */
import {
	setBookingDate,
	setBookingTourId,
	setBookingVariantId,
} from 'Actions/booking';

/* Constants */
import { strings } from 'Constants/strings';
import {
	BOOKING_FLOW_STAGE,
	CALENDAR_CONSTS,
	TOUR_FLOW_TYPE,
} from 'Constants/constants';

/* Assets */
import { CalendarIconSvg } from 'Assets/svg/mobile/bookingPage';

/* Typography */
import TYPE_LABELS from 'Static/typography/labels';
import colors from 'Static/typography/colors';

const MoreDatesButtonWrapper = styled.div`
	display: flex;
	flex-direction: column;
	justify-content: center;
	text-align: center;
	align-items: center;
	width: 7.8rem;
	padding: 1rem 1rem 1.2rem;
	border: 1px solid ${colors.WHITE};
	background-color: ${props =>
		props.isSelected ? colors.PURPS_LEVEL_10 : colors.WHITE};
	cursor: pointer;
	border-radius: 8px;
	position: relative;
	height: 100%;
	pointer-events: ${props => (props.isCalendarOpen ? 'none' : 'auto')};

	.more-dates-button {
		display: flex;
		flex-direction: column;
		justify-content: center;
		text-align: center;
		align-items: center;

		.more-dates-button-text {
			margin-top: 0.5rem;
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM_HEAVY)};
		}
	}

	.booking-calendar-container-dual-month {
		right: unset;

		&.comparison-table {
			top: 0;
			left: 0;
			right: 0;
			width: 100%;
			height: 100%;
			justify-content: flex-start;
		}
	}

	.more-dates-button-text {
		span {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM_HEAVY)};
			text-decoration: underline;
			width: min-content;
			display: inline-block;
		}
	}

	&:hover {
		border: 1px solid ${colors.GREY_DS.G4a};
		border-color: ${props =>
			props.isSelected ? colors.PURPS : colors.GREY_DS.G4a};
	}

	svg {
		height: 2rem;
		width: 2rem;

		path {
			stroke: ${colors.GREY['66']};
		}
	}

	@media (min-width: 1024px) and (max-width: 1200px) {
		svg {
			height: 2.5rem;
			width: 2.5rem;
		}
	}

	${({ isTourItemWhiteWashed }) =>
		isTourItemWhiteWashed &&
		`
		width: 5.6rem;
		height: 7.2rem;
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

	@media (max-width: 768px) {
		margin-right: 0;
		right: 0;
		z-index: 1;
		width: 5.6rem;
		height: 7.2rem;

		.more-dates-button::after {
			content: '';
			display: block;
			height: 100%;
			background: white;
			width: 1rem;
			position: absolute;
			right: -1.1rem;
		}

		.more-dates-button {
			.more-dates-button-text {
				margin-top: 0.4rem;

				span {
					color: ${colors.GREY_DS.G3};
					${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL_HEAVY)};
				}
			}
		}
	}
`;

const DateListWrapper = styled.div`
	position: relative;

	.date-list-container {
		padding: 0;
		display: grid;
		grid-auto-flow: column;
		align-items: end;
		grid-column-gap: ${({ isSeatMap }) => (isSeatMap ? 0 : '1.4rem')};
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

		.date-list-container {
			grid-column-gap: 0;
			padding: 0 2rem;
			-ms-overflow-style: none;
			scrollbar-width: none;
			-webkit-overflow-scrolling: touch;
			padding-bottom: 1.6rem;
			margin-bottom: -1.6rem;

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
	PRICE_ROUND_UP_THRESHOLD,
} = HORIZONTAL_DATE_LIST;
const SHOW_MAX_DATES_COMPARISION_TABLE = 4;

class HorizontalDateList extends React.PureComponent {
	static getDateStrFromMomentDate(date) {
		return date.format('YYYY-MM-DD');
	}

	static shouldShowMonth(prevDate, currDate) {
		if (!PlatformUtils.isDesktop()) return false;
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
		hidePrice: PropTypes.bool,
	};

	constructor(props) {
		super(props);
		const { id, selectedDate, pricing } = this.props;
		const toStartDate = this.getFirstDateToShow(selectedDate);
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
		this.SHOW_MAX_DATES = PlatformUtils.isDesktop()
			? SHOW_MAX_DATES_DESKTOP
			: SHOW_MAX_DATES_MWEB;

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
	};

	componentDidMount() {
		const { id, selectedDate, pricing } = this.props;
		const toStartDate = this.getFirstDateToShow(this.props.selectedDate);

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
			const toStartDate = this.getFirstDateToShow(nextProps.selectedDate);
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
		const {
			id,
			pricing,
			onDateChange,
			isComparisonTable,
			onTourChange,
			onVariantChange,
			isSeatMap,
			onSeatMapDateChange,
		} = this.props;
		const { inventoryMap, inventoryStructure } = pricing;
		const invList = inventoryMap?.[selectedDateKey];
		if (!invList) {
			return;
		}

		if (onSeatMapDateChange) {
			onSeatMapDateChange(selectedDateKey);
		} else {
			onDateChange({
				id,
				date: selectedDateKey,
				isComparisonTable,
				defaultSelection,
			});
		}

		// Clear Tour Selection on Date Change.
		if (!isSingleTourProduct(inventoryStructure) && !isSeatMap) {
			onTourChange({ id, defaultSelection: true });
			onVariantChange({ id, defaultSelection: true });
		}
	};

	sendComparisonTableDateSelectedEvent = dateStr => {
		const {
			id,
			citiesMap,
			comparisonTableProductInfo: { cityCode },
			pricing,
			booking,
		} = this.props;
		const { selectedTourId } = booking;
		const flowType = getAnalyticsFlowType(pricing);
		const timeZone = citiesMap?.[cityCode]?.timeZone;
		trackDateSelected({
			date: dateStr,
			leadingDays: computeDaysTillExperience(dateStr, timeZone),
			tgid: id,
			flowType,
			tourId: selectedTourId,
		});
	};

	goToBookingFlow = dateStr => {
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
			pricing,
			hidePrice,
			isTourItemWhiteWashed,
		} = this.props;
		const dateBlocks = [];
		const datesToDisplay = this.datesToDisplay;
		const { inventoryMap, priceProfileMap, currency } = pricing;
		const priceOf = inventory => {
			if (!inventory) return Number.MAX_SAFE_INTEGER;
			return getListingPriceFromPriceProfile(
				inventory?.finalPriceProfile,
			);
		};
		let minInventoryMap = {};
		Object.keys(inventoryMap).forEach(dateKey => {
			const flattenInventoryByDate = flatten(inventoryMap[dateKey]);
			minInventoryMap = {
				...minInventoryMap,
				[dateKey]: flattenInventoryByDate.reduce((current, prev) => {
					return priceOf(current) < priceOf(prev) ? current : prev;
				}, {}),
			};
		});

		datesToDisplay.forEach((dateStr, i) => {
			const invList = inventoryMap?.[dateStr];
			const showMonth = HorizontalDateList.shouldShowMonth(
				datesToDisplay[i - 1],
				datesToDisplay[i],
			);
			const isSoldOut = invList
				? this.isDateSoldOutMap?.[dateStr]
				: false;

			const minInventory = minInventoryMap?.[dateStr];
			const priceTag = getPriceTag(
				minInventory,
				priceProfileMap,
				currency,
			);
			let priceAsString = 'NA';
			if (priceTag) {
				const { price, currency: priceTagCurrency } = priceTag;
				priceAsString = formatPrice(price, priceTagCurrency, true);

				// Round up the price when length is more than 6
				if (priceAsString.length > PRICE_ROUND_UP_THRESHOLD) {
					priceAsString = formatPrice(
						toFixedWithPrecision(price, 0),
						priceTagCurrency,
						true,
					);
				}
			}
			dateBlocks.push(
				<TourDateButton
					id={dateStr}
					key={dateStr}
					showMonth={showMonth}
					date={moment(dateStr)}
					isAvailable={Boolean(invList)}
					isSoldOut={isSoldOut}
					onClick={() =>
						this.onDateBlockClick({ selectedDateKey: dateStr })
					}
					isHighlighted={selectedDate === dateStr}
					price={priceAsString}
					hidePrice={hidePrice}
					isWhiteWashed={isTourItemWhiteWashed}
				/>,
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
		const { onClickMoreDates, isTourItemWhiteWashed } = this.props;

		return (
			<MoreDatesButtonWrapper
				onClick={onClickMoreDates}
				isTourItemWhiteWashed={isTourItemWhiteWashed}
			>
				<div className='more-dates-button'>
					<CalendarIconSvg />
					<p className='more-dates-button-text'>
						<LSpan>{strings.HORIZONTAL_DATE_LIST.MORE_DATES}</LSpan>
					</p>
				</div>
			</MoreDatesButtonWrapper>
		);
	}

	getDatesToDisplay = ({ toStartDate }) => {
		const { isComparisonTable, pricing } = this.props;
		let firstDateInView;
		if (toStartDate) {
			firstDateInView = moment(toStartDate);
		} else {
			const { sortedInventoryDates, inventoryMap } = pricing;
			const firstAvailDate = sortedInventoryDates.find(date =>
				Object.values(inventoryMap?.[date]).find(
					inv => inv?.availability !== 'CLOSED',
				),
			);
			// If no date available, let firstAvail Date be today.
			firstDateInView = firstAvailDate
				? moment(firstAvailDate)
				: moment();
		}
		const datesToDisplay = [
			...Array(
				isComparisonTable
					? SHOW_MAX_DATES_COMPARISION_TABLE
					: this.SHOW_MAX_DATES,
			),
		].map((_, i) =>
			firstDateInView.clone().add(i, 'days').format('YYYY-MM-DD'),
		);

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

	getFirstDateToShow(selectedDate) {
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
		const {
			pricing,
			id,
			isCalendarOpen,
			onClose,
			hidePrice,
			isSeatMap,
		} = this.props;

		if (!pricing) return null;

		return (
			<DateListWrapper isSeatMap={isSeatMap}>
				<div
					ref={node => {
						this.dateScroll = node;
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
						excludedClassesForClosingCalendar={[
							'more-dates-button',
							'more-dates-button-wrapper',
							'more-dates-button-text',
						]}
						hidePrice={hidePrice}
						isSeatmap={isSeatMap}
					/>
				</Conditional>
			</DateListWrapper>
		);
	}
}

const mapStateToProps = (state, ownProps) => ({
	id: ownProps.id,
	pricing: getPricing(state, ownProps.id),
	citiesMap: getCitiesMap(state),
	selectedDate: getBooking(state, ownProps.id)?.selectedDate,
});

const mapDispatchToProps = {
	onDateChange: setBookingDate,
	onTourChange: setBookingTourId,
	onVariantChange: setBookingVariantId,
};

const DateList = connect(
	mapStateToProps,
	mapDispatchToProps,
)(HorizontalDateList);

export default withCookies(DateList);
