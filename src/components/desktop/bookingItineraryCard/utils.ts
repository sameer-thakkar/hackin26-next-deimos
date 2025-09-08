import { isHeadoutHost } from 'Utils/hostUtils';

export const scrollToSelectPageSection = ({
	elementSelector,
	host,
}: {
	elementSelector:
		| '.time-slot-section'
		| '#desktop-variant-selector'
		| '#desktop-filter-selector'
		| 'top'
		| null;
	host: string;
}) => {
	const element =
		elementSelector &&
		typeof window !== 'undefined' &&
		(document.querySelector(elementSelector) as HTMLElement);
	if (element) {
		window.scrollTo({
			top: element.offsetTop + (isHeadoutHost(host) ? 60 : 16),
			behavior: 'smooth',
		});
	} else {
		window.scrollTo({
			top: 0,
			behavior: 'smooth',
		});
	}
};
