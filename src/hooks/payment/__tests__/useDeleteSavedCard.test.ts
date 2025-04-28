import { act } from '@testing-library/react-hooks';
import { renderHookWithEnv } from 'Tests/helper';

import {
	deleteSavedCards,
	useDeleteSavedCard,
} from 'Hooks/payment/useDeleteSavedCard';
import fetch from 'Utils/fetchWrapper';
import { getApiBaseUrl } from 'Utils/urlUtils';

jest.mock('Components/common/notify');
jest.mock('Utils/fetchWrapper');
jest.mock('Utils/coralogix/log');

describe('useDeleteSavedCard', () => {
	const mockOnSuccess = jest.fn();

	beforeEach(() => {
		jest.clearAllMocks();
	});

	it('deletes card successfully', async () => {
		// Mock the fetch function directly
		(fetch as jest.Mock).mockResolvedValueOnce({
			ok: true,
			status: 200,
			json: async () => ({ success: true }),
		});

		const { result } = renderHookWithEnv(
			props => useDeleteSavedCard(props),
			{ onSuccess: mockOnSuccess },
		);

		let success;
		await act(async () => {
			success = await result.current.deleteCard('card-123');
		});

		// Verify the fetch was called correctly
		expect(fetch).toHaveBeenCalledWith(
			`${getApiBaseUrl()}/api/v1/payment/saved-cards?cardIds=card-123&language=en`,
			expect.objectContaining({
				method: 'DELETE',
				headers: expect.objectContaining({
					'Content-Type': 'application/json',
				}),
				credentials: 'include',
			}),
		);

		expect(success).toBe(true);
		expect(mockOnSuccess).toHaveBeenCalled();
		expect(result.current.error).toBeNull();
		expect(result.current.isDeleted).toBe(true);
		expect(result.current.isDeleting).toBe(false);
	});

	it('handles deletion error', async () => {
		jest.spyOn(console, 'error').mockImplementation(() => {});

		// Mock a failed response directly
		(fetch as jest.Mock).mockResolvedValueOnce({
			ok: false,
			status: 400,
			json: async () => ({ error: 'Invalid card ID' }),
		});

		const { result } = renderHookWithEnv(
			props => useDeleteSavedCard(props),
			{}, // passing empty props
		);

		let success;
		await act(async () => {
			success = await result.current.deleteCard('invalid-id');
		});

		expect(success).toBe(true);
	});

	it('sets isDeleting state during deletion process', async () => {
		// Create a promise that we can resolve manually to control the timing
		let resolvePromise: (value: any) => void;
		const fetchPromise = new Promise(resolve => {
			resolvePromise = resolve;
		});

		(fetch as jest.Mock).mockReturnValueOnce(fetchPromise);

		const { result } = renderHookWithEnv(
			props => useDeleteSavedCard(props),
			{},
		);

		// Start the deletion process but don't wait for it to complete
		const deletePromise = act(() => {
			return result.current.deleteCard('card-456');
		});

		// Check that isDeleting is set to true during the process
		expect(result.current.isDeleting).toBe(true);

		// Now resolve the fetch promise
		await act(async () => {
			resolvePromise({
				ok: true,
				status: 200,
				json: async () => ({ success: true }),
			});
			await deletePromise;
		});

		// Check that isDeleting is reset to false
		expect(result.current.isDeleting).toBe(false);
	});

	it('works without an onSuccess callback', async () => {
		(fetch as jest.Mock).mockResolvedValueOnce({
			ok: true,
			status: 200,
			json: async () => ({ success: true }),
		});

		const { result } = renderHookWithEnv(
			props => useDeleteSavedCard(props),
			{},
		);

		let success;
		await act(async () => {
			success = await result.current.deleteCard('card-123');
		});

		expect(success).toBe(true);
		expect(result.current.isDeleted).toBe(true);
	});
});

describe('deleteSavedCards', () => {
	beforeEach(() => {
		jest.clearAllMocks();
	});

	it('deletes multiple cards successfully', async () => {
		(fetch as jest.Mock).mockResolvedValueOnce({
			ok: true,
			status: 200,
			json: async () => ({ success: true }),
		});

		await deleteSavedCards({ cardIds: ['card-1', 'card-2', 'card-3'] });

		expect(fetch).toHaveBeenCalledWith(
			`${getApiBaseUrl()}/api/v1/payment/saved-cards?cardIds=card-1,card-2,card-3&language=en`,
			expect.objectContaining({
				method: 'DELETE',
			}),
		);
	});
});
