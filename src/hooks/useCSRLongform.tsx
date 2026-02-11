import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { useRouter } from 'next/router';

import type { TLanguages } from '@headout/espeon/constants/localisation';

import { getPayloadLongFormContent } from 'Utils/payloadUtils';
import { getCurrentLanguageCode } from 'Utils/stateUtils';

type PayloadResponse = Awaited<
	Promise<ReturnType<typeof getPayloadLongFormContent>>
>;

const useCSRLongform = (currentLFCUID: any, serverLFC: any) => {
	const { query } = useRouter();
	const [lfcContent, setLfcContent] = useState<PayloadResponse>(
		serverLFC ?? {},
	);
	const { payloadPreview } = query;
	const lang = useSelector(state => getCurrentLanguageCode(state));

	useEffect(() => {
		if (
			!currentLFCUID ||
			serverLFC?.payloadData?.data?.uid === currentLFCUID
		)
			return;

		getPayloadLongFormContent({
			uid: currentLFCUID,
			draft: !!payloadPreview,
			lang: lang as TLanguages,
		}).then(setLfcContent);
	}, [lang, currentLFCUID, payloadPreview]);

	const { payloadData } = lfcContent;

	return payloadData?.data?.uid === currentLFCUID ? lfcContent : {};
};

export default useCSRLongform;
