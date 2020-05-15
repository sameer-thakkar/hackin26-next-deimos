/* Node Dependencies */
import React from 'react';

/* Components/Containers */
import CreditsPolicy from 'Components/common/creditsPolicy';

/* Utilities */
import HelmetUtilities from 'Utils/helmetUtils';
import { getBaseUrl } from 'Utils/urlUtils';

const getTitle = () => 'Headout Credits Policy';
const getCanonicalUrl = () => `${getBaseUrl()}/redits-policy`;

const CreditsPolicyPage = () => {
	return (
		<>
			<HelmetUtilities
				title={getTitle()}
				canonicalUrl={getCanonicalUrl()}
			/>
			<CreditsPolicy />
		</>
	);
};

export default CreditsPolicyPage;
