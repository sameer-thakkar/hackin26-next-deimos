import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { GroupChannelModule } from '@sendbird/chat/groupChannel';
import { TypingIndicatorType } from '@sendbird/uikit-react';
import SendbirdChatProvider from '@sendbird/uikit-react/SendbirdProvider';

import { isDevelopmentEnvironment } from 'Utils/envUtils';
import { closeSendbirdOverlay, getSendbirdAppID } from 'Utils/sendbirdUtils';
import {
	getIsSendbirdOverlayOpen,
	getSendbirdUserContextSlice,
} from 'Utils/stateUtils';

import '@sendbird/uikit-react/dist/index.css';

import { SendbirdChatScreen } from './SendbirdChat';

interface ISendbirdProviderWrapper {
	isDesktop: boolean;
	promptText: string;
	setChatScreenActiveStatus: (_: boolean) => void;
}

const SENDBIRD_APP_ID = getSendbirdAppID();

export const SendbirdProviderWrapper: React.FC<
	ISendbirdProviderWrapper
> = props => {
	const { isDesktop, ...restProps } = props;
	const dispatch = useDispatch();
	const { sendbirdUser } = useSelector(state => {
		return {
			isSendbirdOverlayOpen: getIsSendbirdOverlayOpen(state),
			sendbirdUser: getSendbirdUserContextSlice(state),
		};
	});
	const userEmail = sendbirdUser?.email;
	const userNickname = sendbirdUser?.name;
	const handleCloseOverlay = () => {
		closeSendbirdOverlay(dispatch);
	};

	if (!userEmail || !userNickname) {
		handleCloseOverlay();
		return null;
	}

	const sendbirdChatProviderProps = {
		appId: SENDBIRD_APP_ID,
		userId: userEmail,
		nickname: userNickname,
		uikitOptions: {
			groupChannel: {
				typingIndicatorTypes: new Set([
					TypingIndicatorType.Text,
					TypingIndicatorType.Bubble,
				]),
				enableTypingIndicator: true,
				enableReactions: false,
				enableMention: false,
				enableOgtag: false,
				enableVoiceMessage: false,
			},
		},
		sdkInitParams: {
			modules: [new GroupChannelModule()],
			debugMode: isDevelopmentEnvironment(),
			localCacheEnabled: false,
		},
		breakpoint: true,
	};

	return (
		<SendbirdChatProvider {...sendbirdChatProviderProps}>
			<SendbirdChatScreen {...restProps} />
		</SendbirdChatProvider>
	);
};
