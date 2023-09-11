import { useEffect, useState } from 'react';

export const useHasScrolled = (el: HTMLElement) => {
	const [hasScrolled, setHasScrolled] = useState(false);

	const callback = () => {
		const scrollTop = window.scrollY || document.documentElement.scrollTop;

		setHasScrolled(scrollTop > 0);
	};

	useEffect(() => {
		if (typeof window !== 'undefined') {
			window.addEventListener('scroll', callback);
		}

		return () => window.removeEventListener('scroll', callback);
	}, [el]);

	return hasScrolled;
};
