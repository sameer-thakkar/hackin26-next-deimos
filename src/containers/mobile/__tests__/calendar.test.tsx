import { screen } from '@testing-library/react';
import { renderWithEnv } from 'Tests/helper';

import Calendar, { processFirstMonthInventory } from '../calendar';

jest.mock('Hooks/usePriceTrimingRule', () => jest.fn(() => null));

jest.mock('Utils/currencyUtils', () => ({
	getPriceFormatWithTrimRule: jest.fn(price => `$${price}`),
}));

jest.mock('Utils/dateUtils', () => ({
	format: jest.fn((date, _fmt, _utc) => date),
	formatUsingDayJS: jest.fn((date, _fmt) => date),
}));

jest.mock('Utils/dayjsUtil', () => {
	const actual = jest.requireActual('Utils/dayjsUtil');
	return {
		...actual,
		__esModule: true,
		default: {
			...actual.default,
			weekdaysShort: () => [
				'Sun',
				'Mon',
				'Tue',
				'Wed',
				'Thu',
				'Fri',
				'Sat',
			],
			months: () => [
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
			],
			monthsShort: () => [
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
			],
		},
	};
});

jest.mock('Utils/productUtils', () => ({
	isLttCollectionId: jest.fn(() => false),
}));

jest.mock('Components/mobile/dummyCalendar', () => {
	return function MockDummyCalendar() {
		return <div data-testid='dummy-calendar'>Loading...</div>;
	};
});

const productId = '789';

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
	},
});

describe('processFirstMonthInventory', () => {
	it('removes leading rows where all 7 days are unavailable', () => {
		const items = [
			...Array.from({ length: 7 }, (_, i) =>
				createInventoryItem(i + 1, false),
			),
			...Array.from({ length: 7 }, (_, i) =>
				createInventoryItem(i + 8, true),
			),
		];

		const result = processFirstMonthInventory(items);
		expect(result.length).toBe(7);
		expect(result[0].isAvailable).toBe(true);
	});

	it('keeps rows where at least one day is available', () => {
		const items = Array.from({ length: 7 }, (_, i) =>
			createInventoryItem(i + 1, i === 3),
		);

		const result = processFirstMonthInventory(items);
		expect(result.length).toBe(7);
	});

	it('removes multiple leading unavailable rows', () => {
		const items = [
			...Array.from({ length: 14 }, (_, i) =>
				createInventoryItem(i + 1, false),
			),
			...Array.from({ length: 7 }, (_, i) =>
				createInventoryItem(i + 15, true),
			),
		];

		const result = processFirstMonthInventory(items);
		expect(result.length).toBe(7);
		expect(result[0].isAvailable).toBe(true);
	});

	it('pads partial rows to fill 7 when result is less than 7', () => {
		const items = [
			createInventoryItem(1, false),
			createInventoryItem(2, false),
			createInventoryItem(3, false),
			createInventoryItem(4, false),
			createInventoryItem(5, false),
			createInventoryItem(6, false),
			createInventoryItem(7, false),
			createInventoryItem(8, true),
			createInventoryItem(9, true),
			createInventoryItem(10, true),
		];

		const result = processFirstMonthInventory(items);
		expect(result.length).toBe(7);
		expect(result[0].isAvailable).toBe(true);
	});

	it('returns original items when first row has available dates', () => {
		const items = Array.from({ length: 14 }, (_, i) =>
			createInventoryItem(i + 1, true),
		);

		const result = processFirstMonthInventory(items);
		expect(result.length).toBe(14);
	});

	it('handles empty input', () => {
		const result = processFirstMonthInventory([]);
		expect(result).toEqual([]);
	});
});

describe('Calendar component', () => {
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
		id: productId,
		isSvg: false,
		isStaticPositioned: true,
		inventoryMap,
		afterDateChange: jest.fn(),
		isCalendarClosing: false,
		showRawCalendar: true,
	};

	it('renders calendar with month title and footnote', () => {
		renderWithEnv(<Calendar {...defaultProps} />, {
			initialState: createInitialState(),
		});

		expect(screen.getByText(monthKey)).toBeInTheDocument();
		expect(screen.getByText(/All prices are in/)).toBeInTheDocument();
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
			<Calendar {...defaultProps} inventoryMap={scarceInventoryMap} />,
			{
				initialState: createInitialState(),
			},
		);

		expect(screen.getByText('Selling out fast')).toBeInTheDocument();
	});

	it('does not show scarcity footnote when no dates are scarce', () => {
		renderWithEnv(<Calendar {...defaultProps} />, {
			initialState: createInitialState(),
		});

		expect(screen.queryByText('Selling out fast')).not.toBeInTheDocument();
	});

	it('calls sendCalendarOpenedEvent on mount', () => {
		const sendCalendarOpenedEvent = jest.fn();
		renderWithEnv(
			<Calendar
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
});
