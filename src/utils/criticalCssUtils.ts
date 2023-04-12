/* eslint-disable import/extensions */
/* eslint-disable import/no-unresolved */
// @ts-expect-error TS(2307): Cannot find module '!!raw-loader!../../public/stat... Remove this comment to see the full error message
import desktopBookingCriticalCSS from '!!raw-loader!../../public/static/css/critical/booking-desktop-critical-styles.css';
// @ts-expect-error TS(2307): Cannot find module '!!raw-loader!../../public/stat... Remove this comment to see the full error message
import mobileBookingCriticalCSS from '!!raw-loader!../../public/static/css/critical/booking-mobile-critical-styles.css';
// @ts-expect-error TS(2307): Cannot find module '!!raw-loader!../../public/stat... Remove this comment to see the full error message
import desktopCategoryCriticalCSS from '!!raw-loader!../../public/static/css/critical/category-desktop-critical-styles.css';
// @ts-expect-error TS(2307): Cannot find module '!!raw-loader!../../public/stat... Remove this comment to see the full error message
import mobileCategoryCriticalCSS from '!!raw-loader!../../public/static/css/critical/category-mobile-critical-styles.css';
// @ts-expect-error TS(2307): Cannot find module '!!raw-loader!../../public/stat... Remove this comment to see the full error message
import desktopCityCriticalCSS from '!!raw-loader!../../public/static/css/critical/city-desktop-critical-styles.css';
// @ts-expect-error TS(2307): Cannot find module '!!raw-loader!../../public/stat... Remove this comment to see the full error message
import mobileCityCriticalCSS from '!!raw-loader!../../public/static/css/critical/city-mobile-critical-styles.css';
// @ts-expect-error TS(2307): Cannot find module '!!raw-loader!../../public/stat... Remove this comment to see the full error message
import desktopCollectionsCriticalCSS from '!!raw-loader!../../public/static/css/critical/collections-desktop-critical-styles.css';
// @ts-expect-error TS(2307): Cannot find module '!!raw-loader!../../public/stat... Remove this comment to see the full error message
import mobileCollectionsCriticalCSS from '!!raw-loader!../../public/static/css/critical/collections-mobile-critical-styles.css';
// @ts-expect-error TS(2307): Cannot find module '!!raw-loader!../../public/stat... Remove this comment to see the full error message
import desktopExperienceCriticalCSS from '!!raw-loader!../../public/static/css/critical/experience-desktop-critical-styles.css';
// @ts-expect-error TS(2307): Cannot find module '!!raw-loader!../../public/stat... Remove this comment to see the full error message
import mobileExperienceCriticalCSS from '!!raw-loader!../../public/static/css/critical/experience-mobile-critical-styles.css';
// @ts-expect-error TS(2307): Cannot find module '!!raw-loader!../../public/stat... Remove this comment to see the full error message
import desktopHomepageCriticalCSS from '!!raw-loader!../../public/static/css/critical/homepage-desktop-critical-styles.css';
// @ts-expect-error TS(2307): Cannot find module '!!raw-loader!../../public/stat... Remove this comment to see the full error message
import mobileHomepageCriticalCSS from '!!raw-loader!../../public/static/css/critical/homepage-mobile-critical-styles.css';
// @ts-expect-error TS(2307): Cannot find module '!!raw-loader!../../public/stat... Remove this comment to see the full error message
import desktopSubCategoryCriticalCSS from '!!raw-loader!../../public/static/css/critical/sub-category-desktop-critical-styles.css';
// @ts-expect-error TS(2307): Cannot find module '!!raw-loader!../../public/stat... Remove this comment to see the full error message
import mobileSubCategoryCriticalCSS from '!!raw-loader!../../public/static/css/critical/sub-category-mobile-critical-styles.css';
import { parseCookies, setCookie } from 'nookies';

import { COOKIE, TIME } from 'Constants/constants';

const criticalCSSEnabledPaths = [
	'/[lang]/collection/[id]',
	'/[lang]/cities/[city]',
	'/[lang]/category/[id]',
	'/[lang]/subcategory/[id]',
	'/',
	'/[lang]/tour/[id]',
	'/book/[id]/[...slug]',
];

export const loadCSSAsynchronously = (url: any, appendAfter: any) => {
	var fullCSSLink = document.createElement('link');
	fullCSSLink.rel = 'preload';
	fullCSSLink.as = 'style';
	fullCSSLink.type = 'text/css';
	fullCSSLink.onload = function () {
		(this as any).rel = 'stylesheet';
		(this as any).removeAttribute('onload');
	};
	fullCSSLink.href = url;

	if (appendAfter)
		appendAfter.parentNode.insertBefore(
			fullCSSLink,
			appendAfter.nextSibling,
		);
	else {
		let head = document.querySelector('head');
		// @ts-expect-error TS(2531): Object is possibly 'null'.
		head.appendChild(fullCSSLink);
	}
};

export const isCriticalEnabledPath = (pathname: any) =>
	criticalCSSEnabledPaths.includes(pathname);

export const isCriticalPath = (ctx: any) => {
	const req = ctx.req,
		cookieValue = parseCookies({ req })[COOKIE.CRITICAL_CSS];
	return cookieValue == undefined || cookieValue === 'false';
};

export const getCriticalCSSFileForPath = (pathname: any) => {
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

export const initCriticalPath = (res: any, value: any) => {
	setCookie({ res }, COOKIE.CRITICAL_CSS, value ?? 'false', {
		maxAge: TIME.SECONDS_IN_DAY,
		path: '/',
	});
};
