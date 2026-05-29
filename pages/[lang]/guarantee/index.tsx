import { useMemo } from 'react';
import { useSelector } from 'react-redux';
import { useMessages } from 'next-intl';
import { createLegalPolicyGetServerSideProps } from 'Lib/legalPagesGetServerSideProps';

import { GuaranteeTemplate } from '@headout/espeon/components/GuaranteeTemplate';
import { getSupportedLanguage } from '@headout/espeon/constants/localisation';

import {
	getGuaranteeReviewsData,
	getGuaranteeTemplateStrings,
	type TGuaranteeTemplateStrings,
} from 'Utils/guaranteeIntlUtils';
import HelmetUtilities from 'Utils/helmetUtils';
import { getCurrentLanguageCode } from 'Utils/stateUtils';
import type { TIntlMessages } from 'I18n/types';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { DEVICE_TYPE } from 'Constants/constants';

type TGuaranteePageProps = {
	deviceType?: string;
};

const GuaranteePage = ({
	deviceType = DEVICE_TYPE.DESKTOP,
}: TGuaranteePageProps) => {
	const lang = useSelector(getCurrentLanguageCode);
	const messages = useMessages() as TIntlMessages;
	const intl = useIntlAdapter();
	const guaranteeStrings = useMemo<TGuaranteeTemplateStrings>(
		() => getGuaranteeTemplateStrings({ messages }),
		[lang, messages],
	);
	const reviewsData = useMemo(
		() => getGuaranteeReviewsData(intl),
		[intl, lang],
	);

	const isMobile = deviceType !== DEVICE_TYPE.DESKTOP;

	return (
		<>
			{/* @ts-expect-error TS(2322): Type '{ title: string; isNoIndex: boolean; }' is not assignable to type 'IntrinsicAttributes & Omit<any, string | number | symbol>'. */}
			<HelmetUtilities title='Headout Guarantee' isNoIndex={true} />
			<GuaranteeTemplate
				strings={guaranteeStrings}
				isMobile={isMobile}
				lang={getSupportedLanguage(lang)}
				reviewsData={reviewsData}
			/>
		</>
	);
};

export const getServerSideProps = createLegalPolicyGetServerSideProps({
	includeOptionalNamespaces: ['GUARANTEE_PAGE'],
});

export default GuaranteePage;
