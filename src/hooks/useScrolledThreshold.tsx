import { useEffect, useState } from 'react';

const useScrolledThreshold = (threshold: number = 100): boolean => {
	const [scrolled, setScrolled] = useState<boolean>(false);

	useEffect(() => {
		const handleScroll = () => {
			setScrolled(window.scrollY > threshold);
		};

		window.addEventListener('scroll', handleScroll, { passive: true });
		handleScroll();

		return () => {
			window.removeEventListener('scroll', handleScroll);
		};
	}, [threshold]);

	return scrolled;
};

export { useScrolledThreshold };
