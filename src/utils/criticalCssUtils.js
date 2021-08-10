import { parseCookies, setCookie } from 'nookies';
import { COOKIE, TIME } from 'Constants/constants';

const criticalCSSEnabledPaths = ['/[lang]/collection/[id]'];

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

export const isCriticalEnabledPath = pathname => {
	return criticalCSSEnabledPaths.includes(pathname);
};

export const isCriticalPath = (ctx, isServer) => {
	let req, cookieValue;
	if (isServer) req = ctx.req;
	else {
		req = ctx;
	}
	cookieValue = parseCookies({ req })[COOKIE.CRITICAL_CSS];
	return isServer
		? cookieValue == undefined
		: isCriticalEnabledPath(req.location.pathname) &&
				(cookieValue == undefined || cookieValue === 'false');
};

export const initCriticalPath = (res, value) => {
	setCookie({ res }, COOKIE.CRITICAL_CSS, value ?? 'false', {
		maxAge: TIME.SECONDS_IN_DAY,
		path: '/',
	});
};
