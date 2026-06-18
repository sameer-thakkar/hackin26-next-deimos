import { screen } from '@testing-library/react';
import { renderWithEnv } from 'Tests/helper';

import RegularCalendar from '../regularCalendar';

jest.mock('Hooks/usePriceTrimingRule', () => jest.fn(() => null));

jest.mock('Utils/currencyUtils', () => ({
	getPriceFormatWithTrimRule: jest.fn(price => `$${price}`),
}));

jest.mock('Utils/dateUtils', () => ({
	format: jest.fn((date, _fmt, _utc) => date),
	formatUsingDayJS: jest.fn((date, _fmt) => date),
	formatInMonthTitleFormat: jest.fn(() => 'january 2024'),
}));

jest.mock('Utils/dayjsUtil', () => {
	const dayjsFn = (date?: any) => ({
		format: (_fmt: string) => date || 'Jan 01, 2024',
	});
	dayjsFn.weekdaysShort = () => [
		'Sun',
		'Mon',
		'Tue',
		'Wed',
		'Thu',
		'Fri',
		'Sat',
	];
	dayjsFn.months = () => [
		'january',
		'february',
		'march',
		'april',
		'may',
		'june',
		'july',
		'august',
		'september',
		'october',
		'november',
		'december',
	];
	dayjsFn.monthsShort = () => [
		'Jan',
		'Feb',
		'Mar',
		'Apr',
		'May',
		'Jun',
		'Jul',
		'Aug',
		'Sep',
		'Oct',
		'Nov',
		'Dec',
	];
	return {
		__esModule: true,
		default: dayjsFn,
	};
});

jest.mock('Utils/pricingUtils', () => ({
	getDistinctTimes: jest.fn(() => []),
}));

jest.mock('Utils/bookingUtils', () => ({
	getTotalGuestCount: jest.fn(() => 0),
}));

jest.mock('Components/desktop/dummyCalendar', () => {
	return function MockDummyCalendar() {
		return <div data-testid='dummy-calendar'>Loading...</div>;
	};
});

jest.mock('Components/common/seatmapSelectPage/timeSelection', () => {
	return function MockFilterTime() {
		return <div data-testid='filter-time'>Time Filter</div>;
	};
});

jest.mock('Components/common/singleTypePaxSelector', () => {
	return function MockPaxSelector() {
		return <div data-testid='pax-selector'>Pax Selector</div>;
	};
});

jest.mock('Components/common/calendarModalStyles', () => ({
	calendarModalContentStyles: '',
}));

jest.mock('Components/common/modalRevamped', () => {
	return function MockModal({
		children,
		open,
	}: {
		children: React.ReactNode;
		open: boolean;
	}) {
		return open ? <div data-testid='modal'>{children}</div> : null;
	};
});

const createInventoryItem = (
	day: number,
	available: boolean,
	empty = false,
): any => ({
	isDummy: false,
	isEmpty: empty,
	isAvailable: available,
	date:
		available || !empty ? `2024-01-${String(day).padStart(2, '0')}` : null,
	day: available ? 'Mon' : null,
	priceTag: available
		? { price: 25, currency: 'USD', originalPrice: 30 }
		: null,
	key: `day-${day}`,
});

const productId = '101';

const createInitialState = () => ({
	productStore: {
		byId: {
			[productId]: {
				id: productId,
				listingPrice: 25,
				flowType: 'REGULAR',
				currency: { code: 'USD' },
			},
		},
	},
	currencies: {
		currenciesMap: {
			USD: { localSymbol: '$', code: 'USD' },
		},
		currentCurrencyCode: 'USD',
	},
});

describe('Desktop RegularCalendar', () => {
	const inventoryListsMap = new Map();
	const monthKey = 'january 2024';
	inventoryListsMap.set(
		monthKey,
		Array.from({ length: 7 }, (_, i) => createInventoryItem(i + 1, true)),
	);

	const inventoryMap: Record<string, any> = {};
	for (let i = 1; i <= 7; i++) {
		inventoryMap[`2024-01-${String(i).padStart(2, '0')}`] = {
			listingPrice: 25,
			retailPrice: 30,
			discountAvailable: false,
			boosters: { scarcity: { show: false } },
		};
	}

	const defaultProps = {
		selfRef: { current: null },
		inventoryListsMap,
		medianPrice: 25,
		selectedDate: null,
		onDateSelected: jest.fn(),
		wrapperClass: '',
		type: 'REGULAR_CALENDAR',
		hidePrice: false,
		sendCalendarOpenedEvent: jest.fn(),
		sendNextClickedEvent: jest.fn(),
		id: productId,
		inventoryMap,
		showDiscountStars: false,
		showTimeSlots: false,
		pricing: null,
		booking: null,
		afterDateChange: jest.fn(),
		onFetchPricing: jest.fn(),
		lang: 'en',
		isCalendarClosing: false,
		onClose: jest.fn(),
	};

	it('renders calendar with month name', () => {
		renderWithEnv(<RegularCalendar {...defaultProps} />, {
			initialState: createInitialState(),
		});

		expect(screen.getByText(monthKey)).toBeInTheDocument();
	});

	it('renders day headers', () => {
		renderWithEnv(<RegularCalendar {...defaultProps} />, {
			initialState: createInitialState(),
		});

		expect(screen.getAllByText('Sun').length).toBeGreaterThan(0);
		expect(screen.getAllByText('Mon').length).toBeGreaterThan(0);
	});

	it('calls sendCalendarOpenedEvent on mount', () => {
		const sendCalendarOpenedEvent = jest.fn();
		renderWithEnv(
			<RegularCalendar
				{...defaultProps}
				sendCalendarOpenedEvent={sendCalendarOpenedEvent}
			/>,
			{
				initialState: createInitialState(),
			},
		);

		expect(sendCalendarOpenedEvent).toHaveBeenCalledWith(
			productId,
			'REGULAR_CALENDAR',
		);
	});

	it('shows scarcity footnote when dates are scarce', () => {
		const scarceInventoryMap: Record<string, any> = {};
		for (let i = 1; i <= 7; i++) {
			scarceInventoryMap[`2024-01-${String(i).padStart(2, '0')}`] = {
				listingPrice: 25,
				retailPrice: 30,
				discountAvailable: false,
				boosters: { scarcity: { show: true } },
			};
		}

		renderWithEnv(
			<RegularCalendar
				{...defaultProps}
				inventoryMap={scarceInventoryMap}
			/>,
			{
				initialState: createInitialState(),
			},
		);

		expect(screen.getByText('Selling out fast')).toBeInTheDocument();
	});

	it('does not show scarcity footnote when no dates are scarce', () => {
		renderWithEnv(<RegularCalendar {...defaultProps} />, {
			initialState: createInitialState(),
		});

		expect(screen.queryByText('Selling out fast')).not.toBeInTheDocument();
	});

	it('renders dummy calendar when no visible month is available', () => {
		const emptyInventoryListsMap = new Map();

		renderWithEnv(
			<RegularCalendar
				{...defaultProps}
				inventoryListsMap={emptyInventoryListsMap}
			/>,
			{
				initialState: createInitialState(),
			},
		);

		expect(screen.getByTestId('dummy-calendar')).toBeInTheDocument();
	});
});
