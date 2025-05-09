import { useEffect, useState } from 'react';

export const useKeyboardOpen = () => {
	const [keyboardOpen, setKeyboardOpen] = useState(false);

	useEffect(() => {
		if (typeof window === 'undefined') return;

		const callback = () => {
			const isOpen =
				window.innerHeight > 0 &&
				(window.visualViewport?.height ?? window.innerHeight) <
					window.innerHeight * 0.7;

			setKeyboardOpen(isOpen);
		};

		window.visualViewport?.addEventListener('resize', callback);

		return () =>
			window.visualViewport?.removeEventListener('resize', callback);
	}, []);

	return keyboardOpen;
};
