import { useCallback, useEffect, useState } from 'react';
import { useAtomValue, useSetAtom } from 'jotai';
import nookies from 'nookies';

import { currencyAtom } from 'State/atoms/currency';
import { userAtom } from 'State/atoms/user';
import type { TCurrency } from 'Api/currency';

import { fetchUserDetails } from '../api/user';

export const useFetchUser = () => {
	const currentCurrency = useAtomValue(currencyAtom) as TCurrency;

	const setUserAtom = useSetAtom(userAtom);

	const [isFetching, setIsFetching] = useState(false);

	const getUser = useCallback(async () => {
		setIsFetching(true);
		const data = await fetchUserDetails({
			cookies: nookies.get(),
			currencyCode: currentCurrency?.code,
		});
		if (data) {
			setUserAtom(data);
		}
		setIsFetching(false);
	}, [currentCurrency?.code, setUserAtom]);

	useEffect(() => {
		getUser();
	}, []);

	return { isFetchingUser: isFetching };
};
