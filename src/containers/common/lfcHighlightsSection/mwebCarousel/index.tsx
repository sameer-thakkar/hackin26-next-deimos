import type { ReactElement, ReactNode } from 'react';
import { Children, cloneElement, useEffect, useRef, useState } from 'react';

import { StyledMwebCarousel } from './styles';

const MwebCarousel = ({ children }: { children: ReactNode }) => {
	const [currentIndex, setCurrentIndex] = useState<number>(0);
	const carouselRef = useRef<HTMLDivElement>(null);

	useEffect(() => {
		if (!carouselRef.current || typeof window === 'undefined') return;

		const options = {
			root: carouselRef.current,
			rootMargin: '0px',
			threshold: 0.8,
		};

		const observer = new IntersectionObserver((entries: any[]) => {
			entries.forEach(entry => {
				if (entry.isIntersecting) {
					const newIndex = Array.from(
						entry.target.parentNode?.children,
					).indexOf(entry.target);
					setCurrentIndex(newIndex);
				}
			});
		}, options);

		const items = carouselRef.current.querySelectorAll('.carousel-card');

		items.forEach(item => {
			observer.observe(item);
		});

		return () => {
			items.forEach(item => {
				observer.unobserve(item);
			});
		};
	}, []);
	const addPropsToChild = (child: ReactElement, index: number) => {
		return cloneElement(child, {
			...child.props,
			isIntersecting: index === currentIndex,
			scrolledPast: index < currentIndex,
		});
	};
	return (
		<StyledMwebCarousel ref={carouselRef}>
			{Children.map(children as ReactElement, addPropsToChild)}
		</StyledMwebCarousel>
	);
};

export default MwebCarousel;
