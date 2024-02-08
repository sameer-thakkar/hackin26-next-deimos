import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import PlatformUtils from 'Utils/platformUtils';
import { closeSendbirdOverlay, getAdjustedHeight } from 'Utils/sendbirdUtils';
import {
	getIsSendbirdOverlayOpen,
	getSendbirdDesktopOverlayExitAnimation,
} from 'Utils/stateUtils';

import {
	setEnableSendbirdDesktopOverlayExitAnimation,
	setHasUserInteractedWithChatScreen,
} from 'Actions/sendbird';

import { SendbirdIntro } from './SendbirdIntro';
import { SendbirdProviderWrapper } from './SendbirdProviderWrapper';
import {
	SBIntroDesktopInnerContainer,
	SBScreenHandlerContainer,
} from './styles';

interface ICommonInnerContentWrapper {
	isDesktop: boolean;
	promptText: string;
	isSendbirdChatScreenActive: boolean;
	updatePromptText: (text: string) => void;
	setChatScreenActiveStatus: (status: boolean) => void;
	handleCloseOverlay: () => void;
}

const CommonInnerContentWrapper: React.FC<ICommonInnerContentWrapper> = ({
	isDesktop,
	isSendbirdChatScreenActive,
	promptText,
	setChatScreenActiveStatus,
	updatePromptText,
	handleCloseOverlay,
}) => (
	<>
		{isSendbirdChatScreenActive ? (
			<SendbirdProviderWrapper
				isDesktop={isDesktop}
				promptText={promptText}
				setChatScreenActiveStatus={setChatScreenActiveStatus}
			/>
		) : (
			<SendbirdIntro
				isDesktop={isDesktop}
				promptText={promptText}
				updatePromptText={updatePromptText}
				setChatScreenActiveStatus={setChatScreenActiveStatus}
				handleCloseOverlay={handleCloseOverlay}
			/>
		)}
	</>
);

let timeoutId: NodeJS.Timeout;
const SCALEDOWN_CLASSNAME = 'scale-down-to-0';

export const SendbirdScreenHandler = () => {
	const [promptText, setPromptText] = useState<string>('');
	const [isSendbirdChatScreenActive, setIsSendbirdChatScreenActive] =
		useState<boolean>(false);

	const desktopContentContainerRef = useRef<HTMLDivElement>(null);

	const isDesktop = useMemo(() => PlatformUtils.isDesktop(), []);

	const dispatch = useDispatch();
	const { isSendbirdOverlayOpen, enableDesktopExitAnimation } = useSelector(
		state => {
			return {
				isSendbirdOverlayOpen: getIsSendbirdOverlayOpen(state),
				enableDesktopExitAnimation:
					getSendbirdDesktopOverlayExitAnimation(state),
			};
		},
	);

	const updatePromptText = (_prompt: string) => {
		setPromptText(_prompt);
	};

	const setChatScreenActiveStatus = (_status: boolean) => {
		setIsSendbirdChatScreenActive(_status);
	};

	const handleCloseOverlay = () => {
		if (!isDesktop) {
			closeSendbirdOverlay(dispatch);
			return;
		}

		dispatch(setEnableSendbirdDesktopOverlayExitAnimation(true));
		clearTimeout(timeoutId);
		timeoutId = setTimeout(() => {
			closeSendbirdOverlay(dispatch);
		}, 250);
	};

	useEffect(() => {
		if (isSendbirdOverlayOpen) {
			if (isDesktop) {
				dispatch(setEnableSendbirdDesktopOverlayExitAnimation(false));
			}

			dispatch(setHasUserInteractedWithChatScreen(false));
		}
	}, [dispatch, isSendbirdOverlayOpen]);

	useEffect(() => {
		if (typeof window !== 'undefined') {
			window.history.pushState({ sendbirdOverlayOpen: true }, '');
		}
	}, [isSendbirdOverlayOpen]);

	useEffect(() => {
		if (typeof window !== 'undefined') {
			window.addEventListener('popstate', handleCloseOverlay);
		}

		return () => {
			window.removeEventListener('popstate', handleCloseOverlay);
		};
	}, [isSendbirdOverlayOpen]);

	useEffect(() => {
		if (!isSendbirdOverlayOpen) {
			if (promptText) {
				setPromptText('');
			}

			if (isSendbirdChatScreenActive) {
				setIsSendbirdChatScreenActive(false);
			}
		}
	}, [isSendbirdOverlayOpen]);

	useEffect(() => {
		if (!isDesktop) {
			return;
		}

		if (enableDesktopExitAnimation) {
			const desktopContainerClassList =
				desktopContentContainerRef?.current?.classList;
			if (!desktopContainerClassList?.contains(SCALEDOWN_CLASSNAME)) {
				desktopContainerClassList?.add(SCALEDOWN_CLASSNAME);
			}
		}
	}, [enableDesktopExitAnimation]);

	if (!isSendbirdOverlayOpen) {
		return null;
	}

	const commonIntroProps: ICommonInnerContentWrapper = {
		isDesktop,
		isSendbirdChatScreenActive,
		promptText,
		setChatScreenActiveStatus,
		updatePromptText,
		handleCloseOverlay,
	};

	if (isDesktop) {
		return (
			<SBIntroDesktopInnerContainer
				$height={getAdjustedHeight(window)}
				$isChatScreen={isSendbirdChatScreenActive}
				ref={desktopContentContainerRef}
			>
				<CommonInnerContentWrapper {...commonIntroProps} />
			</SBIntroDesktopInnerContainer>
		);
	}

	return (
		<SBScreenHandlerContainer>
			<CommonInnerContentWrapper {...commonIntroProps} />
		</SBScreenHandlerContainer>
	);
};
