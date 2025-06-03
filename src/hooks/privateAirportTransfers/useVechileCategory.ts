import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';

import { notify } from 'Components/common/notify';

import { capitalizeFirstLetter } from 'Utils/stringUtils';
import { getApiBaseUrl } from 'Utils/urlUtils';

export const useVehicleCategory = (onError?: () => void) => {
	const { query } = useRouter();
	const quoteId = query?.airportTransferQuoteId;

	const [vehicleCategory, setVehicleCategory] = useState('');

	useEffect(() => {
		if (!quoteId || vehicleCategory) {
			return;
		}

		const url = `${getApiBaseUrl()}/api/v1/airport-transfers/quote/${quoteId}`;

		fetch(url)
			.then(r => r.json())
			.then(data => {
				if (data.error) {
					notify.show(
						data.error.localisedMessage || data.error.message,
						'error',
					);

					onError?.();

					return;
				}
				setVehicleCategory(data.quotes[0]?.vehicle?.vehicleCategory);
			})
			.catch((error: { localisedMessage: string; message: string }) => {
				notify.show(error.localisedMessage || error.message, 'error');

				onError?.();
			});
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [quoteId, vehicleCategory]);

	const vehicleName = capitalizeFirstLetter(
		vehicleCategory?.split('_').join(' '),
	);

	return vehicleName;
};
