/* Node Dependencies */
import React from 'react';
import Head from 'next/head';
import { connect } from 'react-redux';
import stringToReactElement from 'htmr';

/* Utilities */
import {
	getWhitelistedCanonicalQueryParams,
	replaceTestingEnvURLwithProductionURL,
} from 'Utils/urlUtils';
import { checkNoIndex } from 'Utils/hostUtils';
import { getHost } from 'Utils/stateUtils';
import { strings } from 'Constants/strings';

const HelmetUtilities = props => {
	const {
		metaDescription: tempMetaDescription,
		isNoIndex,
		title: tempTitle,
		metaTags,
		canonicalUrl: canonicalUrlFromServer,
		scripts = [],
		currentUrl = '',
		host,
		metaDescriptionTags,
		metaTagString,
		children,
		removeCanonical = false,
		pageNo,
		pageSortingParams,
		isNoIndexFollow = false,
	} = props;

	const canonicalUrl = React.useMemo(() => {
		// this updates canonical URL on client side route change (usually for filters/sort/pagination)
		const queryParams =
			getWhitelistedCanonicalQueryParams(pageSortingParams);
		if (queryParams) {
			const [url] = canonicalUrlFromServer?.split?.('?') ?? [];
			return `${url}${queryParams}`;
		}

		return canonicalUrlFromServer;
	}, [pageSortingParams, canonicalUrlFromServer]);

	const title = pageNo
		? `${tempTitle}${strings.formatString(strings.PAGE_NO_META, pageNo)}`
		: tempTitle;
	const metaDescription = pageNo
		? `${tempMetaDescription}${strings.formatString(
				strings.PAGE_NO_META,
				pageNo,
		  )}`
		: tempMetaDescription;

	const getMetaRobotsContent = () => {
		const isPageNoIndexed = checkNoIndex({ host, isNoIndex });
		switch (true) {
			case isPageNoIndexed && isNoIndexFollow:
				return 'noindex, follow';
			case isPageNoIndexed:
				return 'noindex';
			default:
				return 'index, follow';
		}
	};

	return (
		<Head>
			<title translate='no'>{title || 'Headout'}</title>
			{canonicalUrl ? (
				<link
					rel='canonical'
					href={replaceTestingEnvURLwithProductionURL(canonicalUrl)}
				/>
			) : !removeCanonical ? (
				<link
					rel='canonical'
					href={replaceTestingEnvURLwithProductionURL(currentUrl)}
				/>
			) : null}
			{metaDescriptionTags
				? metaDescriptionTags.map((item, index) => (
						<meta key={index} {...item} />
				  ))
				: null}
			{metaDescription ? (
				<meta name='description' content={metaDescription} />
			) : null}
			{<meta name='robots' content={getMetaRobotsContent()} />}
			{metaTags
				? metaTags.map((item, index) => {
						/* Workaround to prevent `&` in query params encoded to `&amp;` */
						/* TODO: replace the `head` tag with `Fragment/RawHTML` 
						once this gets implemented by react team: https://github.com/reactjs/rfcs/pull/129 */
						if (item.hreflang && item.href.indexOf('&') > 0)
							return (
								<head
									dangerouslySetInnerHTML={{
										__html: `<link rel="${item.rel}" hreflang="${item.hreflang}" href="${item.href}"/>`,
									}}
								/>
							);
						return <link key={index} {...item} />;
				  })
				: null}
			{scripts?.length &&
				scripts.map(script => <script key={script?.id} {...script} />)}
			{metaTagString ? stringToReactElement(metaTagString) : null}
			{children}
		</Head>
	);
};

const mapStateToProps = state => ({
	host: getHost(state),
});

export default connect(mapStateToProps, null)(HelmetUtilities);
