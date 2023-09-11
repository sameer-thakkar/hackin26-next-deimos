import { useLayoutEffect, useState } from 'react';

export const useDelay = (delay = 0) => {
	const [startAnimation, setAnimationStart] = useState(false);

	useLayoutEffect(() => {
		setTimeout(() => setAnimationStart(true), delay);
		// eslint-disable-next-line react-hooks/exhaustive-deps -- Not required
	}, []);

	return startAnimation;
};
