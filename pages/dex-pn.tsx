import { createLegalPolicyGetServerSideProps } from 'Lib/legalPagesGetServerSideProps';

import DexPnPage from 'Containers/mobile/dexPnPage';

import HelmetUtilities from 'Utils/helmetUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

const DexPn = () => {
	const intl = useIntlAdapter();
	return (
		<>
			<HelmetUtilities
				title={intl.t('DEX_PN_PAGE.PAGE_TITLE')}
				isNoIndex={true}
			/>
			<DexPnPage />
		</>
	);
};

export const getServerSideProps = createLegalPolicyGetServerSideProps({
	includeOptionalNamespaces: ['DEX_PN_PAGE'],
});

export default DexPn;
