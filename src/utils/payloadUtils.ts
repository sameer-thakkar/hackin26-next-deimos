import type { TLanguages } from '@headout/espeon/constants/localisation';

import { sendCoralogixLog } from 'Utils/coralogix/log';
import fetch from 'Utils/fetchWrapper';
import { getBaseUrl } from 'Utils/urlUtils';

import { DEFAULT_LANG, LOG_CATEGORIES, LOG_LEVELS } from 'Constants/constants';

export const getPayloadLongFormContent = async ({
	uid,
	draft = false,
	lang = DEFAULT_LANG,
}: {
	uid: string;
	draft?: boolean;
	lang?: TLanguages;
}): Promise<any> => {
	try {
		const params = new URLSearchParams();
		params.append('uid', uid);
		if (draft) params.append('draft', 'true');
		if (lang) params.append('lang', lang);

		const isServer = typeof window === 'undefined';
		const baseUrl = isServer ? getBaseUrl() : '';
		const endpoint = `${baseUrl}/feapi/payload-longform/?${params.toString()}`;

		const response = await fetch(endpoint);

		if (!response.ok) {
			throw new Error(`HTTP error! status: ${response.status}`);
		}

		const data = await response.json();

		return data;
	} catch (error) {
		sendCoralogixLog({
			title: `Error fetching Payload LFC`,
			severity: LOG_LEVELS.ERROR as keyof typeof LOG_LEVELS,
			methodName: 'getPayloadLongFormContent',
			metaData: { error, uid, draft },
			category: LOG_CATEGORIES.API_ERROR,
		});
		// Return a serializable error flag rather than the raw Error instance.
		// This value can flow into GSSP props and React state, so it must be
		// JSON-serializable and stable in shape; consumers only check truthiness.
		return { error: true };
	}
};
