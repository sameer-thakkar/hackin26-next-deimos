import { useEffect } from 'react';
import moment from 'moment';
import fetch from 'isomorphic-fetch';
import Cookies from 'js-cookie';

const HSID_VAR = 'h-sid';

const lsTest = () => {
	const testVar = 'test_headout';
	try {
		localStorage.setItem(testVar, testVar);
		localStorage.removeItem(testVar);
		return true;
	} catch (e) {
		return false;
	}
};

const sendHsidToParent = (hsid, source = null) => {
	try {
		window.parent.postMessage(
			JSON.stringify({
				hsid,
				source,
			}),
			'*',
		);
	} catch (e) {
		// console.error('error while sendHsidToParent', e);
	}
};

export default function EnsureHsid() {
	/**
	 * check if hsid is in headout.com cookie
	 *  and return if yes
	 * if no, check if hsid is set in headout.com Localstorage
	 *  and return if yes
	 * if no, then hit headout.com/ensure-hsid
	 *  and set response hsid in headout.com localStorage (because we can't set cookie)
	 *  and return the value
	 */

	/**
	 * in future when headout.com is opened for the first time by this user (retargeted via webengage etc),
	 * then check if hsid is available in localStorage
	 *  if yes, this hsid is promoted to the cookie level <- [TODO] is this of concern?
	 * if no, get the hsid value generated and set it in the cookie
	 */

	/**
	 * Corollary of this could be
	 *  - someone opens headout.com
	 *    - hsid cookie is not set
	 *      - then check if localStorage is set (Note: someone can't set LS prop before cookie value setting in)
	 *      - NOTE: an option is that someone deletes cookies and sets the localStorage val manually <- [TODO] is this of concern?
	 */

	useEffect(() => {
		async function fn() {
			const validHsidFromCookie = Cookies.get(HSID_VAR);
			if (validHsidFromCookie) {
				return sendHsidToParent(validHsidFromCookie, 'COOKIE');
			}

			if (!lsTest()) {
				return sendHsidToParent(null);
			}

			let validHsidFromLocalStorage = null;
			try {
				const hsidFromLs = localStorage.getItem(HSID_VAR);
				if (hsidFromLs) {
					const { hsid, expires } = JSON.parse(hsidFromLs);

					if (
						// technically not possible unless tweaked by user
						(hsid && !expires) ||
						// if hsid has expired
						(expires && moment().isAfter(moment.unix(expires)))
					) {
						localStorage.removeItem(HSID_VAR);
					} else {
						validHsidFromLocalStorage = hsid;
					}
				}
			} catch (e) {
				//
				return sendHsidToParent(null);
			}

			if (validHsidFromLocalStorage) {
				return sendHsidToParent(
					validHsidFromLocalStorage,
					'LOCAL_STORAGE',
				);
			}

			try {
				const res = await fetch('/feapi/ensure-hsid/');
				// NOTE: the above API call doesn't respond with a Set-Cookie header
				// as Set-cookie will fail when this endpoint is called from 3rd-party domain
				// including our own MBs
				const {
					hsid,
					cookieProps: { maxAge },
				} = await res.json();
				// instead persist to localStorage
				localStorage.setItem(
					HSID_VAR,
					JSON.stringify({
						hsid,
						expires: moment().add(maxAge, 'seconds').valueOf(),
					}),
				);

				return sendHsidToParent(hsid, 'REMOTE');
			} catch (e) {
				return sendHsidToParent(null);
			}
		}

		fn();
	}, []);

	return null;
}
