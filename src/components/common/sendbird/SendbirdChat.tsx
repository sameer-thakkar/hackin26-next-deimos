import React, { Fragment } from 'react';
import { useSelector } from 'react-redux';
import Channel from '@sendbird/uikit-react/Channel';

import { useSendbirdSDK } from 'Hooks/sendbird/useSendbirdSDK';
import { useBodyScrollLock } from 'Hooks/useBodyScrollLock';
import PlatformUtils from 'Utils/platformUtils';
import { getSendbirdUserContextSlice } from 'Utils/stateUtils';

import { notify } from '../notify';

import { SendbirdChatChannelLoading } from './SendbirdChatChannelLoading';
import { SBChannelWrapperContainer } from './styles';

type TSendbirdError = 'LOGIN_ERROR' | 'CONNECTION_ERROR';

interface ISendbirdChat {
	promptText: string;
	setChatScreenActiveStatus: (_: boolean) => void;
}

const isDesktop = PlatformUtils.isDesktop();
export const SendbirdChatScreen: React.FC<ISendbirdChat> = props => {
	const { promptText, setChatScreenActiveStatus } = props;
	const { sendbirdUser } = useSelector(state => ({
		sendbirdUser: getSendbirdUserContextSlice(state),
	}));

	const closeSendbirdChatScreen = () => {
		setChatScreenActiveStatus(false);
	};

	const handleSendbirdError = (sendbirdError: TSendbirdError) => {
		switch (sendbirdError) {
			case 'LOGIN_ERROR':
				notify.show('Please login to use Fluffy', 'error', 3000);
				break;
			case 'CONNECTION_ERROR':
				notify.show('Failed to connect to Fluffy.', 'error', 3000);
				break;
			default:
				break;
		}

		closeSendbirdChatScreen();
	};

	useBodyScrollLock(!isDesktop);

	/**
	 * Do not want header in the desktop
	 */
	const renderChannelHeader = () => (isDesktop ? <Fragment /> : null);

	const { channel } = useSendbirdSDK(
		sendbirdUser,
		promptText,
		handleSendbirdError,
	);

	if (!channel || !channel?.url) {
		return (
			<SBChannelWrapperContainer>
				<SendbirdChatChannelLoading />
			</SBChannelWrapperContainer>
		);
	}

	return (
		<Channel
			channelUrl={channel?.url as string}
			isMessageGroupingEnabled
			onBackClick={closeSendbirdChatScreen}
			showSearchIcon={false}
			isMultipleFilesMessageEnabled={false}
			//@ts-ignore
			renderChannelHeader={renderChannelHeader}
			renderFileUploadIcon={() => <></>}
			scrollBehavior='smooth'
		/>
	);
};
