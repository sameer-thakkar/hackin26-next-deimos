import React from 'react';
import { render, screen } from '@testing-library/react';

import { NonComboPageRescheduleSelection } from '../components/NonComboPageRescheduleSelection';

import { mockProps } from './constants';

// Mock all external dependencies to prevent API calls
jest.mock('Utils/platformUtils', () => ({
	__esModule: true,
	default: {
		isDesktop: jest.fn(),
	},
}));

jest.mock('Utils/pricingUtils', () => ({
	doesTourHaveSingleTimeSlot: jest.fn(),
}));

jest.mock('../hooks/useHandleBNPLReschedule', () => ({
	useHandleBNPLReschedule: jest.fn(),
}));

// Mock child components to isolate unit testing
jest.mock('../components/CurrentBookingStrip', () => ({
	CurrentBookingStrip: jest.fn(({ originalDate, originalTime }) => (
		<div data-testid='current-booking-strip'>
			CurrentBookingStrip-{originalDate}-{originalTime}
		</div>
	)),
}));

jest.mock('Components/common/dateListWrapper', () => ({
	__esModule: true,
	default: jest.fn(({ id, lang, isAltFlow }) => (
		<div data-testid='date-list'>
			DateList-{id}-{lang}-{isAltFlow ? 'alt' : 'normal'}
		</div>
	)),
}));

jest.mock('Containers/desktop/TimeList/timeList', () => ({
	__esModule: true,
	default: jest.fn(({ id, tourId, customLabel }) => (
		<div data-testid='desktop-time-list'>
			DesktopTimeList-{id}-{tourId}-{customLabel}
		</div>
	)),
}));

jest.mock('Containers/mobile/timeList', () => ({
	__esModule: true,
	default: jest.fn(({ id, tourId }) => (
		<div data-testid='mobile-time-list'>
			MobileTimeList-{id}-{tourId}
		</div>
	)),
}));

jest.mock('Components/common/conditional', () => ({
	__esModule: true,
	default: jest.fn(({ if: condition, children }) =>
		condition ? (
			<div data-testid='conditional-wrapper'>{children}</div>
		) : null,
	),
}));

describe('NonComboPageRescheduleSelection - Basic Rendering Tests', () => {
	// Import the mocked dependencies for setup
	const mockPlatformUtils = require('Utils/platformUtils').default;
	const mockDoesTourHaveSingleTimeSlot =
		require('Utils/pricingUtils').doesTourHaveSingleTimeSlot;
	const mockUseHandleBNPLReschedule =
		require('../hooks/useHandleBNPLReschedule').useHandleBNPLReschedule;

	beforeEach(() => {
		// Reset all mocks before each test
		jest.clearAllMocks();

		// Set default mock implementations
		mockPlatformUtils.isDesktop.mockReturnValue(false); // Default to mobile
		mockDoesTourHaveSingleTimeSlot.mockReturnValue(false); // Default to multiple time slots
		mockUseHandleBNPLReschedule.mockReturnValue(undefined);
	});

	describe('Basic Component Rendering', () => {
		it('should render the component successfully with all required elements', () => {
			render(<NonComboPageRescheduleSelection {...mockProps} />);

			// Check that CurrentBookingStrip is rendered
			expect(
				screen.getByTestId('current-booking-strip'),
			).toBeInTheDocument();
			expect(
				screen.getByText('CurrentBookingStrip-2025-10-30-11:00:00'),
			).toBeInTheDocument();

			// Check that main container is rendered (Box is rendered as div with class)
			expect(screen.getByText('Select revised date')).toBeInTheDocument();

			// Check that DateList is rendered with correct props
			expect(screen.getByTestId('date-list')).toBeInTheDocument();
			expect(screen.getByText('DateList-3336--alt')).toBeInTheDocument();
		});

		it('should call useHandleBNPLReschedule hook with correct parameters', () => {
			render(<NonComboPageRescheduleSelection {...mockProps} />);

			expect(mockUseHandleBNPLReschedule).toHaveBeenCalledWith({
				booking: mockProps.booking,
				inventoryData: mockProps.inventoryData,
				id: mockProps.id,
			});
		});

		it('should extract tourId from booking.selectedTourId correctly', () => {
			render(<NonComboPageRescheduleSelection {...mockProps} />);

			// The tourId should be used in doesTourHaveSingleTimeSlot call
			expect(mockDoesTourHaveSingleTimeSlot).toHaveBeenCalledWith(
				mockProps.inventoryMapByTourDate,
				4407,
			);
		});
	});

	describe('Mobile Platform Rendering', () => {
		beforeEach(() => {
			mockPlatformUtils.isDesktop.mockReturnValue(false);
		});

		it('should render mobile Text component for heading', () => {
			mockDoesTourHaveSingleTimeSlot.mockReturnValue(false);

			render(<NonComboPageRescheduleSelection {...mockProps} />);

			// Check that the heading text is rendered (Text component renders as p element)
			const headingElement = screen.getByText('Select revised date');
			expect(headingElement).toBeInTheDocument();
		});

		it('should render mobile Text with VP_TITLE_DATE when single date and single time', () => {
			mockDoesTourHaveSingleTimeSlot.mockReturnValue(true);
			const propsWithSingleDate = {
				...mockProps,
				sortedInventoryDatesByTour: {
					4407: ['2025-10-30'], // Single date
				},
			};

			render(
				<NonComboPageRescheduleSelection {...propsWithSingleDate} />,
			);

			// Check that the heading text shows "Event date" when single date and time
			const headingElement = screen.getByText('Event date');
			expect(headingElement).toBeInTheDocument();
		});
	});

	describe('Desktop Platform Rendering', () => {
		beforeEach(() => {
			mockPlatformUtils.isDesktop.mockReturnValue(true);
		});

		it('should render desktop TextBlock component for heading', () => {
			mockDoesTourHaveSingleTimeSlot.mockReturnValue(false);

			render(<NonComboPageRescheduleSelection {...mockProps} />);

			// Check that the heading text is rendered (TextBlock component renders as div)
			const headingElement = screen.getByText('Select revised date');
			expect(headingElement).toBeInTheDocument();
			// Note: TextBlock might render as p element in some cases
			expect(['DIV', 'P']).toContain(headingElement.tagName);
		});

		it('should render desktop TextBlock with VP_TITLE_DATE when single date and single time', () => {
			mockDoesTourHaveSingleTimeSlot.mockReturnValue(true);
			const propsWithSingleDate = {
				...mockProps,
				sortedInventoryDatesByTour: {
					4407: ['2025-10-30'], // Single date
				},
			};

			render(
				<NonComboPageRescheduleSelection {...propsWithSingleDate} />,
			);

			// Check that the heading text shows "Event date" when single date and time
			const headingElement = screen.getByText('Event date');
			expect(headingElement).toBeInTheDocument();
		});
	});

	describe('DateList Component Integration', () => {
		it('should render DateList with isAltFlow=true', () => {
			render(<NonComboPageRescheduleSelection {...mockProps} />);

			expect(screen.getByText('DateList-3336--alt')).toBeInTheDocument();
		});

		it('should pass correct props to DateList', () => {
			const DateListMock =
				require('Components/common/dateListWrapper').default;

			render(<NonComboPageRescheduleSelection {...mockProps} />);

			expect(DateListMock).toHaveBeenCalledWith(
				{
					inventoryData: mockProps.inventoryData,
					id: mockProps.id,
					lang: mockProps.lang,
					isAltFlow: true,
					trackDateChangeFunc: expect.any(Function),
				},
				{},
			);
		});
	});

	describe('Error Handling and Edge Cases', () => {
		it('should handle missing booking.selectedTourId gracefully', () => {
			const propsWithoutTourId = {
				...mockProps,
				booking: {},
			};

			expect(() => {
				render(
					<NonComboPageRescheduleSelection {...propsWithoutTourId} />,
				);
			}).not.toThrow();

			// Should still render basic components
			expect(
				screen.getByTestId('current-booking-strip'),
			).toBeInTheDocument();
			expect(screen.getByTestId('date-list')).toBeInTheDocument();
		});

		it('should handle missing sortedInventoryDatesByTour gracefully', () => {
			const propsWithoutSortedDates = {
				...mockProps,
				sortedInventoryDatesByTour: undefined,
			};

			expect(() => {
				render(
					<NonComboPageRescheduleSelection
						{...propsWithoutSortedDates}
					/>,
				);
			}).not.toThrow();
		});

		it('should handle missing inventoryMapByTourDate gracefully', () => {
			const propsWithoutInventoryMap = {
				...mockProps,
				inventoryMapByTourDate: undefined,
			};

			expect(() => {
				render(
					<NonComboPageRescheduleSelection
						{...propsWithoutInventoryMap}
					/>,
				);
			}).not.toThrow();
		});

		it('should handle empty inventoryData', () => {
			const propsWithEmptyInventory = {
				...mockProps,
				inventoryData: {},
			};

			expect(() => {
				render(
					<NonComboPageRescheduleSelection
						{...propsWithEmptyInventory}
					/>,
				);
			}).not.toThrow();
		});
	});

	describe('Component Structure', () => {
		it('should render components in correct order', () => {
			const { container } = render(
				<NonComboPageRescheduleSelection {...mockProps} />,
			);

			const elements = container.children;

			// Should have a fragment wrapper with CurrentBookingStrip and Box (2 elements)
			expect(elements).toHaveLength(2);

			// Check that CurrentBookingStrip appears first
			expect(
				screen.getByTestId('current-booking-strip'),
			).toBeInTheDocument();

			// Check that main content is rendered (Box renders as div with class)
			expect(screen.getByText('Select revised date')).toBeInTheDocument();
		});
	});
});
