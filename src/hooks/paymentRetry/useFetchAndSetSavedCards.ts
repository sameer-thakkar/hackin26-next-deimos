import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import { getLanguages, getUser } from 'Utils/stateUtils';

import { fetchSavedCards } from 'Thunks/paymentGateway';

export const useFetchAndSetSavedCards = () => {
	const dispatch = useDispatch();
	const lang = useSelector(getLanguages);
	const user = useSelector(getUser);

	useEffect(() => {
		dispatch(
			fetchSavedCards({
				lang: lang ?? 'en',
				skipApiCall: !user,
			}),
		);
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [user]);
};
