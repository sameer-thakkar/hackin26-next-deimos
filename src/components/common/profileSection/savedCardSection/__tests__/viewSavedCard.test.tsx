import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithEnv } from 'Tests/helper';

import { ViewSavedCard } from 'Components/common/profileSection/savedCardSection/viewSavedCard';

import { useGetSavedCards } from 'Hooks/payment/useGetSavedCards';

import { mockSavedCards } from 'Constants/mocks/booking';

jest.mock('Hooks/payment/useGetSavedCards');

describe('ViewSavedCard', () => {
	it('shows saved cards count when cards exist', () => {
		(useGetSavedCards as jest.Mock).mockReturnValue({
			savedCards: [{ id: 'card1' }, { id: 'card2' }],
			isLoading: false,
			error: null,
			noSavedCards: false,
		});
		renderWithEnv(<ViewSavedCard />);
		expect(screen.getByText('2')).toBeInTheDocument();
	});

	it('expands card list when clicked', async () => {
		(useGetSavedCards as jest.Mock).mockReturnValue({
			savedCards: mockSavedCards,
			isLoading: false,
			error: null,
			noSavedCards: false,
		});
		const { container } = renderWithEnv(<ViewSavedCard />);

		const header = screen.getByLabelText('Open');
		await userEvent.click(header);
		expect(screen.getByLabelText('Close')).toBeInTheDocument();
		screen.logTestingPlaygroundURL();

		expect(
			container.querySelector(
				'[data-qa-marker="saved-cards-list-container"]',
			),
		);
	});

	it('shows loading state when isLoading is true', async () => {
		(useGetSavedCards as jest.Mock).mockReturnValue({
			savedCards: [],
			isLoading: true,
			error: null,
			noSavedCards: false,
		});
		const { container } = renderWithEnv(<ViewSavedCard />);
		const header = screen.getByLabelText('Open');
		await userEvent.click(header);

		expect(
			container.querySelector(
				'[data-qa-marker="saved-card-list-loading-indicator"]',
			),
		);
	});

	it('shows empty state when noSavedCards is true', async () => {
		(useGetSavedCards as jest.Mock).mockReturnValue({
			savedCards: [],
			isLoading: false,
			error: null,
			noSavedCards: true,
		});
		renderWithEnv(<ViewSavedCard />);
		const header = screen.getByLabelText('Open');
		await userEvent.click(header);

		expect(screen.getByRole('img', { name: /card/i })).toBeInTheDocument();
		expect(
			screen.getByText('Your saved cards will appear here'),
		).toBeInTheDocument();
		expect(
			screen.getByText(
				'You can securely save your card details during checkout for future payments.',
			),
		).toBeInTheDocument();
	});
});
