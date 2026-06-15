import React from 'react';

import HelmetUtilities from 'Utils/helmetUtils';
import { getBaseUrl } from 'Utils/urlUtils';

import CompanyDetailsContent from './CompanyDetailsContent';

const title = 'Company details';
const canonicalUrl = `${getBaseUrl()}/company-details/`;
const isIndexed = true;

const CompanyDetails = () => {
	return (
		<>
			<HelmetUtilities
				isNoIndex={!isIndexed}
				title={title}
				canonicalUrl={canonicalUrl}
			/>
			<CompanyDetailsContent />
		</>
	);
};

export default CompanyDetails;
