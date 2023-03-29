import React from 'react';

import TermsOfUsePage from 'Containers/common/termsOfUsePage';

import HelmetUtilities from 'Utils/helmetUtils';
import { getBaseUrl } from 'Utils/urlUtils';

const getTitle = () => 'Terms of Use';
const getCanonicalUrl = () => `${getBaseUrl()}/terms-of-use/`;
const isNoIndex = () => false;

const TermsOfUseElements = () => {
	return (
		<React.Fragment>
			<HelmetUtilities
				isNoIndex={isNoIndex()}
				title={getTitle()}
				canonicalUrl={getCanonicalUrl()}
			/>
			<TermsOfUsePage />
		</React.Fragment>
	);
};

export default TermsOfUseElements;
