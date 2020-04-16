import React from 'react';
import { renderToString } from 'react-dom/server';
import { RouterContext } from 'react-router';
import { Provider } from 'react-redux';
import { ServerStyleSheet } from 'styled-components';
import { CookiesProvider } from 'react-cookie';
import { changeCity } from 'Actions/city';
import { changeCurrency } from 'Actions/currency';
import { setUserAgent } from 'Actions/device';
import { changeLanguage } from 'Actions/language';
import { changeUserProfileType } from 'Actions/user';
import { isWhitelabel } from 'Utils/hostUtils';
import ServerUtils from './serverUtils';
import { getBaseUrl } from 'Utils/urlUtils';
import { setServerStatus } from 'Actions/serverStatus';
import { COOKIE, DEVICE_TYPE } from 'Constants/constants';
import { ProfileType } from 'Models/user';
import configureStore from '../store/configureStore';
import deviceTypeFromReq from './deviceTypeFromRequest';
import Template from './template';
import getDesktopErrorComp from './desktop/getDesktopErrorComp';
import getMobileErrorComp from './mobile/getMobileErrorComp';

import { getDomainConfig } from 'Thunks/domain';

const hydrateDomainConfig = (req, store) => {
	const domainConfig = getDomainConfig(req.hostname);
	return store.dispatch(domainConfig);
};

const getPageComp = (renderProps, statusCode = 200, deviceType) => {
	const getErrorComp =
		deviceType === DEVICE_TYPE.DESKTOP
			? getDesktopErrorComp
			: getMobileErrorComp;
	// last resolved route is the page
	return (
		getErrorComp(statusCode) ||
		renderProps.components[renderProps.components.length - 1]
	);
};

const getPageTitle = (pageComp, pageInfo) =>
	pageComp && pageComp.getTitle ? pageComp.getTitle(pageInfo) : 'Headout';

const getPageMetaDescription = (pageComp, pageInfo) =>
	pageComp && pageComp.getMetaDescription
		? pageComp.getMetaDescription(pageInfo)
		: null;

const getPageMetaTags = (pageComp, pageInfo) =>
	pageComp && pageComp.getMetaTags ? pageComp.getMetaTags(pageInfo) : null;

const getPageAmpUrl = (pageComp, pageInfo) =>
	pageComp && pageComp.getAmpUrl ? pageComp.getAmpUrl(pageInfo) : null;

const isNoIndex = (renderProps, pageInfo) =>
	renderProps.components
		.filter(comp => comp && comp.isNoIndex)
		.some(comp => comp.isNoIndex(pageInfo) === true);

const getPageCanonicalUrl = (pageComp, pageInfo) =>
	pageComp && pageComp.getCanonicalUrl
		? pageComp.getCanonicalUrl(pageInfo)
		: null;

const getPageInfo = (store, renderProps, req, res) => {
	const { location, params, history } = renderProps;
	return {
		store,
		location,
		params,
		history,
		req,
		res,
		cookies: req.universalCookies,
	};
};

const getMetaScripts = (store, renderProps, req, res) => {
	const pageInfo = getPageInfo(store, renderProps, req, res);
	return renderProps.components
		.filter(comp => comp && comp.getMetaScript) // TODO: refactor the page func to getMetaScript
		.map(comp => comp.getMetaScript(pageInfo))
		.filter(script => Boolean(script));
};

const getBody = ({ req, store, renderProps }) =>
	renderToString(
		<CookiesProvider cookies={req.universalCookies}>
			<Provider store={store}>
				<RouterContext {...renderProps} />
			</Provider>
		</CookiesProvider>,
	);

const setResponseLocals = (
	req,
	res,
	{ statusCode, deviceType, store, pageInfo, pageComp },
) => {
	/* eslint-disable no-param-reassign */
	res.locals.statusCode = statusCode;
	res.locals.deviceType = deviceType;
	res.locals.store = store;
	res.locals.pageInfo = pageInfo;
	res.locals.pageComp = pageComp;
	/* eslint-enable no-param-reassign */

	return Promise.resolve();
};

const renderCriticalPage = (req, res) => {
	const statusCode = 200;
	const store = configureStore();
	const deviceType = deviceTypeFromReq(req);
	const renderProps = res.locals.renderProps;
	const pageInfo = getPageInfo(store, renderProps, req, res);
	const pageComp = getPageComp(renderProps, statusCode, deviceType);
	const sheet = new ServerStyleSheet(); // <-- creating out stylesheet
	const styles = sheet.getStyleTags(); // <-- getting all the tags from the sheet
	return setResponseLocals(req, res, {
		statusCode,
		deviceType,
		store,
		pageInfo,
		pageComp,
	})
		.then(() =>
			Promise.all([
				store.dispatch(
					changeLanguage({
						code: req.cookies[COOKIE.CONTENT_LANG] || 'en',
						cookies: pageInfo.cookies,
					}),
				),
				req.cookies[COOKIE.CURRENT_CURRENCY]
					? store.dispatch(
							changeCurrency({
								currencyCode:
									req.cookies[COOKIE.CURRENT_CURRENCY] ||
									'USD',
								cookies: pageInfo.cookies,
							}),
					  )
					: Promise.resolve(),
				req.cookies[COOKIE.CURRENT_CITY_CODE]
					? store.dispatch(
							changeCity({
								cityCode:
									req.cookies[COOKIE.CURRENT_CITY_CODE] ||
									'ROME',
								cookies: pageInfo.cookies,
							}),
					  )
					: Promise.resolve(),
				store.dispatch(
					changeUserProfileType({
						userProfileType:
							req.cookies[COOKIE.USER_PROFILE_TYPE] ||
							ProfileType.ANONYMOUS,
						cookies: pageInfo.cookies,
					}),
				),
				store.dispatch(
					setUserAgent({
						userAgent: req.headers['user-agent'],
						host: req.headers.host || getBaseUrl(),
					}),
				),
			]),
		)
		.then(() =>
			Promise.all(
				renderProps.components
					.filter(comp => comp && comp.prePush)
					.map(comp => comp.prePush(pageInfo)),
			),
		)
		.then(() => {
			const { deviceStore } = res.locals.store.getState();
			const { isBot, host } = deviceStore;
			const isWhitelabelHost = isWhitelabel({ host });
			res.locals.htmlHead = Template.renderCriticalPage({
				deviceType,
				host,
				isBot,
				isWhitelabelHost,
				styles,
			}); // eslint-disable-line no-param-reassign
			return Promise.resolve();
		})
		.catch(err => Promise.reject(err));
};

/**
 * Renders the react page using the renderProps from react-router
 * @param req request object
 * @param res response object
 * @returns Promise that resolves to response = {statusCode, html}
 */
const renderPage = (req, res) => {
	const {
		deviceType,
		statusCode,
		renderProps,
		pageInfo,
		pageComp,
		store,
	} = res.locals;
	const { deviceStore } = store.getState();
	const { host } = deviceStore;
	const currentUrl = ServerUtils.getCurrentUrl(req);
	store.dispatch(setServerStatus(req.url, statusCode));
	const hydrateConfigPromise = hydrateDomainConfig(req, store);
	return Promise.all(
		renderProps.components
			.filter(comp => comp && comp.preRender)
			.map(comp => comp.preRender(pageInfo)),
		hydrateConfigPromise,
	)
		.then(() => {
			/* eslint-disable no-param-reassign */
			res.locals.htmlBody = Template.renderPage({
				html: getBody({ req, store, renderProps }), // TODO: change this input param to body
				title: getPageTitle(pageComp, pageInfo),
				metaDescription: getPageMetaDescription(pageComp, pageInfo),
				isNoIndex: isNoIndex(renderProps, pageInfo),
				metaTags: getPageMetaTags(pageComp, pageInfo),
				ampUrl: getPageAmpUrl(pageComp, pageInfo),
				canonicalUrl: getPageCanonicalUrl(pageComp, pageInfo),
				scripts: getMetaScripts(store, renderProps, req, res),
				deviceType,
				host,
				currentUrl,
			});
			/* eslint-enable no-param-reassign */
		})
		.catch(err => Promise.reject(err));
};

/**
 * Renders the store using the renderProps from react-router
 * @param req request object
 * @param res response object
 * @returns Promise that resolves to response = {statusCode, html}
 */
const renderStore = (req, res) => {
	const { store, deviceType } = res.locals;
	/* eslint-disable no-param-reassign */
	res.locals.htmlStore = Template.renderStore({
		preloadedState:
			store &&
			store.getState().setIn(['fetchingStatus', 'isFetching'], 0),
		isBot:
			store && store.getState().getIn(['deviceStore', 'isBot']) === true,
		deviceType,
	});
	/* eslint-enable no-param-reassign */

	return Promise.resolve();
};

/**
 * Renders the react page using the renderProps from react-router
 * @param req request object
 * @param res response object
 * @returns Promise that resolves to response = {statusCode, html}
 */
const renderErrorPage = (req, res) => {
	// LogUtils.log('renderErrorPage', req, res);
	const {
		deviceType,
		statusCode,
		renderProps,
		pageInfo,
		err,
		store,
	} = res.locals;
	if (statusCode < 400) {
		// case for redirect
		return Promise.resolve();
	}
	const currentUrl = ServerUtils.getCurrentUrl(req);
	const pageComp = getPageComp(renderProps, statusCode, deviceType);
	store.dispatch(setServerStatus(req.url, statusCode, err.stack));
	const hydrateConfigPromise = hydrateDomainConfig(req, store);
	return Promise.all(
		renderProps.components
			.filter(comp => comp && comp.preRender)
			.map(comp => comp.preRender(pageInfo)),
		hydrateConfigPromise,
	)
		.then(() => {
			/* eslint-disable no-param-reassign */
			res.locals.statusCode = statusCode;
			res.locals.htmlHead = Template.renderCriticalPage({ deviceType }); // eslint-disable-line no-param-reassign
			res.locals.htmlError = Template.renderPage({
				html: getBody({ req, store, renderProps }), // TODO: change this input param to body
				preloadedState: store
					.getState()
					.setIn(['fetchingStatus', 'isFetching'], 0),
				title: getPageTitle(pageComp, pageInfo),
				metaDescription: getPageMetaDescription(pageComp, pageInfo),
				metaTags: getPageMetaTags(pageComp, pageInfo),
				ampUrl: getPageAmpUrl(pageComp, pageInfo),
				canonicalUrl: getPageCanonicalUrl(pageComp, pageInfo),
				scripts: getMetaScripts(store, renderProps, req, res),
				deviceType,
				currentUrl,
			});
			/* eslint-enable no-param-reassign */
		})
		.catch(e => {
			throw e;
		});
};

export { renderPage, renderCriticalPage, renderStore, renderErrorPage };
