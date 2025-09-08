import { useEffect, useState } from 'react';

import { Box } from '@headout/eevee';

interface SlideInContainerProps {
	children: React.ReactNode;
	shouldShow: boolean;
	containerClassName?: string;
	containerHiddenClassName?: string;
}

export const SlideInContainer = ({
	children,
	shouldShow,
	containerClassName,
	containerHiddenClassName,
}: SlideInContainerProps) => {
	const [isVisible, setIsVisible] = useState(false);

	useEffect(() => {
		if (shouldShow) {
			// Small delay to ensure smooth animation
			const timer = setTimeout(() => {
				setIsVisible(true);
			}, 100);

			return () => clearTimeout(timer);
		} else {
			setIsVisible(false);
		}
	}, [shouldShow]);

	if (!shouldShow) {
		return null;
	}

	return (
		<Box
			className={`${containerClassName} ${
				!isVisible ? containerHiddenClassName : ''
			}`}
		>
			{children}
		</Box>
	);
};
