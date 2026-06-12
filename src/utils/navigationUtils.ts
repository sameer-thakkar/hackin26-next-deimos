import Router from 'next/router';

/**
 * Open a link either with client-side navigation (mobile) or in a new tab (desktop).
 * On mobile we use `router.push` for smooth SPA navigation without a full page reload.
 */
export const openLink = (href: string, isMobile: boolean) => {
	if (!href) return;
	if (typeof window === 'undefined') return;
	if (isMobile) {
		Router.push(href);
	} else {
		window.open(href, '_blank');
	}
};
