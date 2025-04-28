import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithEnv } from 'Tests/helper';

import { useDeleteSavedCard } from 'Hooks/payment/useDeleteSavedCard';
import { useGetSavedCards } from 'Hooks/payment/useGetSavedCards';

import { mockSavedCards } from 'Constants/mocks/booking';

import { SavedCardsList } from '../savedCardsList';

// Mock the hooks
jest.mock('Hooks/payment/useGetSavedCards');
jest.mock('Hooks/payment/useDeleteSavedCard');

describe('SavedCardsList', () => {
	beforeEach(() => {
		(useGetSavedCards as jest.Mock).mockReturnValue({
			savedCards: mockSavedCards,
			isLoading: false,
			error: null,
			noSavedCards: false,
		});

		(useDeleteSavedCard as jest.Mock).mockReturnValue({
			deleteCard: jest.fn(),
			isDeleting: false,
			error: null,
		});
	});

	it('renders list of saved cards', () => {
		renderWithEnv(<SavedCardsList />);

		expect(screen.getByText('DSB Credit Card')).toBeInTheDocument();
		expect(screen.getByText('HDFC Credit Card')).toBeInTheDocument();
		expect(screen.getByText('XX 4242 • 02/28')).toBeInTheDocument();
		expect(screen.getByText('XX 4242 • 02/29')).toBeInTheDocument();
	});

	it('opens delete modal when delete icon is clicked', async () => {
		renderWithEnv(<SavedCardsList />);

		const deleteButtons = screen.getAllByLabelText('Delete');
		await userEvent.click(deleteButtons[0]);

		expect(
			screen.getByRole('img', { name: 'trash-icon' }),
		).toBeInTheDocument();
		expect(
			screen.getByText('Are you sure you want to remove this card?'),
		).toBeInTheDocument();
		expect(
			screen.getByText(
				"This will remove your card (ending in 4242) from the saved payment methods. You'll need to re-enter your card details for future payments.",
			),
		).toBeInTheDocument();
		expect(
			screen.getByRole('button', { name: 'Cancel' }),
		).toBeInTheDocument();
		expect(
			screen.getByRole('button', { name: 'Remove' }),
		).toBeInTheDocument();
	});

	it('calls deleteCard when deletion is confirmed', async () => {
		const mockDeleteCard = jest.fn().mockResolvedValue(true);
		(useDeleteSavedCard as jest.Mock).mockReturnValue({
			deleteCard: mockDeleteCard,
			isDeleting: false,
			error: null,
		});

		renderWithEnv(<SavedCardsList />);

		const deleteButtons = screen.getAllByLabelText('Delete');
		await userEvent.click(deleteButtons[0]);

		const confirmButton = screen.getByText('Remove');
		await userEvent.click(confirmButton);

		await waitFor(() => {
			expect(mockDeleteCard).toHaveBeenCalledWith(
				'01H8X840Y1N72W8A1234567890',
			);
		});
	});
});
