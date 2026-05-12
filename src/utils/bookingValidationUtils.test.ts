import { createIntlAdapter } from 'I18n/createIntlAdapter';
import enMessages from 'I18n/messages/en.json';
import type { TIntlMessages } from 'I18n/types';

import { initialStateForSelectMultiDate } from 'Constants/mocks/booking';
import { comboBookingStore } from 'Constants/mocks/comboBookingStore';

import { validateUserFieldsInBookingData } from './bookingValidationUtils';

const intl = createIntlAdapter(enMessages as unknown as TIntlMessages);

describe('Utils > bookingValidationUtils', () => {
	it('validateUserFieldsInBookingData - Normal Tours', () => {
		const bookingState: any = initialStateForSelectMultiDate.bookings[9379];
		bookingState.userFields[0][0].value = '';
		bookingState.userFields[0][1].value = '';
		bookingState.userFields[0][2].value = '';

		bookingState.userFields.push([
			{
				id: 53982,
				required: true,
				tourId: 17000,
				vendorId: null,
				value: '',
				level: 'ALL_CUSTOMER',
				name: 'NAME',
				userFieldOptions: null,
				dataType: 'STRING',
				displayName: 'Full Name',
				description: 'Please enter your full name',
				type: 'NAME',
				edited: false,
			},
		]);

		expect(
			validateUserFieldsInBookingData(bookingState, false, intl),
		).toEqual({
			error: 'Error : please enter a valid full name',
			fieldId: '',
			isValid: false,
			userFieldsSize: null,
		});

		bookingState.userFields[0][0].value = 'Manas Kumar';

		expect(
			validateUserFieldsInBookingData(bookingState, false, intl),
		).toEqual({
			error: 'Error : please enter a valid phone number',
			fieldId: 'user_field_phone',
			isValid: false,
			userFieldsSize: null,
		});
		bookingState.userFields[0][1].unFormattedValue = '+91 96202 79612';
		bookingState.userFields[0][1].value = '+919620279612';

		expect(
			validateUserFieldsInBookingData(bookingState, false, intl),
		).toEqual({
			error: 'Error : enter a valid email ID',
			fieldId: 'user_field_email',
			isValid: false,
			userFieldsSize: null,
		});

		bookingState.userFields[0][2].value = 'manas.kumar@headout.com';

		expect(
			validateUserFieldsInBookingData(bookingState, false, intl),
		).toEqual({
			error: 'Error : enter a valid promo code',
			fieldId: '',
			isValid: false,
			userFieldsSize: null,
		});

		bookingState.userFields[0][3].value = '26 Feb';

		expect(
			validateUserFieldsInBookingData(bookingState, false, intl),
		).toEqual({
			error: 'Error : please enter a valid full name',
			fieldId: '',
			isValid: false,
			userFieldsSize: null,
		});

		bookingState.userFields[1][0].value = 'Manas Kumar';

		// Duplicate name present
		expect(
			validateUserFieldsInBookingData(bookingState, false, intl),
		).toEqual({
			error: 'Error : please enter a valid full name',
			fieldId: '',
			isValid: false,
			userFieldsSize: null,
		});

		bookingState.userFields[1][0].value = 'Manas Kumar Renamed';

		expect(
			validateUserFieldsInBookingData(bookingState, false, intl),
		).toEqual({
			error: '',
			fieldId: '',
			isValid: true,
			userFieldsSize: 2,
		});
	});

	it('validateUserFieldsInBookingData - Combos', () => {
		const bookingState = comboBookingStore.bookings[18020];

		expect(
			validateUserFieldsInBookingData(bookingState, true, intl),
		).toEqual({
			error: 'Error : please enter a valid full name',
			fieldId: '',
			isValid: false,
			userFieldsSize: null,
		});

		bookingState.comboSelections[17458].tourUserFields[0][0].value =
			'Manas';

		expect(
			validateUserFieldsInBookingData(bookingState, true, intl),
		).toEqual({
			error: 'Error : please enter a valid full name',
			fieldId: '',
			isValid: false,
			userFieldsSize: null,
		});

		bookingState.comboSelections[17458].tourUserFields[0][0].value =
			'Manas Kumar';

		expect(
			validateUserFieldsInBookingData(bookingState, true, intl),
		).toEqual({
			error: 'Error : please enter a valid phone number',
			fieldId: 'user_field_phone',
			isValid: false,
			userFieldsSize: null,
		});

		bookingState.comboSelections[17458].tourUserFields[0][1].value =
			'9620279612';

		expect(
			validateUserFieldsInBookingData(bookingState, true, intl),
		).toEqual({
			error: 'Error : enter a valid email ID',
			fieldId: 'user_field_email',
			isValid: false,
			userFieldsSize: null,
		});

		bookingState.comboSelections[17458].tourUserFields[0][2].value =
			'manas.kumar@headout.com';

		expect(
			validateUserFieldsInBookingData(bookingState, true, intl),
		).toEqual({
			error: 'Error : enter a valid promo code',
			fieldId: '',
			isValid: false,
			userFieldsSize: null,
		});

		bookingState.comboSelections[17458].tourUserFields[0][3].value =
			'somePassportId';

		expect(
			validateUserFieldsInBookingData(bookingState, true, intl),
		).toEqual({
			error: 'Error : enter a valid promo code',
			fieldId: '',
			isValid: false,
			userFieldsSize: null,
		});

		bookingState.comboSelections[17458].tourUserFields[0][4].value =
			'Adult (14-64 Years)';

		expect(
			validateUserFieldsInBookingData(bookingState, true, intl),
		).toEqual({
			error: '',
			fieldId: '',
			isValid: true,
			userFieldsSize: 1,
		});
	});
});
