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
				data: null,
			},
		});
		store.dispatch = jest.fn();
	});

	it('should render checkbox with label', () => {
		renderWithEnv(
			<SaveCardCheckbox isCardNumberValid={true} isChecked={false} />,
			{ store },
		);

		expect(
			screen.getByText(
				'Securely save your card details for future payments.',
			),
		).toBeInTheDocument();
		expect(
			screen.getByRole('button', { name: /Know more/i }),
		).toBeInTheDocument();
	});

	it('should open login modal when non-logged in user tries to check the box', async () => {
		renderWithEnv(
			<SaveCardCheckbox isCardNumberValid={true} isChecked={false} />,
			{ store },
		);
		const user = userEvent.setup();

		await user.click(screen.getByRole('checkbox'));

		// Verify all dispatched actions in order
		expect(store.dispatch).toHaveBeenNthCalledWith(1, {
			shouldHideEmailLogin: true,
			type: 'SET_SHOULD_HIDE_EMAIL_LOGIN',
		});
		expect(store.dispatch).toHaveBeenNthCalledWith(2, {
			isSaveCardFlowEnabled: true,
			type: 'ENABLED_SAVE_CARD_FLOW',
		});
		expect(store.dispatch).toHaveBeenNthCalledWith(3, {
			type: 'OPEN_LOGIN_MODAL',
		});
		expect(store.dispatch).toHaveBeenNthCalledWith(4, {
			saveCardCheckboxState: false,
			type: 'SET_SAVE_CARD_CHECKBOX_STATE',
		});
	});

	it('should toggle checkbox state for logged in user', async () => {
		store = mockStore({
			user: {
				user: { id: '123' },
			},
		});

		renderWithEnv(
			<SaveCardCheckbox isCardNumberValid={true} isChecked={false} />,
			{ store },
		);
		const user = userEvent.setup();

		await user.click(screen.getByRole('checkbox'));

		expect(store.dispatch).toHaveBeenCalledWith(
			expect.objectContaining({
				type: 'SET_SAVE_CARD_CHECKBOX_STATE',
				saveCardCheckboxState: true,
			}),
		);
	});
});
