import { act } from '@testing-library/react';
import { mockAPICall, renderHookWithEnv } from 'Tests/helper';

import { getBooking, getPricing } from 'Utils/stateUtils';

import { initialStateForSelect } from 'Constants/mocks/booking';
import { seatmapBookingInitialState } from 'Constants/mocks/seatmapBooking';

import { useSetUserCustomField } from './useSetUserCustomField';

describe('hook > useSetUserCustomField', () => {
	it('should render and execute the hook successfully', async () => {
		initialStateForSelect.pricingStore.byProductId[9379].userFields =
			null as any;
		mockAPICall({
			url: `${process.env.NEXT_PUBLIC_API_CDN_BASE_URL}/api/v1/user-field/tour-group/9379`,
			status: 200,
			response: {
				'16984': {
					'17001': {
						defaultUserFields: [
							{
								id: 53985,
								tourId: 17001,
								vendorId: null,
								userFieldId: 1,
								name: 'NAME',
								title: 'Full Name',
								description: 'Please enter your full name',
								type: 'NAME',
								datatype: 'STRING',
								level: 'ALL_CUSTOMER',
								required: true,
								language: 'EN',
								userFieldOptions: null,
							},
							{
								id: 53986,
								tourId: 17001,
								vendorId: null,
								userFieldId: 2,
								name: 'EMAIL',
								title: 'Email',
								description: 'Please enter your email',
								type: 'EMAIL',
								datatype: 'STRING',
								level: 'PRIMARY_CUSTOMER',
								required: true,
								language: 'EN',
								userFieldOptions: null,
							},
							{
								id: 53987,
								tourId: 17001,
								vendorId: null,
								userFieldId: 3,
								name: 'PHONE',
								title: 'Phone',
								description: 'Please enter your phone',
								type: 'PHONE',
								datatype: 'STRING',
								level: 'PRIMARY_CUSTOMER',
								required: true,
								language: 'EN',
								userFieldOptions: null,
							},
							{
								id: 80313,
								errorMessage: null,
								required: true,
								tourId: 17458,
								maxLength: null,
								maxValue: null,
								minLength: null,
								minValue: null,
								value: '',
								level: 'ALL_CUSTOMER',
								name: 'CUSTOM',
								userFieldOptions: [
									{
										id: 24933,
										tourUserCustomFieldId: 3898,
										value: 'Adult (14-64 Years)',
										creationTimeStamp: null,
										lastModificationTimestamp: null,
									},
									{
										id: 24934,
										tourUserCustomFieldId: 3898,
										value: 'Child (0-13 Years)',
										creationTimeStamp: null,
										lastModificationTimestamp: null,
									},
									{
										id: 24935,
										tourUserCustomFieldId: 3898,
										value: 'Student (EU 14-30 Years)',
										creationTimeStamp: null,
										lastModificationTimestamp: null,
									},
									{
										id: 24936,
										tourUserCustomFieldId: 3898,
										value: 'Senior (Above 65 Years)',
										creationTimeStamp: null,
										lastModificationTimestamp: null,
									},
									{
										id: 190948,
										tourUserCustomFieldId: 3898,
										value: 'Person With Disability',
										creationTimeStamp: null,
										lastModificationTimestamp: null,
									},
									{
										id: 190949,
										tourUserCustomFieldId: 3898,
										value: 'Discounted Tickets',
										creationTimeStamp: null,
										lastModificationTimestamp: null,
									},
								],
								displayName: 'PERSON TYPE',
								dataType: 'ENUM',
								customFieldType: 'ENUM',
								edited: false,
							},
						],
						vendorLevelUserFields: {},
					},
				},
			},
		});

		const { store } = renderHookWithEnv<{ id: string }>(
			useSetUserCustomField,
			{ id: '9379' },
			{
				initialState: initialStateForSelect,
			},
		);
		const state = store.getState();
		const pricing = getPricing(state, 9379);
		expect(pricing.userFields).toBeFalsy();

		await act(async () => {
			await new Promise(process.nextTick);
			const state = store.getState();
			const pricing = getPricing(state, 9379);
			expect(pricing.userFields).toBeTruthy();
		});
	});

	it('should set the userFields to booking object for seatmap select if selections are valid', async () => {
		mockAPICall({
			url: `${process.env.NEXT_PUBLIC_API_CDN_BASE_URL}/api/v1/user-field/tour-group/3023`,
			status: 200,
			response: {
				'4700': {
					'4700': {
						defaultUserFields: [
							{
								id: 16138,
								tourId: 4700,
								vendorId: null,
								userFieldId: 1,
								name: 'NAME',
								title: 'Full Name',
								description: 'Please enter your full name',
								type: 'NAME',
								datatype: 'STRING',
								level: 'PRIMARY_CUSTOMER',
								required: true,
								language: 'EN',
								userFieldOptions: null,
							},
							{
								id: 16139,
								tourId: 4700,
								vendorId: null,
								userFieldId: 2,
								name: 'EMAIL',
								title: 'Email',
								description: 'Please enter your email',
								type: 'EMAIL',
								datatype: 'STRING',
								level: 'PRIMARY_CUSTOMER',
								required: true,
								language: 'EN',
								userFieldOptions: null,
							},
							{
								id: 16140,
								tourId: 4700,
								vendorId: null,
								userFieldId: 3,
								name: 'PHONE',
								title: 'Phone',
								description: 'Please enter your phone',
								type: 'PHONE',
								datatype: 'STRING',
								level: 'PRIMARY_CUSTOMER',
								required: true,
								language: 'EN',
								userFieldOptions: null,
							},
						],
						vendorLevelUserFields: {},
					},
				},
			},
		});

		const { store } = renderHookWithEnv<{ id: string }>(
			useSetUserCustomField,
			{ id: '3023' },
			{
				initialState: seatmapBookingInitialState,
				initialRoute: {
					pathname: '/book/[id]/[...slug]',
					query: {
						date: '2024-03-27',
						time: '14:30:00',
						id: '3023',
						slug: ['seatmap-variant'],
					},
				},
			},
		);
		const state = store.getState();
		const pricing = getPricing(state, 3023);
		const booking = getBooking(state, 3023);
		expect(pricing.userFields).toEqual(undefined);
		expect(booking.userFields).toEqual(undefined);

		await act(async () => {
			await new Promise(process.nextTick);

			const state = store.getState();
			const pricing = getPricing(state, 3023);
			expect(pricing.userFields).not.toEqual(undefined);
		});

		const updateStatePostUserFieldsAction = store.getState();
		const mutatedBookingState = getBooking(
			updateStatePostUserFieldsAction,
			3023,
		);
		expect(mutatedBookingState.userFields).not.toEqual(undefined);
	});
});
