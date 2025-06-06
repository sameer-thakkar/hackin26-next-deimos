import type { BaseRouter } from 'next/dist/shared/lib/router/router';
import { destroyCookie, parseCookies, setCookie } from 'nookies';
import type { Dispatch } from 'redux';

import { strings } from '@headout/aqua';

import {
	CAMPAIGN_CONFIG,
	CAMPAIGN_NAME_TO_KEY,
	MYSTERY_CITIES,
	STICKY_BANNER_RESTRICTED_PAGES,
} from 'Components/mobile/campaign/constants';

import { sendCoralogixLog } from 'Utils/coralogix/log';
import { getCampaignDetails } from 'Utils/stateUtils';
import { checkRouteMatch, getNakedDomain } from 'Utils/urlUtils';

import { setCampaignClaimed, setCampaignData } from 'Actions/campaign';
import type { TDiscountInfo } from 'ReduxTypes/campaign';

import {
	COOKIE,
	COUPON_ERROR,
	DEVICE_TYPE,
	LOG_LEVELS,
	QUERY_PARAM,
	TIME,
} from 'Constants/constants';
import { VARIANTS } from 'Constants/experiments';

export const checkAndApplyExistingCampaign = (
	cookies: any,
	store: any,
	deviceType: string,
	cityCode?: string,
) => {
	try {
		// Enable Tofu campaign only on mWeb
		if (deviceType === DEVICE_TYPE.DESKTOP || typeof window === 'undefined')
			return;
		const campaign = cookies?.[COOKIE.DISCOUNT_CAMPAIGN];
		const isCampaignUser = !!campaign;
		const campaignExpiry = cookies?.[COOKIE.CAMPAIGN_EXPIRY];
		const { host } = window.location;
		const config = getCampaignConfig(campaign);

		// If campaign has expired, set cookie to invalidate campaign
		if (campaignExpiry && Number(campaignExpiry) < Date.now()) {
			markCampaignAsClaimedOrExpired({ ctx: {}, campaignName: campaign });
			return;
		}
		// Handle existing campaign user
		if (isCampaignUser && config) {
			const campaignExpiryTime = Date.now() + config.validity;
			const cookieValidity = new Date(Date.now() + config.cookieValidity);
			// Set expiry if not present
			if (!campaignExpiry) {
				setCookie(
					{},
					COOKIE.CAMPAIGN_EXPIRY,
					campaignExpiryTime.toString(),
					{
						expires: cookieValidity,
						path: '/',
						secure: true,
						domain: getNakedDomain(host),
					},
				);
			}

			store.dispatch(
				setCampaignData({
					discountInfo: {
						discountType: 'percentage',
						discountValue: config.discountValue,
						discountCode: config.code,
						minOrderValue: config.minOrderValue,
						maxDiscountValue: config.maxDiscountValue,
					},
					campaignExpiry: campaignExpiry
						? Number(campaignExpiry)
						: campaignExpiryTime,
					autoApplied: config.autoApply,
					isMysteryCampaign: cityCode
						? isMysteryCampaign(cityCode)
						: false,
				}),
			);
		}
	} catch (e) {
		sendCoralogixLog({
			title: '[Campaign]: Failed to check and apply existing tofu discount',
			severity: LOG_LEVELS.INFO as any,
			metaData: { error: e },
		});
	}
};

export const storeCampaignId = (query: any, store: any) => {
	const campaignId = getCampaignId(query);
	if (campaignId) {
		store.dispatch(setCampaignData({ campaignId }));
	}
};

export const checkAndApplyNewCampaign = ({
	variant,
	dispatch,
	cityCode,
	langCode,
	campaignId,
}: {
	variant: string;
	dispatch: Dispatch<any>;
	cityCode: string;
	langCode: string;
	campaignId?: string;
}): void => {
	try {
		if (variant !== VARIANTS.CITY_PAGE_REVAMPED) return;
		let campaignConfig = null;

		switch (true) {
			case isEligibleForTofuDiscount({
				campaignId,
				cityCode,
				langCode,
			}):
				campaignConfig = CAMPAIGN_CONFIG.TOFU;
				break;
		}

		if (!campaignConfig) return;
		const campaignExpiryTime = Date.now() + campaignConfig.validity;
		const cookieValidity = new Date(
			Date.now() + campaignConfig.cookieValidity,
		);

		setCookie({}, COOKIE.DISCOUNT_CAMPAIGN, campaignConfig.name, {
			expires: new Date(campaignExpiryTime),
			path: '/',
			secure: true,
		});
		setCookie({}, COOKIE.CAMPAIGN_EXPIRY, campaignExpiryTime.toString(), {
			expires: cookieValidity,
			path: '/',
			secure: true,
		});
		dispatch(
			setCampaignData({
				discountInfo: {
					discountType: campaignConfig.discountType,
					discountValue: campaignConfig.discountValue,
					discountCode: campaignConfig.code,
					minOrderValue: campaignConfig.minOrderValue,
					maxDiscountValue: campaignConfig.maxDiscountValue,
				},
				campaignExpiry: campaignExpiryTime,
				autoApplied: true,
				isMysteryCampaign: isMysteryCampaign(cityCode),
			}),
		);
	} catch (e) {
		// Silently fail
		sendCoralogixLog({
			title: '[Campaign]: Failed to apply new discount',
			severity: LOG_LEVELS.INFO as any,
			metaData: {
				variant: variant,
				cityCode: cityCode,
				langCode: langCode,
				campaignId: campaignId,
				error: e,
			},
		});
	}
};

export const isEligibleForTofuDiscount = ({
	campaignId,
	cityCode,
	langCode,
}: {
	campaignId?: string;
	cityCode: string;
	langCode: string;
}): boolean => {
	try {
		if (
			!CAMPAIGN_CONFIG.TOFU.cities.includes(cityCode) ||
			!CAMPAIGN_CONFIG.TOFU.languages.includes(langCode)
		) {
			return false;
		}
		if (typeof window !== 'undefined') {
			const cookies = parseCookies();
			const hasExpiredOrClaimedDiscount =
				cookies?.[COOKIE.EXPIRED_OR_HAS_CLAIMED_CAMPAIGN]?.includes(
					CAMPAIGN_CONFIG.TOFU.name,
				) === true;
			return (
				!hasExpiredOrClaimedDiscount &&
				typeof campaignId === 'string' &&
				CAMPAIGN_CONFIG.TOFU.eligibleCampaignIds.includes(campaignId)
			);
		}
	} catch (e) {
		// Silently fail
		sendCoralogixLog({
			title: '[City Page TOFU Experiment]: Failed to check tofu eligibility',
			severity: LOG_LEVELS.INFO as any,
			metaData: {
				cityCode: cityCode,
				langCode: langCode,
				campaignId: campaignId,
				error: e,
			},
		});
	}

	return false;
};

export const isValidCampaign = (
	cityCode: string,
	langCode: string,
): boolean => {
	// Verifies if the campaign is valid for the given city and language
	const cookies = parseCookies();
	const campaignFromCookie = cookies?.[COOKIE.DISCOUNT_CAMPAIGN];
	if (!campaignFromCookie) return false;
	const config = getCampaignConfig(campaignFromCookie);
	if (!config) return false;
	return (
		config.validity < Date.now() &&
		config.cities.includes(cityCode) &&
		config.languages.includes(langCode)
	);
};

export const isMysteryCampaign = (cityCode: string): boolean => {
	return MYSTERY_CITIES.includes(cityCode);
};

export const getCampaignId = (query: any) => {
	const cm = query?.[QUERY_PARAM.ATRIBUTION_CHANNEL_META];
	if (cm && typeof cm === 'string') {
		return cm.split('_')[0];
	}
};

export const markCampaignAsClaimedOrExpired = (params?: {
	ctx: any;
	campaignName?: string;
}) => {
	try {
		const cookies = parseCookies(params?.ctx);
		const campaignFromCookie = cookies?.[COOKIE.DISCOUNT_CAMPAIGN];
		const existingExpiredList = cookies?.[
			COOKIE.EXPIRED_OR_HAS_CLAIMED_CAMPAIGN
		]
			? `${cookies?.[COOKIE.EXPIRED_OR_HAS_CLAIMED_CAMPAIGN]};`
			: '';
		setCookie(
			params?.ctx || {},
			COOKIE.EXPIRED_OR_HAS_CLAIMED_CAMPAIGN,
			`${existingExpiredList}${
				params?.campaignName ?? campaignFromCookie ?? ''
			}`,
			{
				expires: new Date(Date.now() + TIME.IN_WEEK * 3),
				path: '/',
				secure: true,
			},
		);
		// Delete the campaign related cookies
		destroyCookie(params?.ctx || {}, COOKIE.DISCOUNT_CAMPAIGN, {
			path: '/',
			secure: true,
		});
		destroyCookie(params?.ctx || {}, COOKIE.CAMPAIGN_EXPIRY, {
			path: '/',
			secure: true,
		});
	} catch (e) {
		sendCoralogixLog({
			title: '[Campaign]: Failed to mark campaign as claimed or expired',
			severity: LOG_LEVELS.INFO as any,
			metaData: {
				error: e,
				campaignName: params?.campaignName,
			},
		});
	}
};

export const getDiscountSubText = (
	isSignedIn: boolean,
	discountInfo: TDiscountInfo,
): string => {
	if (isSignedIn) {
		const hasMin = !!discountInfo.minOrderValue;
		const hasMax = !!discountInfo.maxDiscountValue;
		switch (true) {
			case hasMin && hasMax:
				return `${strings.formatString(
					strings.CAMPAIGN.ON_EXPERIENCES_ABOVE,
					discountInfo.minOrderValue,
				)} | ${strings.formatString(
					strings.CAMPAIGN.UP_TO,
					discountInfo.maxDiscountValue,
				)}`;
			case hasMin:
				return strings.formatString(
					strings.CAMPAIGN.ON_EXPERIENCES_ABOVE,
					discountInfo.minOrderValue,
				);
			case hasMax:
				return strings.formatString(
					strings.CAMPAIGN.UP_TO,
					discountInfo.maxDiscountValue,
				);
			default:
				return '';
		}
	}

	return discountInfo.maxDiscountValue
		? strings.formatString(
				strings.CAMPAIGN.GET_UP_TO,
				discountInfo.maxDiscountValue,
		  )
		: '';
};

export const isStickyBannerAllowedPage = (location: BaseRouter) => {
	return !STICKY_BANNER_RESTRICTED_PAGES.some(page =>
		checkRouteMatch(page, location),
	);
};

export const handleCouponErrorForCampaign = ({
	state,
	dispatch,
	err,
	couponCode,
}: {
	state?: any;
	dispatch: Dispatch<any>;
	err?: any;
	couponCode?: string;
}) => {
	// Remove campaign banner if coupon is already claimed
	try {
		if (
			!couponCode ||
			err?.code !== COUPON_ERROR.LIMIT_REACHED_ERROR_CODE
		) {
			return;
		}
		const { discountInfo } = getCampaignDetails(state);
		if (!discountInfo) return;

		if (couponCode === discountInfo.discountCode) {
			dispatch(setCampaignClaimed());
		}
	} catch (e) {
		sendCoralogixLog({
			title: '[Campaign]: Failed to handle coupon error',
			severity: LOG_LEVELS.INFO as any,
			metaData: {
				error: e,
			},
		});
	}
};

const getCampaignConfig = (campaignName: string) => {
	const campaignKey = CAMPAIGN_NAME_TO_KEY[campaignName];
	if (!campaignKey) return null;
	return CAMPAIGN_CONFIG[campaignKey];
};
