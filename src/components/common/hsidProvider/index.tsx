import { useCallback, useEffect, useRef } from 'react';
import { parseCookies, setCookie } from 'nookies';

import { parseHSIDMessage } from 'Utils/app/hsid';
import { waitForEventWithTimeout } from 'Utils/eventUtils';
import { getNakedDomain } from 'Utils/urlUtils';

import { COOKIE, EVENTS, TIME } from 'Constants/constants';

import type { THSIDProviderProps } from './types';

const HSID_VAR = 'h-sid';
const HSID_TIMEOUT_MS = 5000;

const HSIDProvider = ({ onReady }: THSIDProviderProps) => {
	const hasResolvedRef = useRef(false);

	const resolveHsid = useCallback(
		(hsid: string | null) => {
			if (hasResolvedRef.current) return;

			hasResolvedRef.current = true;
			onReady({ hsid });
		},
		[onReady],
	);

	useEffect(() => {
		const cookies = parseCookies();
		const sandboxIdCookie = cookies[COOKIE.SANDBOX_ID];
		const hsidCookie = cookies[HSID_VAR];

		if (sandboxIdCookie || hsidCookie) {
			resolveHsid(sandboxIdCookie || hsidCookie || null);
			return;
		}

		const onMessageReceived = (e: MessageEvent) => {
			const { origin, data } = e;
			if (origin !== process.env.NEXT_PUBLIC_BASE_URL) {
				return;
			}

			try {
				const { hsid } = parseHSIDMessage(data);
				if (hsid) {
					const { hostname } = window.location;
					const nakedDomain = getNakedDomain(hostname);
					setCookie(null, COOKIE.SANDBOX_ID, hsid, {
						domain: nakedDomain,
						path: '/',
						httpOnly: false,
						maxAge: TIME.SECONDS_IN_YEARS,
					});
				}
				resolveHsid(hsid || null);
			} catch {
				resolveHsid(null);
			}
		};

		waitForEventWithTimeout({
			emitter: window,
			eventName: EVENTS.WINDOW.MESSAGE,
			timeout: HSID_TIMEOUT_MS,
			validatorFn: (event: MessageEvent) => {
				try {
					return (
						event.origin === process.env.NEXT_PUBLIC_BASE_URL &&
						Boolean(parseHSIDMessage(event.data).hsid)
					);
				} catch {
					return false;
				}
			},
		} as any).then(
			event => onMessageReceived(event as MessageEvent),
			() => resolveHsid(null),
		);
	}, [resolveHsid]);

	const cookies = parseCookies();
	if (cookies[COOKIE.SANDBOX_ID] || cookies[HSID_VAR]) {
		return null;
	}

	const hsidProviderSrc = `${process.env.NEXT_PUBLIC_BASE_URL}/hsid-provider.html`;

	return (
		<iframe
			width='0'
			height='0'
			tabIndex={-1}
			title='HSID provider'
			className='hidden'
			src={hsidProviderSrc}
		/>
	);
};

export default HSIDProvider;
