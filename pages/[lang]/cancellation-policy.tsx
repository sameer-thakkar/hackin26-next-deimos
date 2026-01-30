import React from 'react';

import withPageError from 'HOC/withPageError';

import CancellationPolicyPage, {
	getCancellationPolicyCanonicalUrl,
	getCancellationPolicyTitle,
	isNoIndexForCancellationPolicy,
} from 'Containers/common/cancellationPolicyPage';

import HelmetUtilities from 'Utils/helmetUtils';

const CancellationPolicyElements = () => {
	return (
		<React.Fragment>
			<HelmetUtilities
				// @ts-expect-error TS(2322): Type '{ isNoIndex: boolean; title: string; canonic... Remove this comment to see the full error message
				isNoIndex={isNoIndexForCancellationPolicy()}
				title={getCancellationPolicyTitle()}
				canonicalUrl={getCancellationPolicyCanonicalUrl()}
			/>
			<CancellationPolicyPage />
		</React.Fragment>
	);
};

export default withPageError(CancellationPolicyElements);
