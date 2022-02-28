import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import styled from 'styled-components';
import moment from 'moment';
import withCookies from 'HOC/withCookies';
import PlatformUtils from 'Utils/platformUtils';
import {
	getCitiesMap,
	getCurrentCityCode,
	getPricing,
	getSelectedTourDate,
} from 'Utils/stateUtils';
import { setTourDate } from 'Actions/booking';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import { strings } from 'Constants/strings';
import Conditional from 'Components/common/conditional';
import { CalendarIconSvg } from 'Assets/svg/mobile/bookingPage';
import TourDateButton from 'Components/common/tourDateButton';
import colors from 'Static/typography/colors';
import Calendar from 'Components/common/calendar';
import { validateTourDateSelection } from 'Utils/bookingFlowUtils';
import { trackDateSelected } from 'Utils/analytics';
import { getFontDetailsByLabel } from '@headout/aer';
import TYPE_LABELS from 'Static/typography/labels';
import { formatPrice } from 'Utils/gen';
import {
	getListingPriceFromPriceProfile,
	getPriceTag,
} from 'Utils/pricingUtils';
import { ANALYTICS_FLOW_TYPE, CALENDAR_CONSTS } from 'Constants/constants';
import { computeDaysTillExperience } from 'Utils/dateUtils';
import { readTourDateSelection } from 'Utils/localStorageUtils';

const MoreDatesButtonWrapper = styled.div`
	display: flex;
	flex-direction: column;
	justify-content: center;
	text-align: center;
	align-items: center;
	width: 9.6rem;
	padding: 1rem 1rem 1.2rem;
	margin-top: 1.2rem;
	border: 1px solid ${colors.WHITE};
	background-color: ${props =>
		props.isSelected ? colors.PURPS_LEVEL_10 : colors.WHITE};
	cursor: pointer;
	border-radius: 8px;
	position: relative;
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
		border: 1px solid ${colors.GREY['9F']};
	}

	svg {
		height: 2rem;
		width: 2rem;

		path {
			stroke: ${colors.GREY['44']};
		}
	}

	@media (min-width: 1024px) and (max-width: 1200px) {
		svg {
			height: 2.5rem;
			width: 2.5rem;
		}
	}

	@media (max-width: 768px) {
		margin-right: 0;
		right: 0;
		z-index: 1;
		width: 5.6rem;
		height: 7rem;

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
					${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL_HEAVY)};
				}
			}
		}
	}
`;

const TourDateListWrapper = styled.div`
	position: relative;

	.date-list-container {
		padding: 0;
		display: grid;
		grid-auto-flow: column;
		grid-column-gap: 0.4rem;
		grid-auto-columns: max-content;
	}

	.calendar-main-wrapper {
		right: 6rem;
	}

	@media (max-width: 768px) {
		.date-list-container {
			grid-column-gap: 0;
		}

		.calendar-main-wrapper {
			right: 0;
		}
	}
`;

const { HORIZONTAL_DATE_LIST } = CALENDAR_CONSTS;
const { SHOW_MAX_DATES_DESKTOP, SHOW_MAX_DATES_MWEB } = HORIZONTAL_DATE_LIST;

class HorizontalTourDateList extends React.Component {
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
		id: PropTypes.string.isRequired,
		tourId: PropTypes.string.isRequired,
		pricing: PropTypes.object.isRequired,
		selectedTourDate: PropTypes.string,
		changeTourDate: PropTypes.func.isRequired,
		onClickMoreDates: PropTypes.func,
		onClose: PropTypes.func,
		isCalendarOpen: PropTypes.bool,
		cookies: PropTypes.object.isRequired,
	};

	constructor(props) {
		super(props);
		const { id, selectedTourDate, pricing, tourId } = this.props;
		this.SHOW_MAX_DATES = PlatformUtils.isDesktop()
			? SHOW_MAX_DATES_DESKTOP
			: SHOW_MAX_DATES_MWEB;
		const toStartDate = this.computeToStartDateFromselectedTourDate(
			selectedTourDate,
		);
		// Calculate dates that actually should be displayed in horizontal date list
		this.datesToDisplay = this.getDatesToDisplay({ toStartDate });

		// Compute is each date sold out or not to avoid computation
		this.isDateSoldOutMap = this.computeIsDateSoldOutMap();
		// Auto Select First date if available, but only if no date selected
		const { inventoryMapByTourDate } = pricing;
		const cachedDate = validateTourDateSelection(
			pricing,
			readTourDateSelection(id, tourId),
			tourId,
		);
		const firstDateToDisplay = cachedDate || this.datesToDisplay?.[0];
		// Hack for opening calendar on Desktop for specific TGIDs
		if (
			inventoryMapByTourDate?.[tourId]?.[firstDateToDisplay] &&
			!selectedTourDate
		) {
			this.onDateBlockClick(firstDateToDisplay, true, false);
		}
	}

	componentDidMount() {
		const { id, selectedTourDate, pricing, tourId } = this.props;
		const toStartDate = this.computeToStartDateFromselectedTourDate(
			this.props.selectedTourDate,
		);

		// Calculate dates that actually should be displayed in horizontal date list
		this.datesToDisplay = this.getDatesToDisplay({ toStartDate });

		// Compute is each date sold out or not to avoid computation
		this.isDateSoldOutMap = this.computeIsDateSoldOutMap();
		// Auto Select First date if available, but only if no date selected
		const { inventoryMapByTourDate } = pricing;
		const cachedDate = validateTourDateSelection(
			pricing,
			readTourDateSelection(id, tourId),
			tourId,
		);
		const firstDateToDisplay = cachedDate || this.datesToDisplay?.[0];
		// Hack for opening calendar on Desktop for specific TGIDs
		if (
			inventoryMapByTourDate?.[tourId]?.[firstDateToDisplay] &&
			!selectedTourDate
		) {
			this.onDateBlockClick(firstDateToDisplay, true, false);
		}
	}

	componentWillUpdate(nextProps) {
		// If the user changed selected date via calendar, we will need to update horizontal list.
		// In the case, list should start with the date selected => date in booking store.
		const currselectedTourDate = nextProps.selectedTourDate;
		const scrollOverflowContainer = this.dateScroll.parentElement;
		if (
			currselectedTourDate &&
			this.datesToDisplay &&
			!this.datesToDisplay.find(date => date === currselectedTourDate)
		) {
			const toStartDate = this.computeToStartDateFromselectedTourDate(
				nextProps.selectedTourDate,
			);
			this.datesToDisplay = this.getDatesToDisplay({ toStartDate });
			scrollOverflowContainer.scrollLeft = 0;
		} else if (!nextProps.isCalendarOpen && this.props.isCalendarOpen) {
			const datesToDisplay = this.datesToDisplay;
			const index = datesToDisplay.indexOf(currselectedTourDate);
			const width = scrollOverflowContainer.scrollWidth;
			scrollOverflowContainer.scrollLeft =
				((index - 1.5) / (datesToDisplay.length + 1)) * width; // To align it to center
		}
	}

	trackDateSelected = ({ date, tourId, id }) => {
		const { pricing, currentCityCode, citiesMap } = this.props;
		const timeZone = citiesMap?.[currentCityCode]?.timeZone;
		const { tourIds } = pricing;

		trackDateSelected({
			tgid: id,
			date,
			tourId,
			pricing,
			flowType: ANALYTICS_FLOW_TYPE.COMBO,
			tourIds,
			leadingDays: computeDaysTillExperience(date, timeZone),
		});
	};

	onDateBlockClick = (date, defaultSelection, changeQuery) => {
		const { id, pricing, changeTourDate, tourId } = this.props;
		const { inventoryMapByTourDate, tourIds } = pricing;
		if (inventoryMapByTourDate?.[tourId]?.[date]) {
			if (changeQuery) this.trackDateSelected({ id, date, tourId });
			changeTourDate(
				{ id, date, tourId, tourIds, defaultSelection },
				changeQuery,
			);
		}
	};

	getDateBlocks = () => {
		const { selectedTourDate, pricing, tourId } = this.props;
		const dateBlocks = [];
		const datesToDisplay = this.datesToDisplay;
		const priceOf = inventory => {
			const finalPriceProfile = inventory?.finalPriceProfile;
			if (!finalPriceProfile) return Number.MAX_SAFE_INTEGER;

			return getListingPriceFromPriceProfile(finalPriceProfile);
		};

		const { inventoryMapByTourDate, priceProfileMap, currency } = pricing;
		let minInventoryMap = {};
		Object.keys(inventoryMapByTourDate?.[tourId]).forEach(dateKey => {
			minInventoryMap = {
				...minInventoryMap,
				[dateKey]: inventoryMapByTourDate?.[tourId]?.[dateKey].reduce(
					(current, prev) => {
						return priceOf(current) < priceOf(prev)
							? current
							: prev;
					},
					{},
				),
			};
		});
		datesToDisplay.forEach((dateStr, i) => {
			const invList = inventoryMapByTourDate?.[tourId]?.[dateStr];
			const priceTag = getPriceTag(
				minInventoryMap?.[dateStr],
				priceProfileMap,
				currency,
			);
			let priceAsString = 'NA';
			if (priceTag) {
				const { price, currency } = priceTag;
				priceAsString = formatPrice(price, currency, true);
			}

			const showMonth = HorizontalTourDateList.shouldShowMonth(
				datesToDisplay[i - 1],
				datesToDisplay[i],
			);
			const isSoldOut = invList
				? this.isDateSoldOutMap?.[dateStr]
				: false;
			dateBlocks.push(
				<TourDateButton
					id={dateStr}
					key={dateStr}
					date={moment(dateStr)}
					isAvailable={Boolean(invList)}
					isSoldOut={isSoldOut}
					showMonth={showMonth}
					onClick={date => {
						this.onDateBlockClick(date, false, true);
					}}
					isHighlighted={selectedTourDate === dateStr}
					price={priceAsString}
				/>,
			);
		});
		return dateBlocks;
	};

	getMoreDatesButton = () => {
		const { onClickMoreDates, isCalendarOpen } = this.props;
		return (
			<MoreDatesButtonWrapper
				onClick={onClickMoreDates}
				isCalendarOpen={isCalendarOpen}
			>
				<div className='more-dates-button'>
					<CalendarIconSvg />
					<p className='more-dates-button-text'>
						<LSpan>{strings.HORIZONTAL_DATE_LIST.MORE_DATES}</LSpan>
					</p>
				</div>
			</MoreDatesButtonWrapper>
		);
	};

	getDatesToDisplay = ({ toStartDate }) => {
		let startHorizontalListWithDate;
		if (toStartDate) {
			startHorizontalListWithDate = moment(toStartDate);
		} else {
			const {
				pricing: { sortedInventoryDatesByTour, inventoryMapByTourDate },
				tourId,
			} = this.props;
			const firstAvailDate = sortedInventoryDatesByTour?.[tourId]?.find(
				date =>
					inventoryMapByTourDate?.[tourId]?.[date]?.find(
						inv => inv?.availability !== 'CLOSED',
					) !== 'undefined',
			);
			// If no date available, let firstAvail Date be today.
			startHorizontalListWithDate = firstAvailDate
				? moment(firstAvailDate)
				: moment();
		}
		const datesToDisplay = [];
		[...Array(this.SHOW_MAX_DATES)].forEach((_, i) => {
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
		const {
			pricing: { sortedInventoryDatesByTour, inventoryMapByTourDate },
			tourId,
		} = this.props;
		if (!this.datesToDisplay || !inventoryMapByTourDate?.[tourId]) {
			return false;
		}
		const availableDatesInDisplay = this.datesToDisplay.filter(
			date => !!inventoryMapByTourDate?.[tourId]?.[date],
		);
		return (
			availableDatesInDisplay.length <
			sortedInventoryDatesByTour?.[tourId]?.length
		);
	};

	computeIsDateSoldOutMap() {
		const {
			pricing: { inventoryMapByTourDate },
			tourId,
		} = this.props;
		return Object.keys(inventoryMapByTourDate?.[tourId]).map(date => [
			date,
			!inventoryMapByTourDate?.[tourId]?.[date].some(
				inv => inv?.availability !== 'CLOSED',
			),
		]);
	}

	computeToStartDateFromselectedTourDate(selectedTourDate) {
		// If no selected, return nothing.
		if (!selectedTourDate) {
			return null;
		}
		// Else first date within selected date - 2 days is the start date.
		const {
			pricing: { sortedInventoryDatesByTour },
			tourId,
		} = this.props;
		const toStartDate = moment(selectedTourDate).subtract(2, 'days');
		if (
			toStartDate.isAfter(
				moment(sortedInventoryDatesByTour?.[tourId]?.[0]),
			)
		) {
			return HorizontalTourDateList.getDateStrFromMomentDate(toStartDate);
		}
		return sortedInventoryDatesByTour?.[tourId]?.[0];
	}

	render() {
		const { pricing } = this.props;
		const {
			id,
			isCalendarOpen,
			onClose,
			changeTourDate,
			tourId,
			selectedTourDate,
		} = this.props;
		if (!pricing) return null;
		return (
			<TourDateListWrapper
				ref={node => {
					this.dateScroll = node;
				}}
			>
				<div className='date-list-container'>
					{this.getDateBlocks()}
					{this.shouldShowMoreDatesButton()
						? this.getMoreDatesButton()
						: null}
				</div>
				<Conditional if={isCalendarOpen}>
					<Calendar
						id={id}
						onClose={onClose}
						trackDateSelected={this.trackDateSelected}
						tourId={tourId}
						changeTourDate={changeTourDate}
						selectedTourDate={selectedTourDate}
					/>
				</Conditional>
			</TourDateListWrapper>
		);
	}
}

const mapStateToProps = (state, ownProps) => ({
	id: ownProps.id,
	pricing: getPricing(state, ownProps.id),
	citiesMap: getCitiesMap(state),
	currentCityCode: getCurrentCityCode(state),
	selectedTourDate: getSelectedTourDate(state, ownProps.id, ownProps.tourId),
});

const mapDispatchToProps = {
	changeTourDate: setTourDate,
};

const TourDateList = withCookies(
	connect(mapStateToProps, mapDispatchToProps)(HorizontalTourDateList),
);

export default TourDateList;
