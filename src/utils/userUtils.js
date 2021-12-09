import { COOKIE } from 'Constants/constants';
import { isAffiliate } from './conciergeUtils';

export const isNormalUser = cookies => !isAffiliate(cookies);

export const isSignedIn = cookies =>
	cookies?.[COOKIE]?.['IS_SIGNED_IN'] === 'true';
