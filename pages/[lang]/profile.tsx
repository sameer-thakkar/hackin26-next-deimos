import React from 'react';
import { createLegalPolicyGetServerSideProps } from 'Lib/legalPagesGetServerSideProps';

import withPageError from 'HOC/withPageError';

import ProfilePageDesktop from 'Containers/desktop/profilePage';
import ProfilePageMobile from 'Containers/mobile/profilePage';

import { DEVICE_TYPE, PAGE_TYPE } from 'Constants/constants';

const ProfilePage = (props: any) => {
	const { lang, deviceType, initialQuery = {} } = props;
	const langFromInitial =
		typeof initialQuery.lang === 'string'
			? initialQuery.lang
			: Array.isArray(initialQuery.lang)
			? initialQuery.lang[0]
			: undefined;
	const params = {
		...initialQuery,
		lang: lang ?? langFromInitial,
	};

	// Use the server-detected deviceType (passed through pageProps) rather
	// than `PlatformUtils.isDesktop()` to avoid SSR/CSR mismatches when the
	// client-side UA detection disagrees with the server.
	return deviceType === DEVICE_TYPE.DESKTOP ? (
		<ProfilePageDesktop {...props} params={params} />
	) : (
		<ProfilePageMobile {...props} params={params} />
	);
};

export const getServerSideProps = createLegalPolicyGetServerSideProps({
	pageType: PAGE_TYPE.ACCOUNT,
	includeOptionalNamespaces: ['PROFILE_PAGE'],
});

export default withPageError(ProfilePage);
