import { useEffect, useRef } from 'react';

import { debounce } from 'Utils/gen';

export const useScrollIntoView = (callback, options) => {
	const elRef = useRef(null);

	useEffect(() => {
		if (!callback || !elRef.current) return;
		if (typeof window.IntersectionObserver === 'undefined') return;

		let hasFiredOnce = false;
		const observer = new IntersectionObserver(
			debounce(([entry]) => {
				if (entry.isIntersecting && !hasFiredOnce) {
					hasFiredOnce = true;
					callback(elRef);
					observer.unobserve(entry.target);
				}
			}, 300),
			options,
		);
		observer.observe(elRef.current);

		return () => observer.disconnect();
	}, []);

	return elRef;
};
