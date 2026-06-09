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
