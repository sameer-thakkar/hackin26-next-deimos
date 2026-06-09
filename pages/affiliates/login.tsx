import React from 'react';
import { createLegalPolicyGetServerSideProps } from 'Lib/legalPagesGetServerSideProps';

import AffiliatesLoginPage from 'Containers/common/affiliatesLogin';

import HelmetUtilities from 'Utils/helmetUtils';
import { getBaseUrl } from 'Utils/urlUtils';

const getTitle = () => 'Affiliates | Headout';
const getCanonicalUrl = () => `${getBaseUrl()}/affiliates/login`;

const AffiliatesLogin = () => (
	<>
		<HelmetUtilities title={getTitle()} canonicalUrl={getCanonicalUrl()} />
		<AffiliatesLoginPage />
	</>
);

export const getServerSideProps = createLegalPolicyGetServerSideProps();

export default AffiliatesLogin;
