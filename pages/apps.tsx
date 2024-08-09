import React, { useEffect } from 'react';
import { useSelector } from 'react-redux';

import AppPushPage from 'Components/common/appPushPage';

import { trackEvent } from 'Utils/analytics';
import HelmetUtilities from 'Utils/helmetUtils';
import { getLocalizedSelfCanonicalUrl } from 'Utils/localizationUtils';
import PlatformUtils from 'Utils/platformUtils';
import { redirectTo } from 'Utils/redirectUtils';
import { getCurrentCurrency, getCurrentLanguageCode } from 'Utils/stateUtils';
import { getCurrentUrl } from 'Utils/urlUtils';

import { changePage } from 'Actions/page';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { APP_PUSH_PAGE, PAGE_TYPE } from 'Constants/constants';

const AppTickets = (props: any) => {
	const dataEventProperties = useSelector(state => {
		const currency = getCurrentCurrency(state);
		const lang = getCurrentLanguageCode(state);

		return {
			currency,
			lang,
		};
	});
	useEffect(() => {
		trackEvent({
			eventName: ANALYTICS_EVENTS.APP_PUSH_PAGE,
			[ANALYTICS_PROPERTIES.PAGE_TYPE]: 'App Download Nudge Page',
			[ANALYTICS_PROPERTIES.LANGUAGE]: dataEventProperties.lang ?? 'EN',
			[ANALYTICS_PROPERTIES.CURRENCY]:
				dataEventProperties.currency ?? 'USD',
		});
	}, [dataEventProperties.currency, dataEventProperties.lang]);

	return (
		<>
			<HelmetUtilities {...props.helmetFunctions} />
			<AppPushPage {...props} />
		</>
	);
};

// @ts-expect-error TS(7031): Binding element 'query' implicitly has an 'any' ty... Remove this comment to see the full error message
AppTickets.getInitialProps = async ({ query, store, asPath, req, res }) => {
	const currentUrl = req ? getCurrentUrl(req) : window.location.href;
	const { ticketLink, cityName, lang } = query;

	const isMobile = !PlatformUtils.isDesktop();

	if (isMobile) {
		const decodedTicketLink = decodeURIComponent(ticketLink);
		return redirectTo(
			res,
			decodedTicketLink ?? APP_PUSH_PAGE.FALLBACK_DEEPLINK,
			301,
		);
	}

	await store.dispatch(changePage(PAGE_TYPE.APP_PUSH_PAGE));

	return {
		helmetFunctions: {
			canonicalUrl: getLocalizedSelfCanonicalUrl(lang, asPath),
			currentUrl,
		},
		cityName,
	};
};

export default AppTickets;
