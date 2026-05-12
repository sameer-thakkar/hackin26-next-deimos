import { createLegalPolicyGetServerSideProps } from 'Lib/legalPagesGetServerSideProps';

import CancellationPolicyPage, {
	getCancellationPolicyCanonicalUrl,
	getCancellationPolicyTitle,
	isNoIndexForCancellationPolicy,
} from 'Containers/common/cancellationPolicyPage';

import HelmetUtilities from 'Utils/helmetUtils';

const CancellationPolicyElements = () => {
	return (
		<>
			<HelmetUtilities
				// @ts-expect-error TS(2322): Type '{ isNoIndex: boolean; title: string; canonic... Remove this comment to see the full error message
				isNoIndex={isNoIndexForCancellationPolicy()}
				title={getCancellationPolicyTitle()}
				canonicalUrl={getCancellationPolicyCanonicalUrl()}
			/>
			<CancellationPolicyPage />
		</>
	);
};

export const getServerSideProps = createLegalPolicyGetServerSideProps();

export default CancellationPolicyElements;
