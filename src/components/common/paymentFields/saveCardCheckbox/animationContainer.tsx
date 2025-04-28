import type { ReactNode } from 'react';
import { useEffect, useRef, useState } from 'react';

import { saveCardCheckboxRecipe } from './saveCardCheckboxRecipe';

export const CheckboxSectionAnimation = ({
	isCardNumberValid,
	children,
	styles,
}: {
	isCardNumberValid: boolean;
	children: ReactNode;
	styles?: string;
}) => {
	const [shouldRender, setShouldRender] = useState(false);
	const [isVisible, setIsVisible] = useState(false);
	const fadeInTimeoutRef = useRef<NodeJS.Timeout>();
	const fadeOutTimeoutRef = useRef<NodeJS.Timeout>();

	useEffect(() => {
		if (isCardNumberValid && !shouldRender) {
			setShouldRender(true);

			if (fadeOutTimeoutRef.current) {
				clearTimeout(fadeOutTimeoutRef.current);
				fadeOutTimeoutRef.current = undefined;
			}

			fadeInTimeoutRef.current = setTimeout(
				() => setIsVisible(true),
				100,
			);
		} else if (!isCardNumberValid && shouldRender) {
			setIsVisible(false);

			if (fadeInTimeoutRef.current) {
				clearTimeout(fadeInTimeoutRef.current);
				fadeInTimeoutRef.current = undefined;
			}

			fadeOutTimeoutRef.current = setTimeout(
				() => setShouldRender(false),
				300,
			);
		}
	}, [isCardNumberValid, shouldRender]);

	useEffect(() => {
		return () => {
			if (fadeInTimeoutRef.current) {
				clearTimeout(fadeInTimeoutRef.current);
			}
			if (fadeOutTimeoutRef.current) {
				clearTimeout(fadeOutTimeoutRef.current);
			}
		};
	}, []);

	if (!shouldRender) return null;

	return (
		<div
			className={`${saveCardCheckboxRecipe({ isVisible })} ${
				styles || ''
			}`}
		>
			{children}
		</div>
	);
};
