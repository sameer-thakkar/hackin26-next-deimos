import { createLegalPolicyGetServerSideProps } from 'Lib/legalPagesGetServerSideProps';

import ChooseAlternativeScreen from 'Containers/common/chooseAlternativeScreen';

export const getServerSideProps = createLegalPolicyGetServerSideProps({
	includeOptionalNamespaces: ['RESERVE_NOW_PAY_LATER'],
});

export default ChooseAlternativeScreen;
