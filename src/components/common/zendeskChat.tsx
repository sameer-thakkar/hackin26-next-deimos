import { useEffect } from 'react';
import { useRouter } from 'next/router';

import { initializeZenchat, ZendeskApi } from '@headout/aqua'; // TODO: Remove this dependency

import { useAppSelector } from 'Hooks/useAppSelector';
import PlatformUtils from 'Utils/platformUtils';
import { getDomainConfig } from 'Utils/stateUtils';
import {
	isCartRecommendationsPageUrl,
	isConfirmationPageUrl,
	isHelpPageUrl,
} from 'Utils/urlUtils';

import { DEX_PN_ROUTE } from 'Constants/constants';

interface IZendeskChat {
	isBot?: boolean;
	location?: any;
	isZendeskChatEnabled?: boolean;
}

const isDesktop = PlatformUtils.isDesktop();
const ZendeskChat: React.FC<React.PropsWithChildren<IZendeskChat>> = props => {
	const { isBot = false, isZendeskChatEnabled = false } = props;
	const router = useRouter();
	const { pathname, query } = router;
	const isHelpPage = isHelpPageUrl(pathname);
	const isConfirmationPage = isConfirmationPageUrl(pathname);
	const isCartRecommendationsPage = isCartRecommendationsPageUrl(pathname);
	const isEmbeddableVoucherPage = pathname === '/voucher/embed';
	const isDexPnPage = pathname === DEX_PN_ROUTE;

	const { zendeskChatDisableStatusFromStore } = useAppSelector(state => ({
		zendeskChatDisableStatusFromStore:
			getDomainConfig(state)?.disableLiveChat,
	}));

	// const shouldHideZenchatWidget = useMemo(
	// 	() =>
	// 		isHelpPage ||
	// 		isConfirmationPage ||
	// 		isEmbeddableVoucherPage ||
	// 		zendeskChatDisableStatusFromStore ||
	// 		isCartRecommendationsPage ||
	// 		isDexPnPage ||
	// 		!isDesktop ||
	// 		!isZendeskChatEnabled,
	// 	[
	// 		isConfirmationPage,
	// 		isHelpPage,
	// 		isZendeskChatEnabled,
	// 		zendeskChatDisableStatusFromStore,
	// 		isCartRecommendationsPage,
	// 		isDexPnPage,
	// 	],
	// );

	const shouldHideZenchatWidget = true;

	const showWidget = () => {
		ZendeskApi('messenger', 'show');
	};

	const hideWidget = () => {
		ZendeskApi('messenger', 'hide');
	};

	const onZenchatSilentLoad = () => {
		if (query?.chatWithUs) {
			ZendeskApi('messenger', 'show');
			ZendeskApi('messenger', 'open');
			return;
		}

		ZendeskApi('messenger', shouldHideZenchatWidget ? 'hide' : 'show');
		ZendeskApi('messenger', 'close');
	};

	useEffect(() => {
		if (isBot || !isZendeskChatEnabled) return;
		initializeZenchat(onZenchatSilentLoad);
	}, [isBot, isZendeskChatEnabled]);

	useEffect(() => {
		if (!isZendeskChatEnabled) return;

		if (shouldHideZenchatWidget) {
			hideWidget();
		} else {
			showWidget();
		}
	}, [shouldHideZenchatWidget, isZendeskChatEnabled]);

	return null;
};

export default ZendeskChat;
