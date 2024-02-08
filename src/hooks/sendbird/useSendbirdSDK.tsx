import { useEffect, useRef, useState } from 'react';
import { useDispatch } from 'react-redux';
import { UserUpdateParams } from '@sendbird/chat';
import {
	GroupChannel,
	GroupChannelCreateParams,
} from '@sendbird/chat/groupChannel';
import {
	sendbirdSelectors,
	useSendbirdStateContext,
} from '@sendbird/uikit-react';
import { useChannelContext } from '@sendbird/uikit-react/Channel/context';

import { trackTravelAssistantChatStarted } from '@headout/aqua';

import { getSendbirdBotID, TSendbirdError } from 'Utils/sendbirdUtils';

import { setHasUserInteractedWithChatScreen } from 'Actions/sendbird';

interface IUserData {
	email?: string;
	name?: string;
}

const SENDBIRD_BOT_ID = getSendbirdBotID();
const GROUP_CONVERSATION_NAME = 'Fluffy';

export const useSendbirdSDK = (
	{ email, name }: IUserData,
	message: string,
	handleError: (_error: TSendbirdError) => void,
) => {
	const [channel, setChannel] = useState<GroupChannel | null>(null);
	const SDKInitializationRef = useRef<boolean>(false);
	const dispatch = useDispatch();

	const sendbirdStore = useSendbirdStateContext();
	const sendbirdSDK = sendbirdSelectors.getSdk(sendbirdStore);
	const channelState = useChannelContext();

	useEffect(() => {
		if (!email || !name) {
			handleError('LOGIN_ERROR');
			return;
		}

		const establishConnection = async () => {
			try {
				await sendbirdSDK.connect(email);
				await sendbirdSDK.setChannelInvitationPreference(true);
				const userUpdateParams: UserUpdateParams = {
					nickname: name,
				};
				await sendbirdSDK.updateCurrentUserInfo(userUpdateParams);
				const groupChannelCreateParams: GroupChannelCreateParams = {
					invitedUserIds: [SENDBIRD_BOT_ID, email],
					isDistinct: true,
					name: GROUP_CONVERSATION_NAME,
				};
				const groupChannel: GroupChannel =
					await sendbirdSDK.groupChannel.createChannel(
						groupChannelCreateParams,
					);
				setChannel(groupChannel);

				trackTravelAssistantChatStarted(message);
				SDKInitializationRef.current = true;

				if (message && groupChannel) {
					groupChannel
						.sendUserMessage({
							message,
						})
						.onSucceeded(sentMessage => {
							const { scrollToMessage } = channelState || {};
							const { messageId, createdAt } = sentMessage || {};
							scrollToMessage?.(createdAt, messageId);
							dispatch(setHasUserInteractedWithChatScreen(true));
						});
				}
			} catch (error) {
				handleError('CONNECTION_ERROR');
			}
		};

		const isSDKAvailable =
			sendbirdSDK && Object.keys(sendbirdSDK).length > 0;
		const isSDKInitialized = SDKInitializationRef.current;

		if (isSDKAvailable && !isSDKInitialized) {
			establishConnection();
		}

		return () => {
			if (isSDKAvailable) {
				sendbirdSDK.disconnectWebSocket();
				sendbirdSDK.disconnect();
			}
		};
	}, [sendbirdSDK]);

	return { channel };
};
