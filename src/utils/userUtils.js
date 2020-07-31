import { isAffiliate } from './conciergeUtils';

export const isNormalUser = cookies => !isAffiliate(cookies);
