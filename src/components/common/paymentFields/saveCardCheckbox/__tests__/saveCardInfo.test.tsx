import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMockStore, renderWithEnv } from 'Tests/helper';

import { SaveCardCheckbox } from '../saveCardCheckbox';

const mockStore = createMockStore;

describe('SaveCardCheckbox', () => {
	let store: any;

	beforeEach(() => {
		store = mockStore({
			user: {
				user: { id: '123' },
			},
		});
		store.dispatch = jest.fn();
	});

	it('should open modal with details on desktop when "Know more" is clicked', async () => {
		renderWithEnv(
			<SaveCardCheckbox isCardNumberValid={true} isChecked={false} />,
			{
				store,
			},
		);
		const user = userEvent.setup();

		// Click "Know more" link
		await user.click(screen.getByRole('button', { name: /Know more/i }));

		// Verify modal content
		expect(
			screen.getByText('Securely save your card details'),
		).toBeInTheDocument();
		expect(screen.getByText('Safe & trusted')).toBeInTheDocument();
		expect(screen.getByText('Faster checkout')).toBeInTheDocument();

		expect(
			screen.getByText(
				'Your card details are encrypted and safely stored with industry-standard protection.',
			),
		).toBeInTheDocument();
		expect(
			screen.getByText(
				'You can easily remove saved cards at any time in your ‘Account’ settings on Headout.',
			),
		).toBeInTheDocument();

		expect(
			screen.getByRole('button', { name: 'Okay' }),
		).toBeInTheDocument();
	});

	it('should open swipesheet on mobile when "Know more" is clicked', async () => {
		renderWithEnv(
			<SaveCardCheckbox
				isCardNumberValid={true}
				isChecked={false}
				isMobile={true}
			/>,
			{
				store,
			},
		);
		const user = userEvent.setup();

		await user.click(screen.getByRole('button', { name: /Know more/i }));

		expect(
			screen.getByText('Securely save your card details'),
		).toBeInTheDocument();
		expect(screen.getByText('Safe & trusted')).toBeInTheDocument();
		expect(screen.getByText('Faster checkout')).toBeInTheDocument();

		expect(
			screen.getByText(
				'Your card details are encrypted and safely stored with industry-standard protection.',
			),
		).toBeInTheDocument();
		expect(
			screen.getByText(
				'You can easily remove saved cards at any time in your ‘Account’ settings on Headout.',
			),
		).toBeInTheDocument();

		expect(
			screen.getByRole('button', { name: 'Okay' }),
		).toBeInTheDocument();
	});
});
