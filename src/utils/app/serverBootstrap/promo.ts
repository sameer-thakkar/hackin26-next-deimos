import { setCookie } from 'nookies';

import { getFirstQueryValue } from 'Utils/urlUtils';

import { setPromoDetails } from 'Actions/promo';
import { setSandboxID } from 'Actions/user';

import { COOKIE } from 'Constants/constants';

import { APP_DURATION_MS, APP_ROUTES } from '../constants';

import type { TPromoStore, TPromoSyncArgs } from './types';

export function syncSandboxIdCookie(store: TPromoStore, cookieHSID?: string) {
	if (cookieHSID) {
		store.dispatch(setSandboxID({ hsid: cookieHSID }));
	}
}

export function syncTtdPromoState({
	ctx,
	cookies,
	pathname,
	query,
	store,
}: TPromoSyncArgs) {
	const ttdProductId = getFirstQueryValue(query?.product_id);
	const queryId = getFirstQueryValue(query?.id);
	if (!ttdProductId) {
		applyTtdPromoToStore(store, cookies);
		return;
	}

	const activeTTDTgid =
		pathname.includes(APP_ROUTES.TOUR) ||
		pathname.includes(APP_ROUTES.COLLECTION) ||
		pathname.includes(APP_ROUTES.TTD_LANDING) ||
		pathname.includes(APP_ROUTES.TTD)
			? ttdProductId || queryId
			: null;
	const ttdTgidCookie = cookies[COOKIE.TTD_TGIDS];
	const currentTgids = ttdTgidCookie ? ttdTgidCookie.split(',') : [];
	let updatedTgids = [...currentTgids];

	if (activeTTDTgid) {
		updatedTgids = currentTgids.includes(activeTTDTgid)
			? [
					...currentTgids.filter(
						(tgid: string) => tgid !== activeTTDTgid,
					),
					activeTTDTgid,
			  ]
			: [...currentTgids, activeTTDTgid];
		setCookie(ctx, COOKIE.TTD_TGIDS, updatedTgids.join(','), {
			expires: new Date(Date.now() + APP_DURATION_MS.THIRTY_DAYS),
			path: '/',
		});
	}

	cookies[COOKIE.TTD_TGIDS] = updatedTgids.join(',');
	applyTtdPromoToStore(store, cookies);
}

function applyTtdPromoToStore(
	store: TPromoStore,
	cookies: Record<string, string>,
) {
	if (!cookies[COOKIE.TTD_TGIDS]) {
		return;
	}

	const tgids = cookies[COOKIE.TTD_TGIDS].split(',');
	store.dispatch(setPromoDetails({ ttd: { tourGroupIds: tgids } }));
}
