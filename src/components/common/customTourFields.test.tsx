import { fireEvent, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithEnv } from 'Tests/helper';

import { getBooking, getPricing } from 'Utils/stateUtils';

import { paxTypesEnglishMock } from 'Constants/mocks/api/paxTypes';
import { comboBookingStore } from 'Constants/mocks/comboBookingStore';

import CustomTourFields from './customTourFields';

describe('customTourFields', () => {
	it('should render the component successfully', async () => {
		const booking = getBooking(comboBookingStore, '18020');
		const pricing = getPricing(comboBookingStore, '18020');
		const setUserDetails = jest.fn();

		const { container } = renderWithEnv(
			<CustomTourFields
				booking={booking}
				pricing={pricing}
				setUserDetails={setUserDetails}
				tourId='17458'
				forceValidate={false}
				paxTypes={paxTypesEnglishMock}
			/>,
		);

		const passportInputTag = container.querySelector(
			'#passport-id-0',
		) as Element;
		const personTypeDropdown = container.querySelector(
			'#react-select-2-input',
		) as Element;
		expect(screen.getByText('Passport id')).toBeInTheDocument();
		expect(passportInputTag).toBeInTheDocument();
		expect(passportInputTag).toHaveValue('');
		expect(screen.getByText('Person type')).toBeInTheDocument();
		expect(
			screen.getByText('Search or pick your option'),
		).toBeInTheDocument();
		expect(personTypeDropdown).toBeInTheDocument();
		expect(
			screen.queryByText('Adult (14-64 Years)'),
		).not.toBeInTheDocument();

		await userEvent.type(passportInputTag, 'IND-1');
		expect(passportInputTag).toHaveValue('IND-1');

		await userEvent.click(personTypeDropdown);

		expect(screen.getByText('Adult (14-64 Years)')).toBeInTheDocument();
		expect(screen.getByText('Child (0-13 Years)')).toBeInTheDocument();
		expect(
			screen.getByText('Student (EU 14-30 Years)'),
		).toBeInTheDocument();
		expect(screen.getByText('Senior (Above 65 Years)')).toBeInTheDocument();
		expect(screen.getByText('Person With Disability')).toBeInTheDocument();
		expect(screen.getByText('Discounted Tickets')).toBeInTheDocument();

		fireEvent.change(personTypeDropdown, {
			target: { value: 'Adult' },
		});

		expect(screen.getByText('Adult (14-64 Years)')).toBeInTheDocument();
		expect(
			screen.queryByText('Child (0-13 Years)'),
		).not.toBeInTheDocument();
	});

	it('should not render userFields at root level', () => {
		comboBookingStore.bookings[18020].comboSelections[17458].tourUserFields =
			null as any;

		const booking = getBooking(comboBookingStore, '18020');
		const pricing = getPricing(comboBookingStore, '18020');
		const setUserDetails = jest.fn();

		renderWithEnv(
			<CustomTourFields
				booking={booking}
				pricing={pricing}
				setUserDetails={setUserDetails}
				tourId='17458'
				forceValidate={false}
				paxTypes={paxTypesEnglishMock}
			/>,
		);

		expect(
			screen.queryByText('Search or pick your option'),
		).not.toBeInTheDocument();
	});

	it('should not render userFields at guest level', () => {
		comboBookingStore.bookings[18020].comboSelections[17458].tourUserFields =
			[];

		const booking = getBooking(comboBookingStore, '18020');
		const pricing = getPricing(comboBookingStore, '18020');
		const setUserDetails = jest.fn();

		renderWithEnv(
			<CustomTourFields
				booking={booking}
				pricing={pricing}
				setUserDetails={setUserDetails}
				tourId='17458'
				forceValidate={false}
				paxTypes={paxTypesEnglishMock}
			/>,
		);

		expect(
			screen.queryByText('Search or pick your option'),
		).not.toBeInTheDocument();
	});
});
