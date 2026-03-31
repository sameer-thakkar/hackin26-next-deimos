import DexPnPage from 'Containers/mobile/dexPnPage';

import HelmetUtilities from 'Utils/helmetUtils';

import { changePage } from 'Actions/page';

import { PAGE_TYPE } from 'Constants/constants';
import { strings } from 'Constants/strings';

const DexPn = () => {
	return (
		<>
			<HelmetUtilities
				// @ts-expect-error TS(2322): Type '{ title: string; isNoIndex: boolean; }' is not assignable to type 'IntrinsicAttributes & Omit<any, string | number | symbol>'.
				title={strings.DEX_PN_PAGE.PAGE_TITLE}
				isNoIndex={true}
			/>
			<DexPnPage />
		</>
	);
};

DexPn.getInitialProps = async ({ store }: any) => {
	await store.dispatch(changePage(PAGE_TYPE.DEX_PN));
	return {};
};

export default DexPn;
