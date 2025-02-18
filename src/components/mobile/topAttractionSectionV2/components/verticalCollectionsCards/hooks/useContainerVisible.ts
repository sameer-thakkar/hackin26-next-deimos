import { useEffect, useState } from 'react';

export const useContainerVisible = (
	containerRef: React.RefObject<HTMLDivElement>,
	threshold: number = 0.4,
) => {
	const [areCardsVisible, setAreCardsVisible] = useState(false);

	useEffect(() => {
		if (!containerRef.current) return;

		const observer = new IntersectionObserver(
			entries => {
				entries.forEach(entry => {
					if (entry.isIntersecting) {
						setAreCardsVisible(true);
						observer.disconnect();
					}
				});
			},
			{
				threshold,
			},
		);

		observer.observe(containerRef.current);

		return () => {
			observer.disconnect();
		};
	}, [containerRef]);

	return areCardsVisible;
};
