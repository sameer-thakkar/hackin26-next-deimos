import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { CookiesProvider } from 'react-cookie';
import { RouterContext } from 'react-router';
import { Provider } from 'react-redux';
import configureStore from '../../store/configureStore';
import deviceTypeFromReq from 'Server/deviceTypeFromRequest';
import Template from './template';
import { DEVICE_TYPE } from 'Constants/constants';
import getDesktopErrorComp from 'Server/desktop/getDesktopErrorComp';
import getMobileErrorComp from 'Server/mobile/getMobileErrorComp';
import { setServerStatus } from 'Actions/serverStatus';
import { setUserAgent } from 'Actions/device';
import UrlUtils from 'Utils/urlUtils';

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

const getPageCanonicalUrl = (pageComp, pageInfo) =>
	pageComp && pageComp.getCanonicalUrl
		? pageComp.getCanonicalUrl(pageInfo)
		: null;

const getPageStyling = (pageComp, renderProps) =>
	renderProps.components
		.filter(comp => comp && comp.getStyling)
		.map(comp => comp.getStyling())
		.filter(script => Boolean(script));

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
	renderToStaticMarkup(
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
	store.dispatch(
		setUserAgent({
			userAgent: req.headers['user-agent'],
			host: req.headers.host || UrlUtils.getBaseUrl(),
		}),
	);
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

	return setResponseLocals(req, res, {
		statusCode,
		deviceType,
		store,
		pageInfo,
		pageComp,
	})
		.then(() =>
			Promise.all(
				renderProps.components
					.filter(comp => comp && comp.prePush)
					.map(comp => comp.prePush(pageInfo)),
			),
		)
		.then(() => {
			res.locals.htmlHead = Template.renderCriticalPage({ deviceType }); // eslint-disable-line no-param-reassign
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
	// LogUtils.log('renderPage');
	const {
		deviceType,
		renderProps,
		pageInfo,
		pageComp,
		store,
		statusCode,
	} = res.locals;
	store.dispatch(setServerStatus(req.url, statusCode));
	const preRender = Promise.all(
		renderProps.components
			.filter(comp => comp && comp.preRender)
			.map(comp => comp.preRender(pageInfo)),
	);
	// const preRenderPromised = Promise.resolve(preRender);
	return preRender
		.then(() => {
			/* eslint-disable no-param-reassign */
			res.locals.htmlBody = Template.renderPage({
				html: getBody({ req, store, renderProps }), // TODO: change this input param to body
				title: getPageTitle(pageComp, pageInfo),
				styling: getPageStyling(pageComp, renderProps),
				metaTags: getPageMetaTags(pageComp, pageInfo),
				metaDescription: getPageMetaDescription(pageComp, pageInfo),
				canonicalUrl: getPageCanonicalUrl(pageComp, pageInfo),
				scripts: getMetaScripts(store, renderProps, req, res),
				deviceType,
			});
			/* eslint-enable no-param-reassign */
		})
		.catch(err => Promise.reject(err));
};

/**
 * Renders the react page using the renderProps from react-router
 * @param req request object
 * @param res response object
 * @returns Promise that resolves to response = {statusCode, html}
 */
const renderErrorPage = (req, res) => {
	// LogUtils.log('renderErrorPage');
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
	const pageComp = getPageComp(renderProps, statusCode, deviceType);
	store.dispatch(setServerStatus(req.url, statusCode, err.stack));
	const preRender = Promise.all(
		renderProps.components
			.filter(comp => comp && comp.preRender)
			.map(comp => comp.preRender(pageInfo)),
	);
	return preRender
		.then(() => {
			/* eslint-disable no-param-reassign */
			res.locals.statusCode = statusCode;
			res.locals.htmlHead = Template.renderCriticalPage({ deviceType }); // eslint-disable-line no-param-reassign
			res.locals.htmlError = Template.renderPage({
				html: getBody({ req, store, renderProps }), // TODO: change this input param to body
				title: getPageTitle(pageComp, pageInfo),
				metaDescription: getPageMetaDescription(pageComp, pageInfo),
				canonicalUrl: getPageCanonicalUrl(pageComp, pageInfo),
				scripts: getMetaScripts(store, renderProps, req, res),
				deviceType,
			});
			/* eslint-enable no-param-reassign */
		})
		.catch(error => Promise.reject(error));
};

export { renderPage, renderCriticalPage, renderErrorPage };
