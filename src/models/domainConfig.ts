import { Record } from 'immutable';
import CashbackConfig from './domainConfig/cashbackConfig';
import CategoryConfig from './domainConfig/categoryConfig';
import LoginConfig from './domainConfig/loginConfig';
import LogoConfig from './domainConfig/logo';
import PrivacyPolicyConfig from './domainConfig/privacyPolicyConfig';
import SEOConfig from './domainConfig/SEOConfig';
import TermsOfUsageConfig from './domainConfig/termsOfUsageConfig';
import UserSubscriptionBoxConfig from './domainConfig/userSubscriptionBoxConfig';

class DomainConfig extends Record(
	{
		cashback: new CashbackConfig(),
		category: new CategoryConfig(),
		domainType: '',
		faviconUrl: '',
		login: new LoginConfig(),
		logo: new LogoConfig(),
		privacyPolicy: new PrivacyPolicyConfig(),
		SEO: new SEOConfig(),
		termsOfUsage: new TermsOfUsageConfig(),
		userSubscriptionBox: new UserSubscriptionBoxConfig(),
		domainLabel: '',
		showFooterOnBookingFlow: true,
		showCitiesList: true,
		showHeadoutPitch: true,
		showCashbackInfo: true,
		showDownloadHeadoutApp: true,
		showSearch: true,
		showFooter: true,
		showHelpLink: true,
		showHeadoutPromise: true,
		showWishlist: false,
		showWhyHeadoutBlock: true,
	},
	'DomainConfig',
) {
	public logo: LogoConfig;
	public cashback: CashbackConfig;
	public userSubscriptionBox: UserSubscriptionBoxConfig;
	public category: CategoryConfig;
	public termsOfUsage: TermsOfUsageConfig;
	public privacyPolicy: PrivacyPolicyConfig;
	public login: LoginConfig;
	public SEO: SEOConfig;
	public faviconUrl: string;
	public domainType: string;
	public domainLabel: string;
	public showFooterOnBookingFlow: boolean;
	public showFooter: boolean;
	public showHeadoutPitch: boolean;
	public showCitiesList: boolean;
	public showHelpLink: boolean;
	public showWishlist: boolean;
	public showHeadoutPromise: boolean;
	public showSearch: boolean;
	public showCashbackInfo: boolean;
	public showDownloadHeadoutApp: boolean;
	public showWhyHeadoutBlock: boolean;
}

export default DomainConfig;
