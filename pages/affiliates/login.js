/* Node Dependencies */
import React from 'react';
/* Components/Containers */
import AffiliatesLoginPage from 'Containers/common/affiliatesLogin';
/* Utilities */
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

export default AffiliatesLogin;
