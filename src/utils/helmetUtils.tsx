/* Node Dependencies */
import React from 'react';
import Head from 'next/head';
import { connect } from 'react-redux';

/* Utilities */
import { replaceTestingEnvURLwithProductionURL } from 'Utils/urlUtils';
import { checkNoIndex } from 'Utils/hostUtils';
import StateUtils from 'Utils/stateUtils';

const HelmetUtilities = props => {
	const {
		metaDescription,
		isNoIndex,
		title,
		metaTags,
		ampUrl,
		canonicalUrl,
		scripts,
		currentUrl = '',
		host,
		metaDescriptionTags,
		metaTagString,
	} = props;
	return (
		<Head>
			<title translate='no'>{title || 'Headout'}</title>
			{canonicalUrl ? (
				<link
					rel='canonical'
					href={replaceTestingEnvURLwithProductionURL(canonicalUrl)}
				/>
			) : (
				<link
					rel='canonical'
					href={replaceTestingEnvURLwithProductionURL(currentUrl)}
				/>
			)}
			{ampUrl ? <link rel='amphtml' href={ampUrl} /> : null}
			{metaTags ? metaTags.map(item => <link {...item} />) : null}
			{metaDescriptionTags
				? metaDescriptionTags.map(item => <meta {...item} />)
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
			{scripts ? scripts : null}
			{metaTagString ? metaTagString : null}
		</Head>
	);
};

const mapStateToProps = state => ({
	host: StateUtils.getHost(state),
});

export default connect(mapStateToProps, null)(HelmetUtilities);
