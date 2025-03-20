import { Component } from 'react';
import { connect } from 'react-redux';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import TextBlock from '@headout/aer/src/atoms/TextBlock';
import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import withCookies from 'HOC/withCookies';

import Calendar from 'Containers/common/calendar';

import Conditional from 'Components/common/conditional';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import TourDateButton from 'Components/common/tourDateButton';

import { CalendarIconSvg } from 'Assets/svg/mobile/bookingPage';

import { trackDateSelected } from 'Utils/analytics';
import {
	isComboVariant,
	validateTourDateSelection,
} from 'Utils/bookingFlowUtils';
import {
	getPricesToDisplay,
	getPriceTagFromCalendarInv,
} from 'Utils/calendarUtils';
import {
	getPriceFormatWithTrimRule,
	getPricingTrimRule,
} from 'Utils/currencyUtils';
import { computeDaysTillExperience } from 'Utils/dateUtils';
import dayjs from 'Utils/dayjsUtil';
import { readTourDateSelection } from 'Utils/localStorageUtils';
import PlatformUtils from 'Utils/platformUtils';
import {
	getCalendarInventories,
	getCitiesMap,
	getCurrenciesMap,
	getCurrentCityCode,
	getPricing,
	getSelectedTourDate,
	getSelectedVariantId,
} from 'Utils/stateUtils';

import { setTourDate } from 'Actions/booking';

import { ANALYTICS_FLOW_TYPE, CALENDAR_CONSTS } from 'Constants/constants';
import type { ICurrency } from 'Constants/currency';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const MoreDatesButtonWrapper = styled.div`
	display: flex;
	flex-direction: column;
	justify-content: center;
	text-align: center;
	align-items: center;
	width: 6rem;
	padding: 0.625rem 0.625rem 0.75rem;
	margin-top: 0.75rem;
	border: 1px solid ${colors.WHITE};
	background-color: ${props =>
		(props as any).isSelected ? colors.PURPS_LEVEL[10] : colors.WHITE};
	cursor: pointer;
	border-radius: 8px;
	position: relative;
	pointer-events: ${props =>
		(props as any).isCalendarOpen ? 'none' : 'auto'};

	.more-dates-button {
		display: flex;
		flex-direction: column;
		justify-content: center;
		text-align: center;
		align-items: center;

		.more-dates-button-text {
			margin-top: 0.3125rem;
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM_HEAVY)};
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

	@media (hover: hover) {
		&:hover {
			border: 1px solid ${colors.GREY['9F']};
			background-color: ${colors.GREY_DS.G8};
		}
	}

	svg {
		height: 1.25rem;
		width: 1.25rem;

		path {
			stroke: ${colors.GREY['44']};
		}
	}

	@media (min-width: 1024px) and (max-width: 1200px) {
		svg {
			height: 1.5625rem;
			width: 1.5625rem;
		}
	}

	@media (max-width: 768px) {
		margin-right: 0;
		right: 0;
		z-index: 1;
		width: 3.5rem;
		height: 4.375rem;

		.more-dates-button::after {
			content: '';
			display: block;
			height: 100%;
			background: white;
			width: 0.625rem;
			position: absolute;
			right: -0.6875rem;
		}

		.more-dates-button {
			.more-dates-button-text {
				margin-top: 0.25rem;

				span {
					${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL_HEAVY)};
				}
			}
		}
	}
`;

const TourDateListWrapper = styled.div`
	position: relative;
	width: 100%;

	.date-list-container {
		padding: 0;
		display: grid;
		grid-auto-flow: column;
		grid-column-gap: 0.25rem;
		grid-auto-columns: max-content;
	}

	.calendar-main-wrapper {
		right: 3.75rem;
	}

	@media (max-width: 768px) {
		.date-list-container {
			grid-column-gap: 0;
			justify-content: space-between;
			overflow-x: hidden;
		}

		.calendar-main-wrapper {
			right: 0;
		}
	}
`;

const { HORIZONTAL_DATE_LIST } = CALENDAR_CONSTS;
const { SHOW_MAX_DATES_DESKTOP, SHOW_MAX_DATES_MWEB } = HORIZONTAL_DATE_LIST;

type HorizontalTourDateListProps = {
	id: string;
	tourId: string;
	pricing: any;
	inventoryData: any;
	selectedTourDate?: string;
	changeTourDate: (...args: any[]) => any;
	onClickMoreDates?: (...args: any[]) => any;
	onClose?: (...args: any[]) => any;
	isCalendarOpen?: boolean;
	cookies: any;
	tourIndex: number;
	scrollToSelectionBlock?: () => void;
	currenciesMap: ICurrency[];
	selectedVariantId: string;
	showOriginalPriceAsPrimary?: boolean;
};

class HorizontalTourDateList extends Component<HorizontalTourDateListProps> {
	static getDateStrFromMomentDate(date: any) {
		return date.format('YYYY-MM-DD');
	}

	static shouldShowMonth(prevDate: any, currDate: any) {
		if (!PlatformUtils.isDesktop()) return false;
		if (!prevDate) return true; // First element always show month
		if (dayjs(prevDate).month() !== dayjs(currDate).month()) return true; // Month changed, assuming sorted.
		return false;
	}

	constructor(props: HorizontalTourDateListProps) {
		super(props);
		const {
			selectedTourDate,
			inventoryData,
			id,
			tourId,
			tourIndex,
			pricing,
			selectedVariantId,
		} = this.props;
		(this as any).SHOW_MAX_DATES = PlatformUtils.isDesktop()
			? SHOW_MAX_DATES_DESKTOP
			: SHOW_MAX_DATES_MWEB;
		const toStartDate =
			this.computeToStartDateFromselectedTourDate(selectedTourDate);
		// Calculate dates that actually should be displayed in horizontal date list
		(this as any).datesToDisplay = this.getDatesToDisplay({ toStartDate });

		// Compute is each date sold out or not to avoid computation
		(this as any).isDateSoldOutMap = this.computeIsDateSoldOutMap();
		// Auto Select First date if available, but only if no date selected
		const { inventoryMap } = inventoryData;
		const cachedDate = isComboVariant(pricing, selectedVariantId)
			? null
			: validateTourDateSelection(
					inventoryData,
					readTourDateSelection(id, tourId),
			  );
		const firstDateToDisplay =
			cachedDate || (this as any).datesToDisplay?.[0];
		// Hack for opening calendar on Desktop for specific TGIDs
		if (
			inventoryMap?.[firstDateToDisplay] &&
			!selectedTourDate &&
			this.shouldTriggerDefaultDateSelect(tourIndex)
		) {
			this.onDateBlockClick(firstDateToDisplay, true, false);
		}
	}
	state = {
		trimRule: null,
	};

	componentDidMount() {
		const {
			selectedTourDate,
			inventoryData,
			id,
			tourId,
			tourIndex,
			currenciesMap,
			pricing,
			selectedVariantId,
		} = this.props;
		const toStartDate = this.computeToStartDateFromselectedTourDate(
			this.props.selectedTourDate,
		);

		// Calculate dates that actually should be displayed in horizontal date list
		(this as any).datesToDisplay = this.getDatesToDisplay({ toStartDate });
		const pricesToDisplay = getPricesToDisplay(
			inventoryData,
			(this as any).datesToDisplay,
			currenciesMap,
		);
		this.setState({ trimRule: getPricingTrimRule(pricesToDisplay) });

		// Compute is each date sold out or not to avoid computation
		(this as any).isDateSoldOutMap = this.computeIsDateSoldOutMap();
		// Auto Select First date if available, but only if no date selected
		const { inventoryMap } = inventoryData;
		const cachedDate = isComboVariant(pricing, selectedVariantId)
			? null
			: validateTourDateSelection(
					inventoryData,
					readTourDateSelection(id, tourId),
			  );
		const firstDateToDisplay =
			cachedDate || (this as any).datesToDisplay?.[0];
		// Hack for opening calendar on Desktop for specific TGIDs
		if (
			inventoryMap?.[firstDateToDisplay] &&
			!selectedTourDate &&
			this.shouldTriggerDefaultDateSelect(tourIndex)
		) {
			this.onDateBlockClick(firstDateToDisplay, true, false);
		}
	}

	UNSAFE_componentWillUpdate(nextProps: any) {
		// If the user changed selected date via calendar, we will need to update horizontal list.
		// In the case, list should start with the date selected => date in booking store.
		const currselectedTourDate = nextProps.selectedTourDate;
		const scrollOverflowContainer = (this as any).dateScroll.parentElement;
		if (
			currselectedTourDate &&
			(this as any).datesToDisplay &&
			!(this as any).datesToDisplay.find(
				(date: any) => date === currselectedTourDate,
			)
		) {
			const toStartDate = this.computeToStartDateFromselectedTourDate(
				nextProps.selectedTourDate,
			);
			(this as any).datesToDisplay = this.getDatesToDisplay({
				toStartDate,
			});
			scrollOverflowContainer.scrollLeft = 0;
		} else if (!nextProps.isCalendarOpen && this.props.isCalendarOpen) {
			const datesToDisplay = (this as any).datesToDisplay;
			const index = datesToDisplay.indexOf(currselectedTourDate);
			const width = scrollOverflowContainer.scrollWidth;
			scrollOverflowContainer.scrollLeft =
				((index - 1.5) / (datesToDisplay.length + 1)) * width; // To align it to center
		}
	}

	shouldTriggerDefaultDateSelect = (tourIndex: number) =>
		PlatformUtils.isDesktop() ? tourIndex === 0 : tourIndex === 1;

	trackDateSelected = ({ date, tourId, id }: any) => {
		// @ts-expect-error TS(2339): Property 'currentCityCode' does not exist on type ... Remove this comment to see the full error message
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

	onDateBlockClick = (date: any, defaultSelection: any, changeQuery: any) => {
		const {
			id,
			pricing,
			changeTourDate,
			tourId,
			inventoryData,
			selectedVariantId,
		} = this.props;
		const { inventoryMap } = inventoryData;
		const { tourIds } = pricing;
		if (inventoryMap?.[date]) {
			this.props.scrollToSelectionBlock?.();
			if (changeQuery) this.trackDateSelected({ id, date, tourId });
			const skipDateStorage = isComboVariant(pricing, selectedVariantId);
			changeTourDate(
				{
					id,
					date,
					tourId,
					tourIds,
					defaultSelection,
					skipDateStorage,
					changeQuery: true,
				},
				changeQuery,
			);
		}
	};

	getDateBlocks = () => {
		const {
			selectedTourDate,
			inventoryData,
			currenciesMap,
			showOriginalPriceAsPrimary,
		} = this.props;
		// @ts-expect-error TS(7034): Variable 'dateBlocks' implicitly has type 'any[]' ... Remove this comment to see the full error message
		const dateBlocks = [];
		const datesToDisplay = (this as any).datesToDisplay;

		const { inventoryMap: minInventoryMap, currency } = inventoryData;
		datesToDisplay.forEach((dateStr: any, i: any) => {
			const invList = minInventoryMap?.[dateStr];
			const priceTag = getPriceTagFromCalendarInv(invList, currency);
			let priceAsString = 'NA';
			if (priceTag && this.state.trimRule != null) {
				const { price, originalPrice, currency } = priceTag;
				const currencyObj = currenciesMap[currency];
				priceAsString = getPriceFormatWithTrimRule(
					showOriginalPriceAsPrimary ? originalPrice : price,
					currencyObj,
					this.state.trimRule,
				);
			}
			const showMonth = HorizontalTourDateList.shouldShowMonth(
				datesToDisplay[i - 1],
				datesToDisplay[i],
			);
			const isSoldOut = invList
				? (this as any).isDateSoldOutMap?.[dateStr]
				: false;
			dateBlocks.push(
				<TourDateButton
					id={dateStr}
					key={dateStr}
					date={dayjs(dateStr)}
					isAvailable={Boolean(invList)}
					isSoldOut={isSoldOut}
					// @ts-expect-error TS(2322): Type '{ id: any; key: any; date: Dayjs; isAvailabl... Remove this comment to see the full error message
					showMonth={showMonth}
					onClick={date => {
						this.onDateBlockClick(date, false, true);
					}}
					isHighlighted={selectedTourDate === dateStr}
					price={priceAsString}
				/>,
			);
		});
		// @ts-expect-error TS(7005): Variable 'dateBlocks' implicitly has an 'any[]' ty... Remove this comment to see the full error message
		return dateBlocks;
	};

	getMoreDatesButton = () => {
		const { onClickMoreDates, isCalendarOpen } = this.props;
		return (
			<MoreDatesButtonWrapper
				onClick={onClickMoreDates}
				// @ts-expect-error TS(2769): No overload matches this call.
				isCalendarOpen={isCalendarOpen}
			>
				<div className='more-dates-button' data-qa-marker='more-dates'>
					<CalendarIconSvg />
					<p className='more-dates-button-text'>
						<LSpan>{strings.HORIZONTAL_DATE_LIST.MORE_DATES}</LSpan>
					</p>
				</div>
			</MoreDatesButtonWrapper>
		);
	};

	getDatesToDisplay = ({ toStartDate }: any) => {
		let startHorizontalListWithDate;
		if (toStartDate) {
			startHorizontalListWithDate = dayjs(toStartDate);
		} else {
			const {
				inventoryData: { sortedInventoryDates },
			} = this.props;
			const firstAvailDate = sortedInventoryDates[0];
			// If no date available, let firstAvail Date be today.
			startHorizontalListWithDate = firstAvailDate
				? dayjs(firstAvailDate)
				: dayjs();
		}
		// @ts-expect-error TS(7034): Variable 'datesToDisplay' implicitly has type 'any... Remove this comment to see the full error message
		const datesToDisplay = [];
		[...Array((this as any).SHOW_MAX_DATES)].forEach((_, i) => {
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
		const {
			inventoryData: { sortedInventoryDates, inventoryMap },
		} = this.props;
		if (!(this as any).datesToDisplay || !inventoryMap) {
			return false;
		}
		const availableDatesInDisplay = (this as any).datesToDisplay.filter(
			(date: any) => !!inventoryMap?.[date],
		);
		return availableDatesInDisplay.length < sortedInventoryDates?.length;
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

	computeToStartDateFromselectedTourDate(selectedTourDate: any) {
		// If no selected, return nothing.
		if (!selectedTourDate) {
			return null;
		}
		// Else first date within selected date - 2 days is the start date.
		const {
			inventoryData: { sortedInventoryDates },
		} = this.props;
		const toStartDate = dayjs(selectedTourDate).subtract(2, 'days');
		if (toStartDate.isAfter(dayjs(sortedInventoryDates?.[0]))) {
			return HorizontalTourDateList.getDateStrFromMomentDate(toStartDate);
		}
		return sortedInventoryDates?.[0];
	}

	onTourDateChange = (
		arg1: {
			id?: string;
			date?: string;
			tourId?: string;
			defaultSelection?: boolean;
		},
		arg2: boolean,
	) => {
		this.props.scrollToSelectionBlock?.();
		this.props.changeTourDate(arg1, arg2);
	};

	render() {
		const {
			id,
			isCalendarOpen,
			onClose,
			tourId,
			selectedTourDate,
			inventoryData,
			currenciesMap,
			showOriginalPriceAsPrimary,
		} = this.props;
		if (!inventoryData) return null;
		const currencyObj = currenciesMap[inventoryData.currency];
		const isDesktop = PlatformUtils.isDesktop();
		return (
			<TourDateListWrapper
				ref={node => {
					(this as any).dateScroll = node;
				}}
			>
				<div className='date-list-container'>
					{this.getDateBlocks()}
					{this.shouldShowMoreDatesButton()
						? this.getMoreDatesButton()
						: null}
				</div>
				<Conditional if={isDesktop}>
					<TextBlock
						className='block'
						style={{ marginTop: '0.5rem' }}
						typeSetLabel={TYPE_LABELS.UI_LABEL_SMALL}
					>
						{strings.formatString(
							strings.HORIZONTAL_DATE_LIST.FOOTNOTE,
							`${currencyObj?.code || ''} (${
								currencyObj?.localSymbol || ''
							})`,
						)}
					</TextBlock>
				</Conditional>
				<Conditional if={isCalendarOpen}>
					<Calendar
						id={id}
						onClose={onClose}
						trackDateSelected={this.trackDateSelected}
						tourId={tourId}
						changeTourDate={this.onTourDateChange}
						selectedTourDate={selectedTourDate}
						showOriginalPriceAsPrimary={showOriginalPriceAsPrimary}
					/>
				</Conditional>
			</TourDateListWrapper>
		);
	}
}

const mapStateToProps = (state: any, ownProps: any) => ({
	id: ownProps.id,
	pricing: getPricing(state, ownProps.id),
	inventoryData: getCalendarInventories(state, ownProps.id, ownProps.tourId),
	currenciesMap: getCurrenciesMap(state),
	citiesMap: getCitiesMap(state),
	currentCityCode: getCurrentCityCode(state),
	selectedTourDate: getSelectedTourDate(state, ownProps.id, ownProps.tourId),
	selectedVariantId: getSelectedVariantId(state, ownProps.id),
});

const mapDispatchToProps = {
	changeTourDate: setTourDate,
};

const TourDateList = withCookies(
	connect(mapStateToProps, mapDispatchToProps)(HorizontalTourDateList),
);

export default TourDateList;
