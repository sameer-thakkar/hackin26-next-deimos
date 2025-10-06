import { useEffect, useState } from 'react';

export const useResizeObserver = (ref: React.RefObject<HTMLElement>) => {
	const [contentHeight, setContentHeight] = useState<number | null>(null);

	useEffect(() => {
		if (!ref.current) return;

		const resizeObserver = new ResizeObserver(entries => {
			for (const entry of entries) {
				setContentHeight(entry.contentRect.height);
			}
		});

		resizeObserver.observe(ref.current);
		return () => resizeObserver.disconnect();
	}, [ref]);

	return contentHeight;
};

export const useResizeObserverForElement = (element: Element | null) => {
	const [contentHeight, setContentHeight] = useState<number | null>(null);

	useEffect(() => {
		if (!element) return;

		const resizeObserver = new ResizeObserver(entries => {
			for (const entry of entries) {
				setContentHeight(entry.contentRect.height);
			}
		});

		resizeObserver.observe(element);
		return () => resizeObserver.disconnect();
	}, [element]);

	return contentHeight;
};
