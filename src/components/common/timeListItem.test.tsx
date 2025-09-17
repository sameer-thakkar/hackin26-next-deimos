import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithEnv } from 'Tests/helper';

import { getInventoryType, getSchedule } from 'Utils/bookingFlowUtils';
import { getHumanReadableTime } from 'Utils/dateUtils';
import { getPriceTag } from 'Utils/pricingUtils';
import { getOpenCloseTime } from 'Utils/tourUtils';

import { INVENTORY_TYPE } from 'Constants/constants';
import { initialStateForSelectMultiDate } from 'Constants/mocks/booking';
import { strings } from 'Constants/strings';

import TimeListItem from './timeListItem';

describe('TimeListItem', () => {
	const setupTest = (isActive = true) => {
		const selectedDate = '2023-09-25';
		const selectedTourId = '17000';
		const productId = '9379';

		const tour =
			initialStateForSelectMultiDate.pricingStore.byProductId[productId]
				.tourMap[selectedTourId][0];
		const tourSlot =
			initialStateForSelectMultiDate.pricingStore.byProductId[productId]
				.inventoryMap[selectedDate][selectedTourId][0];

		const { endTime, duration } = getSchedule(tour, tourSlot);
		const priceTag = getPriceTag(
			tourSlot,
			initialStateForSelectMultiDate.pricingStore.byProductId[productId]
				.currency,
		);
		const inventoryType = getInventoryType(tour);
		const openCloseTime = getOpenCloseTime(
			tourSlot.startTime,
			endTime,
			inventoryType,
		);

		const onDropDownItemSelect = jest.fn();

		const renderProps = {
			tgid: productId,
			isActive,
			timeSlot: tourSlot.startTime,
			duration,
			priceTag,
			onDropDownItemSelect,
			inventoryType,
			openCloseTime,
			inventory: tourSlot,
		};

		const initialRoute = {
			pathname: '/book/[id]/[...slug]',
			query: {
				id: productId,
				slug: ['select/time'],
				date: selectedDate,
				tourId: selectedTourId,
			},
		};

		return { renderProps, initialRoute };
	};

	const renderComponent = (props: any, route: any) => {
		return renderWithEnv(<TimeListItem {...props} />, {
			initialState: initialStateForSelectMultiDate,
			initialRoute: route,
		});
	};

	it('should render unselected time slot successfully', async () => {
		const onDropDownItemSelect = jest.fn();
		const { renderProps, initialRoute } = setupTest(false);
		const { container } = renderComponent(
			{ ...renderProps, onDropDownItemSelect },
			initialRoute,
		);

		const timeListItem = container.querySelector(
			'[data-qa-marker="time-list-item"]',
		) as Element;

		expect(timeListItem).toBeInTheDocument();
		expect(timeListItem).toHaveAttribute('data-active', 'false');

		await userEvent.click(timeListItem as Element);
		expect(onDropDownItemSelect).toHaveBeenCalledTimes(1);
		expect(
			timeListItem.querySelector(
				'[data-qa-marker="timelistitem-price-block"]',
			),
		).toBeInTheDocument;

		expect(
			timeListItem.querySelector('[data-qa-marker="timelistitem-slot"]'),
		).toBeInTheDocument;
	});

	it('should render the active time slot successfully', async () => {
		const onDropDownItemSelect = jest.fn();
		const { renderProps, initialRoute } = setupTest(true);
		const { container } = renderComponent(
			{ ...renderProps, onDropDownItemSelect },
			initialRoute,
		);

		const timeListItem = container.querySelector(
			'[data-qa-marker="time-list-item"]',
		);

		expect(timeListItem).toBeInTheDocument();
		expect(timeListItem).toHaveAttribute('data-active', 'true');
	});

	it('should render booster successfully', () => {
		const { renderProps, initialRoute } = setupTest(true);
		const { container } = renderComponent(renderProps, initialRoute);

		const boosterElement = container.querySelector('.time-slot-booster');
		expect(boosterElement).toBeInTheDocument();
	});

	it('should render open and close time for multiple time slot mode', () => {
		const { renderProps, initialRoute } = setupTest(true);
		const { container } = renderComponent(
			{
				...renderProps,
				inventoryType: INVENTORY_TYPE.FIXED_START_FLEXIBLE_DURATION,
				openCloseTime: strings.formatString(
					strings.VPVS_OPERATING_HOURS,
					renderProps.inventory.startTime,
					renderProps.inventory.endTime,
				),
			},
			initialRoute,
		);
		expect(container.querySelector('.slot-info-text')).toBeInTheDocument();
	});

	it('should render duration text for experiences with fixed duration', () => {
		const { renderProps, initialRoute } = setupTest(true);

		renderComponent(
			{
				...renderProps,
				inventoryType: INVENTORY_TYPE.FIXED_START_FIXED_DURATION,
				duration: 120,
			},
			initialRoute,
		);

		expect(
			screen.getByText(strings.formatString(strings.VPVD_FIXED, 120)),
		).toBeInTheDocument();
	});

	// single time slot cases
	it('should render single availability message for experiences with only one timeslot available fixed start and fixed duration', () => {
		const { renderProps, initialRoute } = setupTest(true);

		renderComponent(
			{
				...renderProps,
				singleTimeSlotMode: true,
				inventoryType: INVENTORY_TYPE.FIXED_START_FIXED_DURATION,
			},
			initialRoute,
		);

		expect(
			screen.getByText(strings.AVAILABLE_ONLY_ON_TIME),
		).toBeInTheDocument();
	});

	it('should render single availability message for experiences with only one timeslot available fixed start and flexible duration', () => {
		const { renderProps, initialRoute } = setupTest(true);

		renderComponent(
			{
				...renderProps,
				singleTimeSlotMode: true,
				inventoryType: INVENTORY_TYPE.FIXED_START_FLEXIBLE_DURATION,
			},
			initialRoute,
		);
		expect(
			screen.getByText(strings.AVAILABLE_ONLY_ON_TIME),
		).toBeInTheDocument();
	});

	it('should render single availability banner for experiences with only one timeslot available flexible start and fixed duration', () => {
		const { renderProps, initialRoute } = setupTest(true);
		const { container } = renderComponent(
			{
				...renderProps,
				singleTimeSlotMode: true,
				inventoryType: INVENTORY_TYPE.FLEXIBLE_START_FIXED_DURATION,
			},
			initialRoute,
		);
		expect(
			screen.getByText(strings.AVAILABLE_ONLY_ON_TIME),
		).toBeInTheDocument();
		expect(container.querySelector('[data-qa-marker="timelistitem-slot"]'))
			.not.toBeInTheDocument;
	});

	it('should render single availability banner for experiences with only one timeslot available flexible start and fixed duration with mentionedopen and close time', () => {
		const { renderProps, initialRoute } = setupTest(true);
		const { container } = renderComponent(
			{
				...renderProps,
				singleTimeSlotMode: true,
				inventoryType: INVENTORY_TYPE.FLEXIBLE_START_FIXED_DURATION,
				endTime: renderProps.inventory.endTime,
				openCloseTime: strings.formatString(
					strings.VPVS_OPERATING_HOURS,
					renderProps.inventory.startTime,
					renderProps.inventory.endTime,
				),
			},
			initialRoute,
		);
		expect(
			screen.getByText(
				strings.formatString(
					'{0} - {1}',
					// @ts-ignore-next-line to be fixed by code owners
					getHumanReadableTime(renderProps.inventory.startTime),
					getHumanReadableTime(renderProps.inventory.endTime),
				),
			),
		).toBeInTheDocument();
		expect(container.querySelector('[data-qa-marker="timelistitem-slot"]'))
			.not.toBeInTheDocument;
	});

	it('should render single availability banner for experiences with only one timeslot available flexible start and flexible duration', () => {
		const { renderProps, initialRoute } = setupTest(true);
		const { container } = renderComponent(
			{
				...renderProps,
				singleTimeSlotMode: true,
				inventoryType: INVENTORY_TYPE.FLEXIBLE_START_FLEXIBLE_DURATION,
			},
			initialRoute,
		);
		expect(
			screen.getByText(strings.AVAILABLE_ONLY_ON_TIME),
		).toBeInTheDocument();
		expect(container.querySelector('[data-qa-marker="timelistitem-slot"]'))
			.not.toBeInTheDocument;
	});

	it('should render single availability banner for experiences with only one timeslot available flexible start and flexible duration with mentioned open and close time', () => {
		const { renderProps, initialRoute } = setupTest(true);
		const { container } = renderComponent(
			{
				...renderProps,
				singleTimeSlotMode: true,
				inventoryType: INVENTORY_TYPE.FLEXIBLE_START_FLEXIBLE_DURATION,
				endTime: renderProps.inventory.endTime,
				openCloseTime: strings.formatString(
					strings.VPVS_OPERATING_HOURS,
					renderProps.inventory.startTime,
					renderProps.inventory.endTime,
				),
			},
			initialRoute,
		);
		expect(
			screen.getByText(
				strings.formatString(
					'{0} - {1}',
					// @ts-ignore-next-line to be fixed by code owners
					getHumanReadableTime(renderProps.inventory.startTime),
					getHumanReadableTime(renderProps.inventory.endTime),
				),
			),
		).toBeInTheDocument();
		expect(container.querySelector('[data-qa-marker="timelistitem-slot"]'))
			.not.toBeInTheDocument;
	});
});
