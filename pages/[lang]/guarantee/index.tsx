import { useMemo } from 'react';
import {
	getLocalisedReviews,
	getReviewsStrings,
} from 'src/lib/guarantee/utils';

import { GuaranteeTemplate } from '@headout/espeon/components/GuaranteeTemplate';
import { getSupportedLanguage } from '@headout/espeon/constants/localisation';

import HelmetUtilities from 'Utils/helmetUtils';
import { getCurrentLanguageCode, getDeviceType } from 'Utils/stateUtils';

import { changePage } from 'Actions/page';

import { DEVICE_TYPE, PAGE_TYPE } from 'Constants/constants';
import { strings } from 'Constants/strings';

type TGuaranteePageProps = {
	isMobile?: boolean;
	lang?: string;
};

const GuaranteePage = ({
	isMobile = false,
	lang = 'en',
}: TGuaranteePageProps) => {
	const reviewsStrings = useMemo(() => getReviewsStrings(), [lang]);
	const localisedReviews = useMemo(() => getLocalisedReviews(), [lang]);

	return (
		<>
			{/* @ts-expect-error TS(2322): Type '{ title: string; isNoIndex: boolean; }' is not assignable to type 'IntrinsicAttributes & Omit<any, string | number | symbol>'. */}
			<HelmetUtilities title='Headout Guarantee' isNoIndex={true}>
				<meta name='theme-color' content='#9f6b00' />
			</HelmetUtilities>
			<GuaranteeTemplate
				strings={strings.GUARANTEE_PAGE}
				isMobile={isMobile}
				lang={getSupportedLanguage(lang)}
				reviewsData={{
					reviews: localisedReviews,
					strings: reviewsStrings,
					trackingContext: {},
				}}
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
	const lang = getCurrentLanguageCode(state);

	return {
		isMobile,
		lang,
	};
};

export default GuaranteePage;
