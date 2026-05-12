import React from 'react';
import { createLegalPolicyGetServerSideProps } from 'Lib/legalPagesGetServerSideProps';

import AffiliatesLoginPage from 'Containers/common/affiliatesLogin';

import HelmetUtilities from 'Utils/helmetUtils';
import { getBaseUrl } from 'Utils/urlUtils';

const getTitle = () => 'Affiliates | Headout';
const getCanonicalUrl = () => `${getBaseUrl()}/affiliates/login`;

const AffiliatesLogin = () => (
	<>
		{/* @ts-expect-error TS(2322): Type '{ title: string; canonicalUrl: string; }' is... Remove this comment to see the full error message */}
		<HelmetUtilities title={getTitle()} canonicalUrl={getCanonicalUrl()} />
		<AffiliatesLoginPage />
	</>
);

export const getServerSideProps = createLegalPolicyGetServerSideProps();

export default AffiliatesLogin;
