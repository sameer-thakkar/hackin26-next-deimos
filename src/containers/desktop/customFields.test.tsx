import { act, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithEnv } from 'Tests/helper';

import {
	initialStateForSelect,
	initialStateForSelectMultiDate,
} from 'Constants/mocks/booking';
import { comboBookingStore } from 'Constants/mocks/comboBookingStore';

import CustomFieldsContainer from './customFields';

const remainingUserField = [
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
	{
		id: 174599,
		required: true,
		tourId: 17000,
		vendorId: null,
		value: '',
		level: 'ALL_CUSTOMER',
		name: 'CUSTOM',
		userFieldOptions: null,
		dataType: 'STRING',
		displayName: 'DATE OF BIRTH (YYYY-MM-DD)',
		description: '',
		type: 'CUSTOM',
		customFieldType: 'STRING',
		edited: false,
	},
];

describe('desktop >> customFields', () => {
	it('should render the component successfully with only primary guest details', () => {
		const { container } = renderWithEnv(<CustomFieldsContainer />, {
			initialState: initialStateForSelectMultiDate,
			initialRoute: {
				pathname: '/book/[id]/[...slug]',
				query: {
					id: '9379',
					slug: ['select'],
				},
			},
		});

		expect(screen.getByText('Lead guest details')).toBeInTheDocument();
		const nameInput = container.querySelector(
			'[data-qa-marker="full-name-input-box"]',
		) as Element;

		expect(screen.getByText('Full name')).toBeInTheDocument();
		expect(screen.getByText('Same as on your ID')).toBeInTheDocument();
		expect(nameInput).toHaveValue('Manas Kumar');

		expect(screen.getByText('Mobile number')).toBeInTheDocument();
		expect(
			screen.getByText(
				'We may reach out for booking updates here over SMS/Whatsapp',
			),
		).toBeInTheDocument();
		expect(screen.getByLabelText('Search country')).toBeInTheDocument();

		expect(screen.getByText('Email address')).toBeInTheDocument();
		expect(
			screen.getByText(`We'll send your tickets here`),
		).toBeInTheDocument();
		expect(
			container.querySelector('[data-qa-marker="email-input-box"]'),
		).toHaveValue('manas.kumar@headout.com');

		expect(screen.getByText('Confirm email address')).toBeInTheDocument();
		expect(
			screen.getByText(`Just to ensure we've got this right`),
		).toBeInTheDocument();
		expect(
			container.querySelector(
				'[data-qa-marker="confirm-email-input-box"]',
			),
		).toHaveValue('manas.kumar@headout.com');

		expect(
			screen.getByText('Date Of Birth (yyyy-mm-dd)'),
		).toBeInTheDocument();
	});

	it('should render userFields with all the guest details and should not have duplicate names', async () => {
		const { container } = renderWithEnv(<CustomFieldsContainer />, {
			initialState: {
				...initialStateForSelectMultiDate,
				bookings: {
					...initialStateForSelectMultiDate.bookings,
					'9379': {
						...initialStateForSelectMultiDate.bookings['9379'],
						userFields: [
							initialStateForSelectMultiDate.bookings['9379']
								.userFields[0],
							remainingUserField,
						],
					},
				},
			},
			initialRoute: {
				pathname: '/book/[id]/[...slug]',
				query: {
					id: '9379',
					slug: ['select'],
				},
			},
		});

		expect(screen.getByText('Enter guest details')).toBeInTheDocument();
		expect(screen.getByText('Primary guest')).toBeInTheDocument();
		expect(screen.getByText('Guest 2')).toBeInTheDocument();

		const secondaryGuestFullNameField =
			container.querySelectorAll('#full-name')[1];
		const DOBField = container.querySelector(
			'#date-of\\ birth\\ \\(yyyy-mm-dd\\)-0',
		) as Element;

		await act(async () => {
			await userEvent.click(secondaryGuestFullNameField);
			await userEvent.type(secondaryGuestFullNameField, 'Manas Kumar');
			await userEvent.type(DOBField, '26 Feb');
			await userEvent.click(screen.getByText('Enter guest details'));
		});

		expect(
			screen.getByText(
				/Guest names cannot be the same for more than one guest./,
			),
		).toBeInTheDocument();
	});

	it('should render the combo bookings fields successfully', () => {
		const { container } = renderWithEnv(<CustomFieldsContainer />, {
			initialState: comboBookingStore,
			initialRoute: {
				pathname: '/book/[id]/[...slug]',
				query: {
					'date.22195': '2024-02-18',
					variantId: '34449',
					'date.17458': '2024-02-14',
					'time.17458': '16:00:00',
					'pax.adult.17458': '1',
					'pax.discounted_tickets.17458': '0',
					'pax.eur_student.17458': '0',
					'pax.senior.17458': '0',
					'pax.child.17458': '0',
					'time.22195': '14:55:00',
					'pax.adult.22195': '1',
					'pax.disabled_person.22195': '0',
					'pax.senior.22195': '0',
					'pax.student.22195': '0',
					'pax.unemployed.22195': '0',
					'pax.child.22195': '0',
					id: '18020',
					slug: ['checkout'],
				},
			},
		});

		expect(screen.getByText('Full name')).toBeInTheDocument();
		expect(screen.getByText('Same as on your ID')).toBeInTheDocument();

		expect(screen.getByText('Mobile number')).toBeInTheDocument();
		expect(
			screen.getByText(
				'We may reach out for booking updates here over SMS/Whatsapp',
			),
		).toBeInTheDocument();
		expect(screen.getByLabelText('Search country')).toBeInTheDocument();

		expect(screen.getByText('Email address')).toBeInTheDocument();
		expect(
			screen.getByText(`We'll send your tickets here`),
		).toBeInTheDocument();

		expect(screen.getByText('Confirm email address')).toBeInTheDocument();
		expect(
			screen.getByText(`Just to ensure we've got this right`),
		).toBeInTheDocument();

		const passportInputTag = container.querySelector(
			'#passport-id-0',
		) as Element;
		const personTypeDropdown = container.querySelector(
			'#react-select-2-input',
		) as Element;
		expect(screen.getByText('Passport Id')).toBeInTheDocument();
		expect(passportInputTag).toBeInTheDocument();
		expect(passportInputTag).toHaveValue('');
		expect(screen.getByText('Person Type')).toBeInTheDocument();
		expect(
			screen.getByText('Search or pick your option'),
		).toBeInTheDocument();
		expect(personTypeDropdown).toBeInTheDocument();
		expect(
			screen.queryByText('Adult (14-64 Years)'),
		).not.toBeInTheDocument();
	});

	it('should handle the userInput and validations', async () => {
		const { container } = renderWithEnv(<CustomFieldsContainer />, {
			initialState: initialStateForSelectMultiDate,
			initialRoute: {
				pathname: '/book/[id]/[...slug]',
				query: {
					id: '9379',
					slug: ['select'],
				},
			},
		});

		const headingEl = screen.getByText('Lead guest details');
		const emailInputField = container.querySelector(
			'[data-qa-marker="email-input-box"]',
		) as Element;
		const nameInputField = container.querySelector(
			'[data-qa-marker="full-name-input-box"]',
		) as Element;

		expect(nameInputField).toHaveValue('Manas Kumar');

		await act(async () => {
			await userEvent.click(emailInputField);
			await userEvent.type(
				emailInputField,
				'{backspace}{backspace}{backspace}{backspace}{backspace}{backspace}',
			);
			await userEvent.click(headingEl);
		});

		const DOBUserField = container.querySelector(
			'#date\\-of\\ birth\\ \\(yyyy\\-mm\\-dd\\)\\-0',
		) as Element;

		expect(DOBUserField).toHaveValue('');
		await userEvent.type(DOBUserField, '02-26');
		await userEvent.click(headingEl);
		expect(DOBUserField).toHaveValue('02-26');
	});

	it('should not render fields if customFields is not present', () => {
		renderWithEnv(<CustomFieldsContainer />, {
			initialState: {
				...initialStateForSelectMultiDate,
				bookings: {
					...initialStateForSelectMultiDate.bookings,
					'9379': {
						...initialStateForSelectMultiDate.bookings['9379'],
						userFields: null,
					},
				},
			},
			initialRoute: {
				pathname: '/book/[id]/[...slug]',
				query: {
					id: '9379',
					slug: ['select'],
				},
			},
		});

		expect(screen.getByText('No user fields present!')).toBeInTheDocument();
	});

	it('should force validate if the prop is passed as true', () => {
		const { container } = renderWithEnv(
			<CustomFieldsContainer forceValidate />,
			{
				initialState: initialStateForSelectMultiDate,
				initialRoute: {
					pathname: '/book/[id]/[...slug]',
					query: {
						id: '9379',
						slug: ['select'],
					},
				},
			},
		);

		expect(
			container.querySelector('[data-qa-marker="full-name-input-box"]'),
		).toHaveValue('Manas Kumar');
		expect(
			screen.getByText('Add a valid mobile number'),
		).toBeInTheDocument();
		expect(screen.queryAllByText('Add a valid email ID')).not.toBeNull();
		expect(screen.getByText('This field is required')).toBeInTheDocument();
	});

	it('should autofill values from userStore from mount methods', () => {
		const { container } = renderWithEnv(<CustomFieldsContainer />, {
			initialState: initialStateForSelect,
			initialRoute: {
				pathname: '/book/[id]/[...slug]',
				query: {
					id: '9379',
					slug: ['select'],
				},
			},
		});

		expect(
			container.querySelector('[data-qa-marker="full-name-input-box"]'),
		).toHaveValue('Manas Kumar');
		expect(
			container.querySelector('[data-qa-marker="email-input-box"]'),
		).toHaveValue('manas.kumar@headout.com');
		expect(
			container.querySelector(
				'[data-qa-marker="confirm-email-input-box"]',
			),
		).toHaveValue('manas.kumar@headout.com');
	});

	it('should autofill values from userStore for combos', () => {
		const { container } = renderWithEnv(<CustomFieldsContainer />, {
			initialState: {
				...comboBookingStore,
				user: initialStateForSelect.user,
			},
			initialRoute: {
				pathname: '/book/[id]/[...slug]',
				query: {
					'date.22195': '2024-02-18',
					variantId: '34449',
					'date.17458': '2024-02-14',
					'time.17458': '16:00:00',
					'pax.adult.17458': '1',
					'pax.discounted_tickets.17458': '0',
					'pax.eur_student.17458': '0',
					'pax.senior.17458': '0',
					'pax.child.17458': '0',
					'time.22195': '14:55:00',
					'pax.adult.22195': '1',
					'pax.disabled_person.22195': '0',
					'pax.senior.22195': '0',
					'pax.student.22195': '0',
					'pax.unemployed.22195': '0',
					'pax.child.22195': '0',
					id: '18020',
					slug: ['checkout'],
				},
			},
		});

		expect(
			container.querySelector('[data-qa-marker="full-name-input-box"]'),
		).toHaveValue('Manas Kumar');
		expect(
			container.querySelector('[data-qa-marker="email-input-box"]'),
		).toHaveValue('manas.kumar@headout.com');
		expect(
			container.querySelector(
				'[data-qa-marker="confirm-email-input-box"]',
			),
		).toHaveValue('manas.kumar@headout.com');
	});
});
