import { parseCookies, setCookie } from 'nookies';
import { COOKIE, TIME } from 'Constants/constants';

import mobileCollectionsCriticalCSS from '!!raw-loader!../../public/static/css/critical/collections-mobile-critical-styles.css';
import desktopCollectionsCriticalCSS from '!!raw-loader!../../public/static/css/critical/collections-desktop-critical-styles.css';
import desktopCityCriticalCSS from '!!raw-loader!../../public/static/css/critical/city-desktop-critical-styles.css';
import mobileCityCriticalCSS from '!!raw-loader!../../public/static/css/critical/city-mobile-critical-styles.css';
import mobileCategoryCriticalCSS from '!!raw-loader!../../public/static/css/critical/category-mobile-critical-styles.css';
import desktopCategoryCriticalCSS from '!!raw-loader!../../public/static/css/critical/category-desktop-critical-styles.css';
import mobileSubCategoryCriticalCSS from '!!raw-loader!../../public/static/css/critical/sub-category-mobile-critical-styles.css';
import desktopSubCategoryCriticalCSS from '!!raw-loader!../../public/static/css/critical/sub-category-desktop-critical-styles.css';
import mobileHomepageCriticalCSS from '!!raw-loader!../../public/static/css/critical/homepage-mobile-critical-styles.css';
import desktopHomepageCriticalCSS from '!!raw-loader!../../public/static/css/critical/homepage-desktop-critical-styles.css';
import mobileExperienceCriticalCSS from '!!raw-loader!../../public/static/css/critical/experience-mobile-critical-styles.css';
import desktopExperienceCriticalCSS from '!!raw-loader!../../public/static/css/critical/experience-desktop-critical-styles.css';
import mobileBookingCriticalCSS from '!!raw-loader!../../public/static/css/critical/booking-mobile-critical-styles.css';
import desktopBookingCriticalCSS from '!!raw-loader!../../public/static/css/critical/booking-desktop-critical-styles.css';

const criticalCSSEnabledPaths = [
	'/[lang]/collection/[id]',
	'/[lang]/cities/[city]',
	'/[lang]/category/[id]',
	'/[lang]/subcategory/[id]',
	'/',
	'/[lang]/tour/[id]',
	'/book/[id]/[...slug]',
];

export const loadCSSAsynchronously = (url, appendAfter) => {
	var fullCSSLink = document.createElement('link');
	fullCSSLink.rel = 'preload';
	fullCSSLink.as = 'style';
	fullCSSLink.type = 'text/css';
	fullCSSLink.onload = function () {
		this.rel = 'stylesheet';
		this.removeAttribute('onload');
	};
	fullCSSLink.href = url;

	if (appendAfter)
		appendAfter.parentNode.insertBefore(
			fullCSSLink,
			appendAfter.nextSibling,
		);
	else {
		let head = document.querySelector('head');
		head.appendChild(fullCSSLink);
	}
};

export const isCriticalEnabledPath = pathname =>
	criticalCSSEnabledPaths.includes(pathname);

export const isCriticalPath = ctx => {
	const req = ctx.req,
		cookieValue = parseCookies({ req })[COOKIE.CRITICAL_CSS];
	return cookieValue == undefined || cookieValue === 'false';
};

export const getCriticalCSSFileForPath = pathname => {
	let criticalCSSString = { mobile: '', desktop: '' };
	switch (pathname) {
		case '/[lang]/collection/[id]':
			criticalCSSString = {
				mobile: mobileCollectionsCriticalCSS,
				desktop: desktopCollectionsCriticalCSS,
			};
			break;
		case '/[lang]/cities/[city]':
			criticalCSSString = {
				mobile: mobileCityCriticalCSS,
				desktop: desktopCityCriticalCSS,
			};
			break;
		case '/[lang]/category/[id]':
			criticalCSSString = {
				mobile: mobileCategoryCriticalCSS,
				desktop: desktopCategoryCriticalCSS,
			};
			break;
		case '/[lang]/subcategory/[id]':
			criticalCSSString = {
				mobile: mobileSubCategoryCriticalCSS,
				desktop: desktopSubCategoryCriticalCSS,
			};
			break;
		case '/':
			criticalCSSString = {
				mobile: mobileHomepageCriticalCSS,
				desktop: desktopHomepageCriticalCSS,
			};
			break;
		case '/[lang]/tour/[id]':
			criticalCSSString = {
				mobile: mobileExperienceCriticalCSS,
				desktop: desktopExperienceCriticalCSS,
			};
			break;
		case '/book/[id]/[...slug]':
			criticalCSSString = {
				mobile: mobileBookingCriticalCSS,
				desktop: desktopBookingCriticalCSS,
			};
			break;
		default:
			break;
	}
	return criticalCSSString;
};

export const initCriticalPath = (res, value) => {
	setCookie({ res }, COOKIE.CRITICAL_CSS, value ?? 'false', {
		maxAge: TIME.SECONDS_IN_DAY,
		path: '/',
	});
};
