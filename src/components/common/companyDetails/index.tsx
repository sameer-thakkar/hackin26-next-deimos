import React from 'react';

import HelmetUtilities from 'Utils/helmetUtils';
import { getBaseUrl } from 'Utils/urlUtils';

import CompanyDetailsContent from './CompanyDetailsContent';

const title = 'Company details';
const canonicalUrl = `${getBaseUrl()}/company details/`;
const isIndexed = true;

const CompanyDetails = () => {
	return (
		<>
			<HelmetUtilities
				// @ts-expect-error TS(2322): Type '{ isNoIndex: boolean; title: string; canonic... Remove this comment to see the full error message
				isNoIndex={!isIndexed}
				title={title}
				canonicalUrl={canonicalUrl}
			/>
			<CompanyDetailsContent />
		</>
	);
};

export default CompanyDetails;
