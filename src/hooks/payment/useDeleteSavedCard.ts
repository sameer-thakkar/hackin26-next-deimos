import { useState } from 'react';
import { useRouter } from 'next/router';

import { notify } from 'Components/common/notify';

import { trackEvent } from 'Utils/analytics';
import { sendException } from 'Utils/coralogix/log';
import { getApiLanguageParameter } from 'Utils/fetchUtils';
import fetch from 'Utils/fetchWrapper';
import { getApiBaseUrl } from 'Utils/urlUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { ANALYTICS_EVENTS } from 'Constants/analytics';
import { LOG_CATEGORIES } from 'Constants/constants';

interface UseDeleteSavedCardProps {
	onSuccess?: () => void;
}

export const useDeleteSavedCard = ({
	onSuccess,
}: UseDeleteSavedCardProps = {}) => {
	const intl = useIntlAdapter();
	const {
		query: { lang = 'en' },
	} = useRouter();
	const [isDeleting, setIsDeleting] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const [isDeleted, setIsDeleted] = useState(false);

	const deleteCard = async (cardId: string) => {
		try {
			setIsDeleting(true);
			setError(null);
			setIsDeleted(false);
			await deleteSavedCards({ cardIds: [cardId], lang: lang as string });

			trackEvent({
				eventName: ANALYTICS_EVENTS.SAVED_CARD.SAVED_CARD_DELETED,
			});
			setIsDeleted(true);

			if (onSuccess) {
				onSuccess();
			}
			return true;
		} catch (error) {
			const errorMessage =
				error instanceof Error && error.message
					? error.message
					: intl.t(
							'SAVED_CARDS.DELETE_SAVED_CARD.FAILED_TOAST_MESSAGE',
					  );

			setError(errorMessage);
			notify.show({
				text: errorMessage,
				type: 'error',
			});

			return false;
		} finally {
			setIsDeleting(false);
		}
	};

	return {
		isDeleting,
		deleteCard,
		error,
		isDeleted,
	};
};

/**
 * Deletes one or more saved payment cards
 * @param params - Object containing card IDs and language
 * @returns Promise resolving to the response
 */
interface DeleteSavedCardsParams {
	cardIds: string[];
	lang?: string;
}

export const deleteSavedCards = async ({
	cardIds,
	lang = 'en',
}: DeleteSavedCardsParams): Promise<Response> => {
	const langParam = getApiLanguageParameter(lang);

	const filteredCardIds = cardIds.filter(
		id => id && (typeof id === 'string' ? id.trim() !== '' : true),
	);
	const cardIdsAsString = filteredCardIds.join(',');
	const endpoint = `${getApiBaseUrl()}/api/v1/payment/saved-cards?cardIds=${cardIdsAsString}${langParam}`;
	try {
		const response = await fetch(endpoint, {
			method: 'DELETE',
			headers: {
				'Content-Type': 'application/json',
			},
			credentials: 'include',
		});

		return response;
	} catch (error) {
		let errorMessage = '';

		const errorData =
			error instanceof Response ? await error.json() : error;
		if (errorData?.localisedMessage) {
			errorMessage = errorData.localisedMessage;
		} else if (errorData?.error?.localisedMessage) {
			errorMessage = errorData.error.localisedMessage;
		}

		sendException({
			exception: `Saved cards API error - ${status}`,
			hint: {
				extra: {
					url: endpoint,
					message: errorMessage,
				},
			},
			title: 'Error deleting saved cards',
			category: LOG_CATEGORIES.API_ERROR,
			methodName: 'deleteSavedCards',
		});

		throw new Error(errorMessage);
	}
};
