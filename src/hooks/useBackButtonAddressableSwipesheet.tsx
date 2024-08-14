import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';

import useDidUpdateEffect from './useDidUpdateEffect';

export const useBackButtonSwipeSheet = (
	initialState: boolean,
	name: string,
) => {
	const [isOpen, setIsOpen] = useState(initialState);
	const router = useRouter();

	useDidUpdateEffect(() => {
		router.replace(
			{
				pathname: router.pathname,
				query: { ...router.query, modal: isOpen ? name : undefined },
			},
			undefined,
			{ shallow: true },
		);
	}, [isOpen]);

	useEffect(() => {
		const handlePopState = (e: PopStateEvent) => {
			e.preventDefault();
			setIsOpen(false);
		};
		window.addEventListener('popstate', handlePopState);

		return () => {
			window.removeEventListener('popstate', handlePopState);
		};
	}, []);

	useDidUpdateEffect(() => {
		const { modal } = router.query;
		if (modal === name) {
			setIsOpen(true);
		} else {
			setIsOpen(false);
		}
	}, [router.query.modal]);

	return { isOpen, setIsOpen };
};
