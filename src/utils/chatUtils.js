const openChatPopUp = () => {
	window.LC_API.open_chat_window();
};

export const openChat = () => {
	if (window.LC_API && window.LC_API.open_chat_window) {
		openChatPopUp();
	}
};

export const openChatWithCustomMessage = _msg => {
	if (window.LC_API && window.LC_API.open_chat_window) {
		openChatPopUp();
	}
};

const chatLoaded = () => {
	if (window.LC_API) {
		window.LC_API.on_before_load = () => {
			window.LC_API.hide_chat_window();
		};
	}
};

const loadLiveChatScript = isDelayed => {
	const lc = document.createElement('script');
	lc.type = 'text/javascript';
	lc.async = true;
	lc.src = 'https://cdn.livechatinc.com/tracking.js';
	const s = document.getElementsByTagName('script')[0];
	s.parentNode.insertBefore(lc, s);
	if (isDelayed) {
		lc.addEventListener('load', chatLoaded);
	}
};

export const loadChat = ({ isDelayed, isMobile }) => {
	/* eslint-disable */
	window.__lc = window.__lc || {};
	window.__lc.license = 8339531;
	if (isMobile) {
		window.LC_API = window.LC_API || {};
		window.livechat_chat_started = false;
		window.LC_API.on_before_load = function() {
			window.LC_API.hide_chat_window();
		};
		window.LC_API.on_chat_started = function() {
			window.livechat_chat_started = true;
		};
		window.LC_API.on_chat_window_minimized = function() {
			window.LC_API.hide_chat_window();
		};
		loadLiveChatScript(isDelayed);
	} else if (!window.LC_API) {
		loadLiveChatScript(isDelayed);
	}
};
