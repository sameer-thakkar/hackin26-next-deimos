import { Component, useMemo } from 'react';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';
import {
	getCitiesMap as getZCitiesMap,
	getCurrentCityCode as getZCurrentCityCode,
	getCurrentCityTimeZone as getZCurrentCityTimeZone,
} from 'Zustand/slices/cities/utils';
import type { TStoreState } from 'Zustand/type';
import { useZStore } from 'Zustand/ZustandProvider';

import TextBlock from '@headout/aer/src/atoms/TextBlock';
import { DateStrip } from '@headout/eevee';

import withCookies from 'HOC/withCookies';

import Calendar from 'Containers/common/calendar';

import Conditional from 'Components/common/conditional';

import { useAppDispatch } from 'Hooks/useAppDispatch';
import { useAppSelector } from 'Hooks/useAppSelector';
import { trackDateSelected } from 'Utils/analytics';
import {
	isComboVariant,
	validateTourDateSelection,
} from 'Utils/bookingFlowUtils';
import { getDatesToDisplay as getFormattedDatesForStrip } from 'Utils/bookingUtils';
import { getPricesToDisplay } from 'Utils/calendarUtils';
import { getPricingTrimRule } from 'Utils/currencyUtils';
import { computeDaysTillExperience } from 'Utils/dateUtils';
import dayjs from 'Utils/dayjsUtil';
import { readTourDateSelection } from 'Utils/localStorageUtils';
import PlatformUtils from 'Utils/platformUtils';
import {
	getCalendarInventories,
	getCurrenciesMap,
	getPricing,
	getSelectedTourDate,
	getSelectedVariantId,
} from 'Utils/stateUtils';
import type { TIntlAdapter } from 'I18n/types';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { setTourDate } from 'Actions/booking';

import { ANALYTICS_FLOW_TYPE, CALENDAR_CONSTS } from 'Constants/constants';
import type { ICurrency } from 'Constants/currency';

import TYPE_LABELS from 'Static/typography/labels';

const TourDateListWrapper = styled.div`
	position: relative;
	width: 100%;

	.date-list-container {
		padding: 0;
		display: grid;
		grid-auto-flow: column;
		grid-column-gap: 0.25rem;
		grid-auto-columns: max-content;
		justify-content: space-between;
	}

	.calendar-main-wrapper {
		right: 3.75rem;
	}

	@media (max-width: 768px) {
		.date-list-container {
			grid-column-gap: 0;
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
	currentCityTimeZone?: string;
	intl: TIntlAdapter;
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
		const { pricing, currentCityTimeZone } = this.props;
		const timeZone = currentCityTimeZone || 'UTC';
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
			onClickMoreDates,
			intl,
		} = this.props;

		const datesToDisplay = (this as any).datesToDisplay;

		const { inventoryMap } = inventoryData;
		let minInventoryMap = new Map(Object.entries(inventoryMap));

		const formattedDates = getFormattedDatesForStrip({
			dates: datesToDisplay,
			inventoryData,
			isDateSoldOutMap: (this as any).isDateSoldOutMap,
			minInventoryMap,
			currenciesMap,
			isPriceFetchInProgress: false,
			showOriginalPriceAsPrimary: showOriginalPriceAsPrimary,
			isCombo: true,
			medianPrice: Number.MIN_SAFE_INTEGER,
		});

		const shouldShowMoreDates = this.shouldShowMoreDatesButton();

		return (
			<DateStrip
				isMobile={!PlatformUtils.isDesktop()}
				dates={formattedDates}
				selectedDate={selectedTourDate}
				onDateSelect={date => {
					this.onDateBlockClick(date, false, true);
				}}
				className='date-list-container'
				{...(shouldShowMoreDates && onClickMoreDates
					? {
							shouldShowMoreDatesButton: true,
							onMoreDatesClick: onClickMoreDates,
							moreDatesLocalisedLabel: intl.formatMessage(
								'HORIZONTAL_DATE_LIST.MORE_DATES',
							),
					  }
					: { shouldShowMoreDatesButton: false })}
			/>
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
			intl,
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
				{this.getDateBlocks()}
				<Conditional if={isDesktop}>
					<TextBlock
						className='block'
						style={{ marginTop: '0.5rem' }}
						typeSetLabel={TYPE_LABELS.UI_LABEL_SMALL}
					>
						{intl.formatMessage(
							'HORIZONTAL_DATE_LIST.FOOTNOTE',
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
	currentCityTimeZone: getZCurrentCityTimeZone(ownProps?.zState),
	selectedTourDate: getSelectedTourDate(state, ownProps.id, ownProps.tourId),
	selectedVariantId: getSelectedVariantId(state, ownProps.id),
});

const mapDispatchToProps = {
	changeTourDate: setTourDate,
};

const HorizontalTourDateListWithIntl = (
	props: Omit<HorizontalTourDateListProps, 'intl'>,
) => {
	const intl = useIntlAdapter();
	return <HorizontalTourDateList {...props} intl={intl} />;
};

const selectHorizontalTourDateListZState = (state: TStoreState) => ({
	currentCityCode: getZCurrentCityCode(state),
	cities: getZCitiesMap(state),
});

const ConnectedHorizontalTourDateList = (ownProps: any) => {
	const zState = useZStore(selectHorizontalTourDateListZState);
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
		<HorizontalTourDateListWithIntl
			{...ownProps}
			{...stateProps}
			{...dispatchProps}
		/>
	);
};

const TourDateList = withCookies(ConnectedHorizontalTourDateList);

export default TourDateList;
