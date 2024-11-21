'use client';

import { useEffect } from 'react';
import type { TDomainConfig } from 'app/src/api/domain';
import { useAtomValue } from 'jotai';

import embedScript from 'Components/common/embedScript';

import { domainAtom } from 'State/atoms/domain';
import { getGoogleAppClientId } from 'Utils/keyUtils';

const GoogleAuth = () => {
	const {
		login: { showGoogleLoginButton: showGoogleLogin },
	} = useAtomValue(domainAtom) as TDomainConfig;

	const initGoogleAuth = () => {
		if (!window || !(window as any).gapi) {
			return;
		}
		(window as any).gapi.load('auth2', () => {
			(window as any).gapi.auth2.init({
				client_id: getGoogleAppClientId(),
				plugin_name: 'Headout',
			});
		});
	};

	useEffect(() => {
		if (!showGoogleLogin) {
			return;
		}
		embedScript({
			id: 'googleMerchantSurveyLib',
			type: 'text/javascript',
			scriptAsync: true,
			scriptSrc: 'https://apis.google.com/js/platform.js',
			isServer: typeof window === 'undefined',
			callback: initGoogleAuth,
		});
	}, [showGoogleLogin]);

	return null;
};

export default GoogleAuth;
