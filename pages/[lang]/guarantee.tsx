import { GuaranteeTemplate } from '@headout/espeon/components/GuaranteeTemplate';

import HelmetUtilities from 'Utils/helmetUtils';
import { getDeviceType } from 'Utils/stateUtils';

import { changePage } from 'Actions/page';

import { DEVICE_TYPE, PAGE_TYPE } from 'Constants/constants';
import { strings } from 'Constants/strings';

type TGuaranteePageProps = {
	isMobile?: boolean;
};

const GuaranteePage = ({ isMobile = false }: TGuaranteePageProps) => {
	return (
		<>
			{/* @ts-expect-error TS(2322): Type '{ title: string; isNoIndex: boolean; }' is not assignable to type 'IntrinsicAttributes & Omit<any, string | number | symbol>'. */}
			<HelmetUtilities title='Headout Guarantee' isNoIndex={true} />
			<GuaranteeTemplate
				strings={strings.GUARANTEE_PAGE}
				isMobile={isMobile}
			/>
		</>
	);
};

GuaranteePage.getInitialProps = async (ctx: any) => {
	const { store } = ctx;
	await store.dispatch(changePage(PAGE_TYPE.GUARANTEE));
	const state = store.getState();
	const deviceType = getDeviceType(state);
	const isMobile = deviceType !== DEVICE_TYPE.DESKTOP;

	return {
		isMobile,
	};
};

export default GuaranteePage;
