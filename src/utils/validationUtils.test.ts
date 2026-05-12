import { createIntlAdapter } from 'I18n/createIntlAdapter';
import type { TIntlMessages } from 'I18n/types';
import type { TIntlAdapter } from 'I18n/types';

import enMessages from '../i18n/messages/en.json';

import { initialStateForSelectMultiDate } from 'Constants/mocks/booking';

import { validateUniqueFullName } from './validationUtils';

const enIntl = createIntlAdapter(
	enMessages as unknown as TIntlMessages,
) as TIntlAdapter<string, string>;

describe('validationUtils', () => {
	it('util >> validateUniqueFullName', () => {
		const bookingState: any = initialStateForSelectMultiDate.bookings[9379];
		bookingState.userFields[0][0].value = 'Manas Kumar';

		bookingState.userFields.push([
			{
				id: 53982,
				required: true,
				tourId: 17000,
				vendorId: null,
				value: 'Manas Kumar',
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
			validateUniqueFullName({
				userFields: bookingState.userFields,
				currentSelectionIndex: 0,
				intl: enIntl,
			}),
		).toEqual(enIntl.t('USER_FIELDS_UNQIUE_NAME'));

		expect(
			validateUniqueFullName({
				userFields: bookingState.userFields,
				currentSelectionIndex: 1,
				intl: enIntl,
			}),
		).toEqual(enIntl.t('USER_FIELDS_UNQIUE_NAME'));

		bookingState.userFields[0][0].value = 'Manas Kumar 26';

		expect(
			validateUniqueFullName({
				userFields: bookingState.userFields,
				currentSelectionIndex: 1,
				intl: enIntl,
			}),
		).toEqual(null);

		expect(
			validateUniqueFullName({
				userFields: null,
				currentSelectionIndex: 1,
				intl: enIntl,
			}),
		).toEqual(null);

		bookingState.userFields[0][0].value = '';

		expect(
			validateUniqueFullName({
				userFields: bookingState.userFields,
				currentSelectionIndex: 0,
				intl: enIntl,
			}),
		).toEqual(null);
	});
});
