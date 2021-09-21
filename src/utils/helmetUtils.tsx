/* Node Dependencies */
import React from 'react';
import Head from 'next/head';
import { connect } from 'react-redux';
import stringToReactElement from 'htmr';

/* Utilities */
import { replaceTestingEnvURLwithProductionURL } from 'Utils/urlUtils';
import { checkNoIndex } from 'Utils/hostUtils';
import { getHost } from 'Utils/stateUtils';

const HelmetUtilities = props => {
	const {
		metaDescription,
		isNoIndex,
		title,
		metaTags,
		canonicalUrl,
		scripts,
		currentUrl = '',
		host,
		metaDescriptionTags,
		metaTagString,
		children,
		removeCanonical = false
	} = props;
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
			{metaTags
				? metaTags.map((item, index) => {
					/* Workaround to prevent & in query params encoded to &amp; */
					if(item.hreflang && item.href.indexOf("&")>0)
						return (
							<span dangerouslySetInnerHTML={{__html:`<link rel="${item.rel}" hreflang="${item.hreflang}" href="${item.href}"/>`}}></span>
						);
				return <link key={index} {...item} />
			})
				: null}
			{metaDescriptionTags
				? metaDescriptionTags.map((item, index) => (
						<meta key={index} {...item} />
				  ))
				: null}
			{metaDescription ? (
				<meta name='description' content={metaDescription} />
			) : null}
			{
				<meta
					name='robots'
					content={
						checkNoIndex({ host, isNoIndex })
							? 'noindex'
							: 'index, follow'
					}
				/>
			}
			{scripts ? <script {...scripts} /> : null}
			{metaTagString ? stringToReactElement(metaTagString) : null}
			{children}
		</Head>
	);
};

const mapStateToProps = state => ({
	host: getHost(state),
});

export default connect(mapStateToProps, null)(HelmetUtilities);
