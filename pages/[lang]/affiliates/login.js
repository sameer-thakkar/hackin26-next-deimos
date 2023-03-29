import React from 'react';

import AffiliatesLoginPage from 'Containers/common/affiliatesLogin';

import HelmetUtilities from 'Utils/helmetUtils';
import { getBaseUrl } from 'Utils/urlUtils';

const getTitle = () => 'Affiliates | Headout';
const getCanonicalUrl = () => `${getBaseUrl()}/affiliates/login`;

const AffiliatesLogin = () => {
	return (
		<React.Fragment>
			<HelmetUtilities
				title={getTitle()}
				canonicalUrl={getCanonicalUrl()}
			/>
			<AffiliatesLoginPage />
		</React.Fragment>
	);
};

export default AffiliatesLogin;
