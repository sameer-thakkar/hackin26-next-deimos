import { useEffect, useState } from 'react';

export const useElementPresence = (selector: string) => {
	const [exists, setExists] = useState(false);
	const [element, setElement] = useState<Element | null>(null);

	useEffect(() => {
		setExists(!!document.querySelector(selector));

		const observer = new MutationObserver(() => {
			const element = document.querySelector(selector);

			setExists(!!element);
			setElement(element);
		});

		observer.observe(document.body, { childList: true, subtree: true });

		return () => observer.disconnect();
	}, [selector]);

	return { exists, element };
};
