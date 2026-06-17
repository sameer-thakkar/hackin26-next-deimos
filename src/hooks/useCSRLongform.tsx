import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';

import type { TLanguages } from '@headout/espeon/constants/localisation';

import { useAppSelector } from 'Hooks/useAppSelector';
import { scheduleIdleTask } from 'Utils/deferUtils';
import { isExternalWhitelabel } from 'Utils/hostUtils';
import { getPayloadLongFormContent } from 'Utils/payloadUtils';
import { getCurrentLanguageCode, getHost } from 'Utils/stateUtils';

type PayloadResponse = Awaited<
	Promise<ReturnType<typeof getPayloadLongFormContent>>
>;

// Stable reference for the "no usable longform content" case. Returning a
// fresh object literal on every render would change the prop identity passed
// down the page tree each render, which can fuel react-redux subscription
// re-render cascades. Keep a single shared empty object instead.
const EMPTY_LFC: PayloadResponse = {};

const useCSRLongform = (
	currentLFCUID: any,
	serverLFC: any,
	deferToIdle: boolean = false,
) => {
	const { query } = useRouter();
	const [lfcContent, setLfcContent] = useState<PayloadResponse>(
		serverLFC ?? {},
	);
	const { payloadPreview } = query;
	const lang = useAppSelector(state => getCurrentLanguageCode(state));
	const host = useAppSelector(state => getHost(state));

	useEffect(() => {
		if (
			!currentLFCUID ||
			serverLFC?.payloadData?.data?.uid === currentLFCUID ||
			(serverLFC?.error && !payloadPreview) ||
			isExternalWhitelabel({ host })
		)
			return;

		const fetchPayload = () => {
			getPayloadLongFormContent({
				uid: currentLFCUID,
				draft: !!payloadPreview,
				lang: lang as TLanguages,
			}).then(setLfcContent);
		};

		if (deferToIdle) {
			const cancel = scheduleIdleTask(fetchPayload);
			return cancel;
		}

		fetchPayload();
	}, [lang, host, currentLFCUID, payloadPreview, deferToIdle, serverLFC]);

	const { payloadData } = lfcContent ?? {};

	return payloadData?.data?.uid === currentLFCUID ? lfcContent : EMPTY_LFC;
};

export default useCSRLongform;
