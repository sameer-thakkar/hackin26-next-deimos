import React from 'react';
import { useSelector } from 'react-redux';

import PlatformUtils from 'Utils/platformUtils';
import { getDomainConfig } from 'Utils/stateUtils';
import { isConfirmationPageUrl, isHelpPageUrl } from 'Utils/urlUtils';
import { initializeZenchat, ZendeskApi } from 'Utils/zenchatUtils';

interface IZendeskChat {
	isBot?: boolean;
	location?: any;
	isZendeskChatEnabled?: boolean;
}

let timeoutId: NodeJS.Timeout;
const isDesktop = PlatformUtils.isDesktop();
const ZendeskChat: React.FC<React.PropsWithChildren<IZendeskChat>> = props => {
	const { isBot = false, isZendeskChatEnabled = false, location } = props;
	const pathname = location?.pathname || '';

	const isHelpPage = isHelpPageUrl(pathname);
	const isConfirmationPage = isConfirmationPageUrl(pathname);

	const isChatInitializedRef = React.useRef(false);

	const { zendeskChatDisableStatusFromStore } = useSelector(state => {
		return {
			zendeskChatDisableStatusFromStore:
				getDomainConfig(state)?.disableLiveChat,
		};
	});

	const shouldHideZenchatWidget = React.useMemo(() => {
		return (
			isHelpPage ||
			isConfirmationPage ||
			zendeskChatDisableStatusFromStore ||
			!isDesktop ||
			!isZendeskChatEnabled
		);
	}, [
		isConfirmationPage,
		isHelpPage,
		isZendeskChatEnabled,
		zendeskChatDisableStatusFromStore,
	]);

	/**
	 * Shows the chat widget
	 */
	const showWidget = React.useCallback(() => {
		ZendeskApi('messenger', 'show');
	}, []);

	/**
	 * Hides the chat widget
	 */
	const hideWidget = React.useCallback(() => {
		ZendeskApi('messenger', 'hide');
	}, []);

	React.useEffect(() => {
		if (isBot || shouldHideZenchatWidget) return;

		if (!isChatInitializedRef.current) {
			timeoutId = setTimeout(initializeZenchat, 5000);
			isChatInitializedRef.current = true;
		}

		return () => {
			if (timeoutId) {
				clearTimeout(timeoutId);
				isChatInitializedRef.current = false;
			}
		};
	}, [isBot, shouldHideZenchatWidget]);

	React.useEffect(() => {
		if (shouldHideZenchatWidget) {
			hideWidget();
		} else {
			showWidget();
		}
	}, [hideWidget, shouldHideZenchatWidget, showWidget]);

	return null;
};

export default ZendeskChat;
