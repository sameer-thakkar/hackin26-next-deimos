import React, { useEffect, useRef as useReactRef } from 'react';

interface OptionsTypes {
	root?: Element;
	rootMargin?: string;
	threshold: number;
}

export default function useOnScreen({
	ref,
	options,
	disconnectAfterOneIntersection = false,
}: {
	ref: React.MutableRefObject<any>;
	options?: OptionsTypes;
	disconnectAfterOneIntersection?: boolean;
}) {
	const [isIntersecting, setIntersecting] = React.useState(false);

	const optionsRef = useReactRef(options);
	optionsRef.current = options;

	useEffect(() => {
		const currentElement = ref?.current;
		if (!currentElement) return;

		const observer = new IntersectionObserver(([entry]) => {
			setIntersecting(entry.isIntersecting);
			if (entry.isIntersecting && disconnectAfterOneIntersection) {
				observer.disconnect();
			}
		}, optionsRef.current);

		observer.observe(currentElement);

		return () => {
			observer.disconnect();
		};
	}, [disconnectAfterOneIntersection, ref]);

	return isIntersecting;
}
