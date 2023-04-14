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
				// @ts-expect-error TS(2322): Type '{ title: string; canonicalUrl: string; }' is... Remove this comment to see the full error message
				title={getTitle()}
				canonicalUrl={getCanonicalUrl()}
			/>
			<AffiliatesLoginPage />
		</React.Fragment>
	);
};

export default AffiliatesLogin;
