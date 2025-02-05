import type { Dispatch, SetStateAction } from 'react';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';

import { removePageQuery } from 'Utils/urlUtils';

export const useLiveInventoryPopup = (): [
	boolean,
	Dispatch<SetStateAction<boolean>>,
] => {
	const { query } = useRouter();
	const [showLiveInventoryPopup, toggleLiveInventoryPopup] = useState(false);

	useEffect(() => {
		if (query?.showInventoryPopup) {
			removePageQuery('showInventoryPopup');
			toggleLiveInventoryPopup(true);
		}
	}, [query]);

	return [showLiveInventoryPopup, toggleLiveInventoryPopup];
};
