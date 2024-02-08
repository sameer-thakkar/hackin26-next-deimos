import DOMPurify from 'dompurify';

import { SALES_TRACKER_ID } from 'Constants/constants';

import { getLiveChatLicenceKey } from './keyUtils';

const openChatPopUp = () => {
	(window as any).LC_API.open_chat_window();
};

const trackLiveChatSales = (customVariables: any) => {
	(window as any).LC_API.trigger_sales_tracker(
		SALES_TRACKER_ID,
		customVariables,
	);
};

export const openChat = () => {
	if ((window as any).LC_API && (window as any).LC_API.open_chat_window) {
		openChatPopUp();
	}
};

export const openChatWithCustomMessage = (_msg: any) => {
	if ((window as any).LC_API && (window as any).LC_API.open_chat_window) {
		openChatPopUp();
	}
};

export const openChatWithCustomVariables = (customVariables: any) => {
	if (
		typeof window !== 'undefined' &&
		(window as any).LC_API &&
		(window as any).LC_API.set_custom_variables
	) {
		(window as any).LC_API.params = (
			window as any
		).LC_API.set_custom_variables(customVariables);
		(window as any).LC_API.params = customVariables;
		openChatPopUp();
	}
};

const chatLoaded = () => {
	if ((window as any).LC_API) {
		(window as any).LC_API.on_before_load = () => {
			(window as any).LC_API.hide_chat_window();
		};
	}
};

const triggerSalesTracking = (customVariables: any) => {
	if ((window as any).LC_API) {
		(window as any).LC_API.on_after_load = () => {
			trackLiveChatSales(customVariables);
		};
	}
};

const triggerOnChatWindowOpen = (hideForm: any) => {
	if ((window as any).LC_API) {
		(window as any).LC_API.on_chat_window_opened = () => {
			hideForm();
		};
		(window as any).LC_API.on_after_load = () => {
			if ((window as any).LC_API.chat_running()) {
				hideForm();
			}
		};
	}
};

const loadLiveChatScript = (
	isDelayed: any,
	trackSales: any,
	customVariables: any,
) => {
	const lc = document.createElement('script');
	lc.type = 'text/javascript';
	lc.defer = true;
	lc.src = 'https://cdn.livechatinc.com/tracking.js';
	const s = document.getElementsByTagName('script')[0];
	// @ts-expect-error TS(2531): Object is possibly 'null'.
	s.parentNode.insertBefore(lc, s);
	if (isDelayed) {
		lc.addEventListener('load', chatLoaded);
	}
	if (trackSales) {
		lc.addEventListener('load', () =>
			triggerSalesTracking(customVariables),
		);
	}
};

export const loadChat = ({
	isDelayed,
	trackSales,
	customVariables,
	hideChatBubble,
}: any) => {
	/* eslint-disable */
	(window as any).__lc = (window as any).__lc || {};
	(window as any).__lc.license = getLiveChatLicenceKey();
	if (hideChatBubble) {
		(window as any).LC_API = (window as any).LC_API || {};
		(window as any).livechat_chat_started = false;
		(window as any).LC_API.on_before_load = function () {
			(window as any).LC_API.hide_chat_window();
		};
		(window as any).LC_API.on_chat_started = function () {
			(window as any).livechat_chat_started = true;
		};
		(window as any).LC_API.on_chat_window_minimized = function () {
			(window as any).LC_API.hide_chat_window();
		};
		loadLiveChatScript(isDelayed, trackSales, customVariables);
	} else if (!(window as any).LC_API) {
		loadLiveChatScript(isDelayed, trackSales, customVariables);
	}
};

export const getLiveChatUrlViaGroup = (group: number) =>
	`https://secure.livechatinc.com/licence/8339531/v2/open_chat.cgi?groups=${group}`;

export const hideChatWidget = () => {
	const chatContainer = document.getElementById('chat-widget-container');
	if (!chatContainer) return;
	chatContainer.style.display = 'none';
};

export const addStyleToHideChatWidget = () => {
	if (!document.getElementById('hideChatWidgetStyle')) {
		const styleTag = document.createElement('style');
		styleTag.id = 'hideChatWidgetStyle';
		styleTag.innerHTML = DOMPurify.sanitize(
			`#chat-widget-container { display: none; }`,
		);
		document.head.appendChild(styleTag);

		return () => {
			document.head.removeChild(styleTag);
		};
	}

	return () => {};
};
