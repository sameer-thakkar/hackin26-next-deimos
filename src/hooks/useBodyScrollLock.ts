import { useEffect } from 'react';

export const useBodyScrollLock = (lockScroll: boolean = false) => {
	const toggleBodyOverflow = (disableOverflow: boolean) => {
		if (typeof window !== 'undefined' && window.document) {
			if (disableOverflow) {
				document.body.style.touchAction = 'none';
			}

			if (!disableOverflow) {
				document.body.style.touchAction = '';
			}
		}
	};

	useEffect(() => {
		toggleBodyOverflow(lockScroll);

		return () => toggleBodyOverflow(false);
	}, [lockScroll]);
};
