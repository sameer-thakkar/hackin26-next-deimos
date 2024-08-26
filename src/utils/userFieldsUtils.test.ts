import { mergeUserFields } from './userFieldsUtils';

const mockBookings = {
	1234: {
		userFields: [
			[
				{
					id: 55522,
					required: true,
					tourId: 17521,
					vendorId: 3879,
					value: '',
					level: 'ALL_CUSTOMER',
					name: 'NAME',
					userFieldOptions: null,
					dataType: 'STRING',
					displayName: 'Full Name',
					description: 'Please enter your full name',
					type: 'NAME',
					fieldID: 1,
					edited: false,
				},
				{
					id: 55524,
					required: true,
					tourId: 17521,
					vendorId: 3879,
					value: '',
					level: 'PRIMARY_CUSTOMER',
					name: 'PHONE',
					userFieldOptions: null,
					dataType: 'STRING',
					displayName: 'Phone',
					description: 'Please enter your phone',
					type: 'PHONE',
					fieldID: 3,
					edited: false,
				},
				{
					id: 55523,
					required: true,
					tourId: 17521,
					vendorId: 3879,
					value: '',
					level: 'PRIMARY_CUSTOMER',
					name: 'EMAIL',
					userFieldOptions: null,
					dataType: 'STRING',
					displayName: 'Email',
					description: 'Please enter your email',
					type: 'EMAIL',
					fieldID: 2,
					edited: false,
				},
			],
		],
	},

	9379: {
		userFields: [
			[
				{
					id: 39153,
					required: true,
					tourId: 12339,
					vendorId: 1503,
					value: '',
					level: 'ALL_CUSTOMER',
					name: 'NAME',
					userFieldOptions: null,
					dataType: 'STRING',
					displayName: 'Full Name',
					description: 'Please enter your full name',
					type: 'NAME',
					fieldID: 1,
					edited: false,
				},
				{
					id: 39155,
					required: true,
					tourId: 12339,
					vendorId: 1503,
					value: '',
					level: 'PRIMARY_CUSTOMER',
					name: 'PHONE',
					userFieldOptions: null,
					dataType: 'STRING',
					displayName: 'Phone',
					description: 'Please enter your phone',
					type: 'PHONE',
					fieldID: 3,
					edited: false,
				},
				{
					id: 39154,
					required: true,
					tourId: 12339,
					vendorId: 1503,
					value: '',
					level: 'PRIMARY_CUSTOMER',
					name: 'EMAIL',
					userFieldOptions: null,
					dataType: 'STRING',
					displayName: 'Email',
					description: 'Please enter your email',
					type: 'EMAIL',
					fieldID: 2,
					edited: false,
				},
			],
			[
				{
					id: 39153,
					required: true,
					tourId: 12339,
					vendorId: 1503,
					value: '',
					level: 'ALL_CUSTOMER',
					name: 'NAME',
					userFieldOptions: null,
					dataType: 'STRING',
					displayName: 'Full Name',
					description: 'Please enter your full name',
					type: 'NAME',
					fieldID: 1,
					edited: false,
				},
			],
		],
	},
};

describe('mergeUserFields', () => {
	test('merges userFields correctly', () => {
		const expected = [
			[
				{
					id: 55522,
					required: true,
					tourId: 17521,
					vendorId: 3879,
					value: '',
					level: 'ALL_CUSTOMER',
					name: 'NAME',
					userFieldOptions: null,
					dataType: 'STRING',
					displayName: 'Full Name',
					description: 'Please enter your full name',
					type: 'NAME',
					fieldID: 1,
					edited: false,
				},
				{
					id: 55524,
					required: true,
					tourId: 17521,
					vendorId: 3879,
					value: '',
					level: 'PRIMARY_CUSTOMER',
					name: 'PHONE',
					userFieldOptions: null,
					dataType: 'STRING',
					displayName: 'Phone',
					description: 'Please enter your phone',
					type: 'PHONE',
					fieldID: 3,
					edited: false,
				},
				{
					id: 55523,
					required: true,
					tourId: 17521,
					vendorId: 3879,
					value: '',
					level: 'PRIMARY_CUSTOMER',
					name: 'EMAIL',
					userFieldOptions: null,
					dataType: 'STRING',
					displayName: 'Email',
					description: 'Please enter your email',
					type: 'EMAIL',
					fieldID: 2,
					edited: false,
				},
			],
			[
				{
					id: 39153,
					required: true,
					tourId: 12339,
					vendorId: 1503,
					value: '',
					level: 'ALL_CUSTOMER',
					name: 'NAME',
					userFieldOptions: null,
					dataType: 'STRING',
					displayName: 'Full Name',
					description: 'Please enter your full name',
					type: 'NAME',
					fieldID: 1,
					edited: false,
				},
			],
		];

		expect(mergeUserFields(mockBookings as any)).toEqual(expected);
	});

	test('handles overlapping fields', () => {
		const overlappingBookings = {
			1: {
				userFields: [
					[{ name: 'NAME', dataType: 'STRING', type: 'NAME' }],
				],
			},
			2: {
				userFields: [
					[
						{ name: 'NAME', dataType: 'STRING', type: 'NAME' },
						{ name: 'PHONE', dataType: 'STRING', type: 'PHONE' },
					],
				],
			},
		};
		const expected = [
			[
				{ name: 'NAME', dataType: 'STRING', type: 'NAME' },
				{ name: 'PHONE', dataType: 'STRING', type: 'PHONE' },
			],
		];

		expect(mergeUserFields(overlappingBookings as any)).toEqual(expected);
	});

	test('handles different lengths of userFields arrays, i.e fields other than primary customer (index 0)', () => {
		const differentLengthBookings = {
			1: {
				userFields: [
					[{ name: 'AGE', dataType: 'NUMBER', type: 'INPUT' }],
					[{ name: 'GENDER', dataType: 'STRING', type: 'DROPDOWN' }],
				],
			},
			2: {
				userFields: [
					[{ name: 'NAME', dataType: 'STRING', type: 'INPUT' }],
				],
			},
		};
		const expected = [
			[
				{ name: 'AGE', dataType: 'NUMBER', type: 'INPUT' },
				{ name: 'NAME', dataType: 'STRING', type: 'INPUT' },
			],
			[{ name: 'GENDER', dataType: 'STRING', type: 'DROPDOWN' }],
		];

		expect(mergeUserFields(differentLengthBookings as any)).toEqual(
			expected,
		);
	});

	test('returns an empty array if no bookings are provided', () => {
		const emptyBookings = {};
		const expected: any = [];

		expect(mergeUserFields(emptyBookings)).toEqual(expected);
	});

	test('handles bookings with empty userFields arrays', () => {
		const emptyUserFieldsBookings = {
			1: { userFields: [] },
			2: { userFields: [] },
		};
		const expected: any = [];

		expect(mergeUserFields(emptyUserFieldsBookings as any)).toEqual(
			expected,
		);
	});
});
