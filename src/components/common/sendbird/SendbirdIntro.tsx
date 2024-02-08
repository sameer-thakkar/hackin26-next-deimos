import React, {
	ChangeEvent,
	Fragment,
	memo,
	MutableRefObject,
	useEffect,
	useRef,
	useState,
} from 'react';
import { useSelector } from 'react-redux';

import {
	trackSuggestedPromptClicked,
	trackTravelAssistantPageViewed,
} from '@headout/aqua';

import {
	SBCloudContainer,
	SBContentContainer,
	SBEmptySpace,
	SBInputBoxContainer,
	SBIntroContentWrapperDesktop,
	SBIntroMobileContainer,
	SBIntroTextContainer,
	SBMobileBackButton,
	SBMobileFullHeader,
	SBMobileHeaderInner,
	SBPromptCardContainer,
	SBPromptSectionContainer,
	SBPromptSectionHeadingContainer,
	SBVideoContainer,
} from 'Components/common/sendbird/styles';
import Video, { VideoTypeProps } from 'Components/common/video';

import { CrossIconWhite } from 'Assets/svg/mobile/bookingPage';
import { LeftArrowSvg } from 'Assets/svg/productPage';

import { useFluffyPrompts } from 'Hooks/sendbird/useFluffyPrompts';
import { useBodyScrollLock } from 'Hooks/useBodyScrollLock';
import { getImgixUrl } from 'Utils/imageUtils';
import { SB_INPUT_BOX_PLACEHOLDER } from 'Utils/sendbirdUtils';
import { getIsSendbirdOverlayOpen } from 'Utils/stateUtils';

import { SENDBIRD_MASCOT } from 'Constants/constants';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';

import Conditional from '../conditional';
import { notify } from '../notify';

import { CloudSVG } from './assets/svgs/Cloud';
import { SendbirdPromptCardCarousel } from './PromptCarousel';

const SB_MASCOT_VIDEO_DIMENSIONS = {
	height: 250,
	width: 450,
};

const SB_PLACEHOLDER_IMAGE_DIMENSIONS = {
	height: 400,
	width: 450,
};

const MOBILE_BACK_BTN_DIMENSIONS = 16;
const SCROLL_UPTO = 150;
const DESKTOP_CLOSE_ICON_DIMENSIONS = 16;

const MASCOT_FALLBACK_IMAGE_OBJECT = {
	url: getImgixUrl({
		url: SENDBIRD_MASCOT.PLACEHOLDER_IMAGE_URL,
		height: SB_PLACEHOLDER_IMAGE_DIMENSIONS.height,
		width: SB_PLACEHOLDER_IMAGE_DIMENSIONS.width,
	}),
	altText: 'Navigate effortlessly with your travel buddy Fluffy!',
};

const VIDEO_PROPS: VideoTypeProps = {
	url: getImgixUrl({
		url: SENDBIRD_MASCOT.VIDEO_URL,
		height: SB_MASCOT_VIDEO_DIMENSIONS.height,
		width: SB_MASCOT_VIDEO_DIMENSIONS.width,
	}),
	fallbackImage: MASCOT_FALLBACK_IMAGE_OBJECT,
	isMuted: true,
	shouldAutoPlay: true,
	isLooped: true,
	currentlyPlaying: true,
	useVideoPoster: true,
	height: SB_MASCOT_VIDEO_DIMENSIONS.height,
	width: SB_MASCOT_VIDEO_DIMENSIONS.width,
};

const getIntroScreenHeaderText = (isDesktop: boolean) => {
	if (isDesktop) {
		return (
			<>
				<p className='navigate-dubai-desktop-heading'>
					{strings.SENDBIRD.INTRO.READY}
				</p>
				<p className='navigate-dubai-desktop-heading'>
					{strings.SENDBIRD.INTRO.COVERED}
				</p>
				<p className='know-it-all-desktop'>
					{strings.SENDBIRD.INTRO.FROM_ATTRACTIONS}
				</p>
				<p className='know-it-all-desktop mt-0'>
					{strings.SENDBIRD.INTRO.GOT_DETAILS}
				</p>
			</>
		);
	}

	return (
		<>
			<p className='navigate-dubai-heading'>
				{strings.SENDBIRD.INTRO.NAVIGATE_DUBAI}
			</p>
			<p className='know-it-all'>{strings.SENDBIRD.INTRO.KNOW_BUDDY}</p>
		</>
	);
};

interface ISendbirdContent {
	promptText: string;
	isDesktop: boolean;
	updatePromptText: (_: string) => void;
	setChatScreenActiveStatus: (_: boolean) => void;
}

const SendbirdIntroContentSection: React.FC<ISendbirdContent> = props => {
	const {
		updatePromptText,
		setChatScreenActiveStatus,
		promptText,
		isDesktop,
	} = props;
	const [isEmptyErrorShown, setIsEmptyErrorShown] = useState<boolean>(false);
	const inputFieldRef = useRef() as MutableRefObject<HTMLInputElement>;
	const { prompts, isLoading: arePromptsLoading } = useFluffyPrompts();

	const focusInput = () => {
		inputFieldRef?.current?.focus();
	};

	const openSendbirdChatScreen = (
		event?: React.MouseEvent<HTMLButtonElement, MouseEvent>,
	) => {
		if (event) {
			event.preventDefault?.();
			event.stopPropagation?.();
			focusInput();
		}

		const inputFieldValue = inputFieldRef?.current?.value || '';
		if (!inputFieldValue || inputFieldValue?.length === 0) {
			setIsEmptyErrorShown(true);
			if (isDesktop) {
				notify.show('Please ask a question to proceed', 'error', 3000);
			}
		} else {
			setChatScreenActiveStatus(true);
		}
	};

	const handleKeyboardEnterPress = (target: React.KeyboardEvent) => {
		if (target.key === 'Enter') {
			openSendbirdChatScreen();
		}
	};

	const handleInputChange = (event: ChangeEvent<HTMLInputElement>) => {
		const inputFieldValue = event.target.value || '';
		updatePromptText(inputFieldValue);

		if (
			inputFieldValue &&
			inputFieldValue.length > 0 &&
			isEmptyErrorShown
		) {
			setIsEmptyErrorShown(false);
		}
	};

	const handlePromptCardClick = (_prompt: string) => {
		updatePromptText(_prompt);
		setChatScreenActiveStatus(true);
		trackSuggestedPromptClicked(_prompt);
	};

	useEffect(() => {
		trackTravelAssistantPageViewed();
	}, []);

	return (
		<>
			<SBVideoContainer>
				<Video {...VIDEO_PROPS} />
			</SBVideoContainer>
			<SBCloudContainer>
				<CloudSVG />
			</SBCloudContainer>
			<SBContentContainer>
				<SBIntroTextContainer>
					{getIntroScreenHeaderText(isDesktop)}
				</SBIntroTextContainer>
				<SBPromptSectionContainer $isDesktop={isDesktop}>
					<SBPromptSectionHeadingContainer>
						<span className='gradient-line left-gradient-line' />
						<p className='prompt-section-container-heading'>
							{strings.SENDBIRD.INTRO.ASK_THIS}
						</p>
						<span className='gradient-line right-gradient-line' />
					</SBPromptSectionHeadingContainer>
					<SBPromptCardContainer isDesktop={isDesktop}>
						<SendbirdPromptCardCarousel
							isDesktop={isDesktop}
							prompts={prompts}
							arePromptsLoading={arePromptsLoading}
							onPromptCardClick={handlePromptCardClick}
						/>
					</SBPromptCardContainer>
				</SBPromptSectionContainer>
				<SBEmptySpace />
				<Conditional if={isEmptyErrorShown && !isDesktop}>
					<p className='empty-input-error-text'>
						Ask any question to proceed
					</p>
				</Conditional>
			</SBContentContainer>
			<div className='input-box-container-wrapper'>
				<SBInputBoxContainer
					$isError={isEmptyErrorShown}
					onClick={focusInput}
				>
					<input
						type='text'
						value={promptText}
						onChange={handleInputChange}
						placeholder={SB_INPUT_BOX_PLACEHOLDER}
						onKeyDown={handleKeyboardEnterPress}
						ref={inputFieldRef}
					/>
					<button
						className='enter-button'
						onClick={openSendbirdChatScreen}
					>
						Enter
					</button>
				</SBInputBoxContainer>
			</div>
		</>
	);
};

interface ISendbirdIntro {
	isDesktop: boolean;
	promptText: string;
	updatePromptText: (_: string) => void;
	setChatScreenActiveStatus: (_: boolean) => void;
	handleCloseOverlay: () => void;
}

const SendbirdIntro: React.FC<ISendbirdIntro> = memo(props => {
	const {
		isDesktop,
		updatePromptText,
		setChatScreenActiveStatus,
		handleCloseOverlay,
		promptText,
	} = props;
	const [showFullHeader, setShowFullHeader] = useState<boolean>(false);
	const containerRef = useRef<HTMLDivElement>(null);
	const { isSendbirdOverlayOpen } = useSelector(state => {
		return {
			isSendbirdOverlayOpen: getIsSendbirdOverlayOpen(state),
		};
	});
	const shouldEnableBodyLock = !isDesktop && isSendbirdOverlayOpen;

	const handleBackButtonTap = () => {
		handleCloseOverlay();
	};

	useBodyScrollLock(shouldEnableBodyLock);

	//scroll observer for navbar
	useEffect(() => {
		if (isDesktop) {
			return;
		}

		const mobileContainerRef = containerRef.current;
		const handleScroll = () => {
			if (mobileContainerRef) {
				setShowFullHeader(mobileContainerRef.scrollTop > SCROLL_UPTO);
			}
		};

		if (mobileContainerRef) {
			mobileContainerRef.addEventListener('scroll', handleScroll, {
				passive: true,
			});
		}

		return () => {
			if (mobileContainerRef) {
				mobileContainerRef.removeEventListener('scroll', handleScroll);
			}
		};
	}, []);

	if (isDesktop) {
		return (
			<SBIntroContentWrapperDesktop>
				<div className='cross-icon' onClick={handleCloseOverlay}>
					<CrossIconWhite
						height={DESKTOP_CLOSE_ICON_DIMENSIONS}
						width={DESKTOP_CLOSE_ICON_DIMENSIONS}
						stroke={colors.BRAND_COLORS.WHITE}
					/>
				</div>
				<div className='inner-content'>
					<SendbirdIntroContentSection
						isDesktop
						promptText={promptText}
						updatePromptText={updatePromptText}
						setChatScreenActiveStatus={setChatScreenActiveStatus}
					/>
				</div>
			</SBIntroContentWrapperDesktop>
		);
	}

	return (
		<SBIntroMobileContainer ref={containerRef}>
			<SBMobileFullHeader $isHeaderVisible={showFullHeader}>
				<SBMobileHeaderInner>
					<SBMobileBackButton onClick={handleBackButtonTap}>
						<LeftArrowSvg
							height={MOBILE_BACK_BTN_DIMENSIONS}
							width={MOBILE_BACK_BTN_DIMENSIONS}
							stroke={colors.SLATE_BLACK}
						/>
					</SBMobileBackButton>
				</SBMobileHeaderInner>
			</SBMobileFullHeader>
			<SendbirdIntroContentSection
				isDesktop={false}
				promptText={promptText}
				updatePromptText={updatePromptText}
				setChatScreenActiveStatus={setChatScreenActiveStatus}
			/>
		</SBIntroMobileContainer>
	);
});

SendbirdIntro.displayName = 'SendbirdIntro';

export { SendbirdIntro };
