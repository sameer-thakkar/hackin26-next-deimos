import { useLayoutEffect, useState } from 'react';

export const useDelay = (delay = 0) => {
	const [startAnimation, setAnimationStart] = useState(false);

	useLayoutEffect(() => {
		const timeoutInstance = setTimeout(
			() => setAnimationStart(true),
			delay,
		);

		return () => clearTimeout(timeoutInstance);
		// eslint-disable-next-line react-hooks/exhaustive-deps -- Not required
	}, []);

	return startAnimation;
};
