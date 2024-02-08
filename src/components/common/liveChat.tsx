import React from 'react';
import { useSelector } from 'react-redux';

import { loadChat } from 'Utils/chatUtils';
import PlatformUtils from 'Utils/platformUtils';
import { getDomainConfig } from 'Utils/stateUtils';
import { doesCurrentRouteIncludeString } from 'Utils/urlUtils';

import { LIVE_CHAT_DELAY } from 'Constants/constants';

type Props = {
	isBot?: boolean;
	location?: any;
};

const LiveChat = ({ isBot, location }: Props) => {
	const isLiveChatDisabled = useSelector(
		state => getDomainConfig(state)?.disableLiveChat,
	);

	React.useEffect(() => {
		const isHelpPage = doesCurrentRouteIncludeString('/help', location);

		if (!isBot) {
			isHelpPage || isLiveChatDisabled
				? loadChat({
						isDelayed: false,
						hideChatBubble: true,
				  })
				: setTimeout(() => {
						loadChat({
							isDelayed: false,
							hideChatBubble: PlatformUtils.isDesktop() !== true,
						});
				  }, LIVE_CHAT_DELAY);
		}
	}, [isBot, location, isLiveChatDisabled]);

	return null;
};

export default LiveChat;
