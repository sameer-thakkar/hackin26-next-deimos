import React from 'react';
import Router from 'next/router';
import { createLegalPolicyGetServerSideProps } from 'Lib/legalPagesGetServerSideProps';

import ProfilePageDesktop from 'Containers/desktop/profilePage';

import { PAGE_TYPE } from 'Constants/constants';

type Props = {
	params?: any;
};

const ProfileTypePageElements = (props: Props) => {
	const { profileTypePage } = props.params ?? {};

	// Redirect removed tabs (booking/credits) to home
	if (profileTypePage === 'booking' || profileTypePage === 'credits') {
		if (typeof window !== 'undefined') {
			Router.replace('/');
		}
		return null;
	}

	return <ProfilePageDesktop {...props} />;
};

export const getServerSideProps = createLegalPolicyGetServerSideProps({
	pageType: PAGE_TYPE.ACCOUNT,
	includeOptionalNamespaces: ['PROFILE_PAGE'],
});

export default ProfileTypePageElements;
