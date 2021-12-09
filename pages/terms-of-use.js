/* Node Dependencies */
import React from 'react';

/* Components/Containers */
import TermsOfUsePage from 'Containers/common/termsOfUsePage';

/* Utilities */
import HelmetUtilities from 'Utils/helmetUtils';
import { getBaseUrl } from 'Utils/urlUtils';

const getTitle = () => 'Terms of Use';
const getCanonicalUrl = () => `${getBaseUrl()}/terms-of-use/`;
const isNoIndex = () => false;
const TermsOfUseElements = () => {
	return (
		<>
			<HelmetUtilities
				isNoIndex={isNoIndex()}
				title={getTitle()}
				canonicalUrl={getCanonicalUrl()}
			/>
			<TermsOfUsePage />
		</>
	);
};

export default TermsOfUseElements;
