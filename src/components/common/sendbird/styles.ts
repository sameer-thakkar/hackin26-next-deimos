import styled, { css, keyframes } from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

/**
 * Keyframes
 */
const slideIn = keyframes`
  from {
    transform: translateY(150%);
  }
  to {
    transform: translateY(0);
  }
`;

const growUp = keyframes`
	from {
		transform: scale(0);
	}
	to {
		transform: scale(1);
	}
`;

const growDown = keyframes`
	from {
		transform: scale(1);
	}
	to {
		transform: scale(0);
	}
`;

const upDown = keyframes`
	0% {
    	transform: translateY(0);
  	}
 	50% {
    	transform: translateY(-3px);
  	}
  	100% {
    	transform: translateY(0);
  	}
`;

const fadeIn = keyframes`
	from {
		opacity: 0;
	}
	to {
		opacity: 1;
	}
`;

const slideOut = keyframes`
	from {
		transform: translateY(0);
	}
	to {
    	transform: translateY(150%);
    	opacity: 0;
 	}
`;

const decreaseHeight = keyframes`
	0% {
    	height: 100%; 
    	/* opacity: 1; */
  	}
  	100% {
    	height: 0;
   		/* opacity: 0; */
  	}
`;

const increaseHeight = keyframes`
	0% {
		height: 0;
	}
	100% {
		height: auto;
	}
`;

const progressiveOpactiy = keyframes`
	0%{ 
		opacity: 0;
	}
	50% {
		opacity: 0;
	}
	100% {
		opacity: 1;
	}
`;

/**
 * Styled components
 */
const SBScreenHandlerContainer = styled.div`
	position: fixed;
	top: 0;
	left: 0;
	right: 0;
	z-index: 100005;
	height: 100%;
	min-width: 100vw;
	width: 100vw;
	overflow: hidden;

	.sendbird-chat-header .sendbird-chat-header__right__info {
		display: none !important;
	}
`;

const SBIntroMobileContainer = styled.div`
	background-color: ${colors.BRAND_COLORS.WHITE};
	height: 100%;
	width: 100%;
	overflow: scroll;
	display: flex;
	flex-direction: column;
`;

const SBMobileFullHeader = styled.div<{ $isHeaderVisible: boolean }>`
	position: fixed;
	top: 0;
	right: 0;
	left: 0;
	padding: 1rem 2rem;
	z-index: 100;
	transition: background-color 0.1s linear;

	background-color: ${({ $isHeaderVisible }) =>
		$isHeaderVisible ? `${colors.BRAND_COLORS.WHITE}` : `transparent`};

	${({ $isHeaderVisible }) =>
		$isHeaderVisible &&
		`border-bottom: 1px solid ${colors.GREY.E2}; 
		 border-top: 1px solid ${colors.GREY.E2};
	`}
`;

const SBMobileHeaderInner = styled.div`
	position: relative;
`;

const SBMobileBackButton = styled.div`
	height: 3.6rem;
	width: 3.6rem;
	background-color: ${colors.BRAND_COLORS.WHITE};
	z-index: 100;
	border-radius: 50%;
	display: flex;
	justify-content: center;
	align-items: center;
`;

const SBVideoContainer = styled.div`
	z-index: 0;
	overflow: hidden;

	video {
		height: 250px;
		object-fit: cover;
		transform: scale(1);
		transition: transform linear 50ms;
	}

	img {
		width: 100%;
		height: 100% !important;
		object-fit: cover;
		transition: all linear 200ms;
	}
`;

const SBCloudContainer = styled.div`
	margin-top: -75px;
	z-index: 1;
	position: relative;

	svg {
		width: 100%;
		object-fit: cover;
	}
`;

const SBContentContainer = styled.div`
	flex: 1;
	display: flex;
	flex-direction: column;

	.empty-input-error-text {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM_HEAVY)};
		margin-bottom: 0.6rem;
		color: ${colors.WARNING_RED_1};
		font-feature-settings: 'ss04' on;
		transition: all 0.2s linear;
		padding: 0 2.4rem;
	}
`;

const SBIntroTextContainer = styled.div`
	text-align: center;
	padding: 0 2.4rem;

	.navigate-dubai-heading {
		color: ${colors.GREY[22]};
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_LARGE)};
	}

	.navigate-dubai-desktop-heading {
		color: ${colors.GREY[22]};
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_REGULAR)};
	}

	.know-it-all {
		margin-top: 1.2rem;
		color: ${colors.GREY[44]};
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_MEDIUM)};
	}

	.know-it-all-desktop {
		margin-top: 1.2rem;
		color: ${colors.GREY[44]};
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)};
	}

	.mt-0 {
		margin-top: 0;
	}
`;

const SBPromptSectionContainer = styled.div<{ $isDesktop: boolean }>`
	margin-top: ${({ $isDesktop }) => ($isDesktop ? '2rem' : '3.6rem')};
`;

const SBPromptSectionHeadingContainer = styled.div`
	display: flex;
	align-items: center;
	flex-direction: row;
	align-self: center;
	justify-content: center;
	overflow: hidden;
	padding: 0 2.4rem;

	.prompt-section-container-heading {
		background: linear-gradient(90deg, #306 0%, #8000ff 100%);
		background-clip: text;
		-webkit-background-clip: text;
		-webkit-text-fill-color: transparent;
		${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_REGULAR)};
		text-align: center;
		word-break: break-word;
		white-space: initial;
	}

	.gradient-line {
		width: 2.8rem;
		height: 0.1rem;
	}

	.left-gradient-line {
		margin-right: 0.8rem;
		background: linear-gradient(
			270deg,
			#306 -3.28%,
			rgba(255, 255, 255, 0) 100%
		);
	}

	.right-gradient-line {
		margin-left: 0.8rem;
		background: linear-gradient(
			90deg,
			#306 -3.28%,
			rgba(255, 255, 255, 0) 100%
		);
	}
`;

const SBPromptCardContainer = styled.div<{ isDesktop: boolean }>`
	margin-top: 2.4rem;
	width: inherit;
	${({ isDesktop }) => (isDesktop ? 'margin-bottom: 75px;' : '')};

	.slick-slide {
		margin: 0 12px;
		transition: filter 0.3s ease;
	}

	.slick-list {
		margin: 0 -12px !important;
	}

	.slick-slider {
		overflow: hidden;
	}

	.slick-slide[aria-hidden='true'] {
		opacity: ${props => (props.isDesktop ? 0.5 : 1)};
	}
`;

const SBPromptCard = styled.div<{ $isLoading: boolean; $isDesktop: boolean }>`
	min-height: 1.2rem;
	border-radius: 1.2rem;
	background-image: linear-gradient(
		to bottom,
		${colors.BRAND_COLORS.WHITE},
		${colors.BRAND_COLORS.PURPS}
	);
	margin: 0.1rem 0rem;
	height: 120px !important;
	display: flex !important;
	flex-direction: column;

	.inner-container {
		background-color: ${colors.BRAND_COLORS.WHITE};
		border-radius: 1.2rem;
		margin-bottom: 0.8rem;
		padding: 2.6rem 1.6rem;
		display: flex;
		align-items: center;
		width: 100%;
		flex: 1;
		box-shadow: 0px 4px 8px 0px rgba(0, 0, 0, 0.12),
			0px -1px 2px 0px rgba(0, 0, 0, 0.08);
		justify-content: space-between;
		${({ $isDesktop }) =>
			$isDesktop ? 'padding: 2.6rem 2.4rem;' : 'padding: 2.6rem 1.6rem;'};
	}

	.prompt-text {
		color: ${colors.DARK_PURPLE};
		${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_LARGE)};
		flex: 1;
		-webkit-line-clamp: 3;
		-webkit-box-orient: vertical;
		text-overflow: ellipsis;
		white-space: normal;
		overflow: hidden;
	}

	.right-arrow-container {
		background-color: ${colors.BRAND_COLORS.PURPS};
		border-radius: 50%;
		height: 2.4rem;
		width: 2.4rem;
		margin-left: 1.6rem;
		display: flex;
		justify-content: center;
		align-items: center;
	}

	&:hover {
		cursor: ${({ $isLoading }) => ($isLoading ? 'default' : 'pointer')};
	}
`;

const SBInputBoxContainer = styled.div<{ $isError: boolean }>`
	background: ${colors.WHITE};
	margin: 0 2.4rem 2.4rem;
	display: flex;
	align-items: center;
	white-space: nowrap;
	display: flex;
	padding: 0.8rem 0.8rem 0.8rem 1.6rem;
	border-radius: 8px;
	border: 1px solid ${colors.GREY.E2};
	box-shadow: 0px 2px 8px 0px rgba(0, 0, 0, 0.1),
		0px 0px 1px 0px rgba(0, 0, 0, 0.1);
	transition: all 0.2s linear;
	border-color: ${({ $isError }) =>
		$isError ? `${colors.WARNING_RED_1}` : ` ${colors.GREY.E2}`};

	&:hover {
		cursor: text;
	}

	input {
		${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_LARGE)};
		color: ${colors.GREY['44']};
		outline: none;
		border: none;

		&::placeholder {
			${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_LARGE)};
			color: ${colors.GREY['88']};
			overflow: visible;
		}

		&:focus {
			border: none;
		}
	}

	.enter-button {
		margin-left: auto;
		color: ${colors.BRAND_COLORS.WHITE};
		padding: 1.2rem 1.6rem;
		border-radius: 8px;
		background: linear-gradient(106deg, #6202c4 2.86%, #8000ff 91.8%);
		display: flex;
		justify-content: center;
		align-items: center;
		${getFontDetailsByLabel(TYPE_LABELS.BUTTON_MEDIUM)};
	}
`;

const SBEmptySpace = styled.div`
	min-height: 2.4rem;
	flex: 1;
`;

const SBIntroDesktopContainer = styled.div`
	height: 100%;
	width: 100%;
	position: relative;
	overflow: hidden;
`;

const SBIntroDesktopInnerContainer = styled.div<{
	$height: number | string;
	$isChatScreen: boolean;
}>`
	width: 400px;
	position: fixed;
	right: 20px;
	bottom: 91px;
	height: 88%;
	max-height: 691px;
	opacity: 1;
	border-radius: 1.6rem;
	background-color: ${colors.BRAND_COLORS.WHITE};
	overflow-x: hidden;
	overflow-y: auto;
	border-top: 1px solid var(--Gray-G6, #e2e2e2);
	box-shadow: 0px 4px 8px 0px rgba(0, 0, 0, 0.12),
		0px -1px 2px 0px rgba(0, 0, 0, 0.08);
	transform: scale(0);
	transition: all 0.2s linear;
	animation: ${growUp} 250ms cubic-bezier(0, 0, 0.3, 1) forwards;
	transform-origin: 92% bottom;
	box-sizing: border-box;
	z-index: 100005;
	overscroll-behavior: contain;

	${({ $isChatScreen }) =>
		!$isChatScreen &&
		`display: flex;
			flex-direction: column;
	`}

	.sendbird-conversation__messages-padding {
		overscroll-behavior: contain;
	}

	.sendbird-message-content__middle__body-container {
		max-width: 92%;
	}

	.sendbird-conversation__messages-padding::-webkit-scrollbar {
		display: none;
	}

	.sendbird-chat-header__right__info {
		display: none !important;
	}

	.sendbird-chat-header__icon_back {
		display: none !important;
	}

	.sendbird-label--caption-3 {
		font-size: 12px !important;
		font-weight: normal !important;
		font-stretch: normal !important;
		font-style: normal !important;
		line-height: 1 !important;
		letter-spacing: normal !important;
		font-family: var(--sendbird-font-family-default) !important;
	}

	.sendbird-label--body-1 {
		font-size: 14px !important;
		font-weight: normal !important;
		font-stretch: normal !important;
		font-style: normal !important;
		line-height: 1.43 !important;
		letter-spacing: normal !important;
	}

	&.scale-down-to-0 {
		transform: scale(1);
		animation: ${growDown} 250ms cubic-bezier(0, 0, 0.3, 1) 0ms forwards;
		transform-origin: 92% bottom;
	}

	.inner-content {
		position: relative;
		background: linear-gradient(
			180deg,
			#fff 56.94%,
			rgba(243, 233, 255, 0.5) 99.97%
		);
		box-shadow: 0px 4px 8px 0px rgba(0, 0, 0, 0.12),
			0px -1px 2px 0px rgba(0, 0, 0, 0.08);
		flex: 1;
		display: flex;
		flex-direction: column;

		.input-box-container-wrapper {
			background: #f8f6ff;
			height: auto;
			position: fixed;
			bottom: 0;
			right: 0;
			left: 0;
			z-index: 100001;
			padding-top: 16px;
		}
	}
`;

const SBChannelWrapperContainer = styled.div`
	height: 100%;
	width: 100%;
	background-color: ${colors.BRAND_COLORS.WHITE};
`;

const SBLoadingContainer = styled.div`
	display: flex;
	justify-content: center;
	align-items: center;
	height: inherit;
	width: inherit;
	flex-direction: column;

	.mascot-lottie {
		width: 14.4rem;
		height: 14.4rem;
	}

	.fluffy-loading {
		margin-top: 2.4rem;
		color: ${colors.GREY[44]};
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_REGULAR)}
	}
`;

const SBFabAnimationHandlerWrapper = styled.div<{ $isOverlayOpen: boolean }>`
	height: inherit;
	width: inherit;
	display: flex;
	justify-content: center;
	align-items: center;
	flex-direction: column;
	position: relative;

	.mascot-lottie {
		height: 45px;
		width: 45px;
	}

	.resting-fab-icon-container,
	.chevron-down-icon-svg {
		position: absolute;
		transition: all 250ms ease-in-out;
		top: 50%;
		left: 50%;
		transform: translate(-50%, -50%);
	}

	.resting-fab-icon-container {
		transform: ${({ $isOverlayOpen }) =>
			$isOverlayOpen
				? 'translate(-50%, -50%) rotate(90deg)'
				: 'translate(-50%, -50%) rotate(0)'};
		opacity: ${({ $isOverlayOpen }) => ($isOverlayOpen ? '0' : '1')};
	}

	.chevron-down-icon-svg {
		transform: ${({ $isOverlayOpen }) =>
			$isOverlayOpen
				? 'translate(-50%, -50%) rotate(0deg)'
				: 'translate(-50%, -50%) rotate(-90deg)'};
		opacity: ${({ $isOverlayOpen }) => ($isOverlayOpen ? '1' : '0')};
	}
`;

const SBFabContentContainer = styled.div<{
	$accountFooter: boolean;
	$isDesktop: boolean;
	$isAnimationShown: boolean;
}>`
	position: fixed;
	bottom: ${({ $accountFooter }) => ($accountFooter ? `72px` : `16px`)};
	right: 16px;
	z-index: 10000;
	display: flex;
	flex-direction: column;
	align-items: flex-end;

	@media (min-width: 768px) {
		bottom: 16px;
		right: 16px;
	}

	.intro-bubble-container {
		position: relative;
		width: ${({ $isDesktop }) => ($isDesktop ? '237px' : '198px')};
		height: ${({ $isDesktop }) => ($isDesktop ? '72px' : '62px')};
		transform: scale(0);
		transition: all 0.2s linear;
		margin-right: ${({ $isDesktop }) => ($isDesktop ? '0px' : '2px')};
		margin-bottom: ${({ $isDesktop }) => ($isDesktop ? '2px' : '0px')};
		animation: ${growUp} 400ms cubic-bezier(0, 0, 0.3, 1) 200ms forwards;
		transform-origin: 86% bottom;
	}

	.infinite-up-down {
		animation: ${upDown} 2s infinite ease-in;
		animation-delay: 200ms;
	}

	.scale-down-to-0 {
		transform: scale(1);
		animation: ${growDown} 400ms cubic-bezier(0, 0, 0.3, 1) 0ms forwards;
		transform-origin: 86% bottom;
	}

	.intro-bubble {
		background-color: #306;
		padding: 8px 10px;
		display: flex;
		justify-content: center;
		align-items: center;
		border-radius: 10px;

		filter: drop-shadow(0px 2px 8px rgba(0, 0, 0, 0.1))
			drop-shadow(0px 0px 1px rgba(0, 0, 0, 0.1));
	}

	.intro-bubble-svg-mobile,
	.intro-bubble-svg-desktop {
		height: 100%;
		width: 100%;
	}

	.intro-bubble-text {
		position: absolute;
		top: 50%;
		left: 50%;
		transform: translate(-50%, -50%);
		width: 100%;
		color: ${colors.BRAND_COLORS.WHITE};
		text-align: center;
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL_HEAVY)};
	}

	.fab-icon {
		height: ${({ $isDesktop }) => ($isDesktop ? '64px' : '60px')};
		width: ${({ $isDesktop }) => ($isDesktop ? '64px' : '60px')};
		display: flex;
		justify-content: center;
		align-items: center;
		background: linear-gradient(124deg, #5a01b4 8.84%, #8000ff 53.4%);
		border-radius: 50%;
		transition: all 0.2s linear;
		transform: ${({ $isAnimationShown }) =>
			!$isAnimationShown ? 'translateY(150%)' : ''};
		box-shadow: 0px 8px 15px 0px #8000ff4d;

		${({ $isAnimationShown }) =>
			$isAnimationShown
				? css`
						animation: ${fadeIn} 100ms ease-in;
				  `
				: css`
						animation: ${slideIn} 300ms cubic-bezier(0, 0, 0.3, 1)
							0ms forwards;
				  `}
	}

	.fab-icon:hover {
		cursor: pointer;
	}

	.fab-icon:focus {
		box-shadow: none;
	}
`;

const SBReviewSheetHeaderComponent = styled.div`
	.fluffy-branding {
		display: flex;
		align-items: center;
		margin-top: 8px;

		.icon-container {
			height: 20px;
			width: 20px;
			border-radius: 50%;
			background: linear-gradient(159deg, #6001c0 18.75%, #8001ff 86.11%);
		}

		.fluffy-text {
			text-align: center;
			background: linear-gradient(92deg, #60c 3.33%, #8000ff 99.95%);
			background-clip: text;
			-webkit-background-clip: text;
			-webkit-text-fill-color: transparent;
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR_HEAVY)};
			margin-left: 4px;
		}
	}
`;

const SBSubmitReviewContainer = styled.div`
	padding-bottom: 32px;
	margin-top: 8px;
	display: flex;
	justify-content: space-between;

	.travel-assistant-text {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_PRODUCT_CARD)};
		color: '#000000CC';
		flex-shrink: 1;
		max-width: 213px;
	}

	.happy-btn {
		margin-left: 16px;
	}

	.happy-btn,
	.sad-btn {
		display: flex;
		justify-content: center;
		align-items: center;
		cursor: pointer;
	}

	.pressed {
		background-color: ${colors.BRAND_COLORS.PURPS};
		border-radius: 50%;
	}

	.ratings-container {
		display: flex;
	}
`;

const SBPositiveReviewContainer = styled.div`
	display: flex;
	position: relative;
	padding-bottom: 17.5px;
	/* height: 0;
	animation: ${increaseHeight} 400ms ease-in forwards; */
	transform-origin: bottom;

	.review-text {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_PRODUCT_CARD)};
		color: '#000000CC';
		flex-shrink: 1;
		max-width: 200px;
		margin-top: 8px;
	}

	.svg {
		margin-left: auto;
		margin-top: -15px;
	}
`;

const SBNegativeReviewContainer = styled.div`
	display: flex;
	position: relative;
	padding-bottom: 17.5px;

	.review-text {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_PRODUCT_CARD)};
		color: '#000000CC';
		flex-shrink: 1;
		max-width: 200px;
		margin-top: 8px;
	}

	.svg {
		margin-left: auto;
		margin-top: -10px;
	}
`;

const SBNegativeReviewFeedbackContainer = styled.div`
	padding-bottom: 24px;
	overflow: hidden;
	animation: ${increaseHeight} 400ms ease;

	.icon-container {
		display: flex;
		justify-content: space-between;
	}

	.text {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_PRODUCT_CARD)};
		max-width: 207px;
		margin-top: 8px;
	}

	.svg {
		margin-top: -5px;
		animation: ${progressiveOpactiy} 200ms ease-in;
	}

	.animate-out {
		height: 0;
		padding: 0;
		margin-top: 0;
		border: 0;
		opacity: 0;
		overflow: hidden;
		transition: all 300ms linear;
		animation: ${decreaseHeight} 300ms linear;
	}
`;

const SBAnimatedInputContainer = styled.div<{
	$open: boolean;
	$isDesktop: boolean;
}>`
	border: 1px solid ${colors.GREY.E2};
	background-color: ${colors.BRAND_COLORS.WHITE};
	padding: ${({ $open }) => (!$open ? `20px 16px` : '16px')};
	border-radius: 8px;
	margin-top: 16px;
	display: flex;
	flex-direction: column;
	justify-content: space-between;
	transition: all 0.3s ease-in;

	${({ $isDesktop, $open }) =>
		$isDesktop && $open
			? `border: 2px solid ${colors.BRAND_COLORS.PURPS};`
			: ''}

	.text-input-area {
		border: none;
		outline: none;
		overflow-y: hidden;
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)};
		color: ${colors.GREY[44]};
		transition: all 0.3s ease-in;
		resize: none;
		height: 20px;
		overflow-y: auto;
	}

	.text-input-area::placeholder {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)};
		color: ${colors.GREY[88]};
	}

	.text-input-area::-webkit-scrollbar {
		display: none;
	}

	.animate-height {
		height: 60px;
	}

	.bottom-container {
		transition: all 0.3s ease-in;
		display: flex;
		margin-top: 8px;
	}

	.limit-container {
		display: flex;
		flex-direction: row;
		justify-content: flex-end;
		align-items: flex-end;
		margin-top: auto;

		.min-chars {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_XS)};
			color: ${colors.GREY[88]};
		}

		.separator {
			width: 1px;
			height: 14px;
			margin: 0 4px;
			background: ${colors.GREY.E2};
		}

		.count-success-for-separator {
			opacity: 0;
			transform: translateX(-10px) scale(0.9);
			transition: all 0.5s ease-in;
			transition-delay: 0.5s;
		}

		.progress-bar {
			.progress-circle-container {
				display: flex;
				align-items: center;
				gap: 4px;
			}

			.count-success {
				opacity: 0;
				transform: translateX(-10px) scale(0.9);
				transition: all 0.5s ease-in;
				transition-delay: 0.5s;
				color: var(--text-okay-green-3);
			}

			.circular-progress-bar {
				width: 14px;
				height: 14px;
			}

			.text-char {
				${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_XS)};
				color: ${colors.GREY[88]};
			}
		}
	}

	.arrow-container {
		margin-left: auto;
	}
`;

const ArrowButtonLoading = styled.div`
	height: 40px;
	width: 40px;
	border-radius: 8px;
	display: flex;
	align-items: center;
	justify-content: center;
	background-color: ${colors.BRAND_COLORS.PURPS};

	svg {
		margin-left: 8px;
	}
`;

const SBReviewSheetDesktopContainer = styled.div`
	width: 375px;
	min-height: 128px;
	flex-shrink: 0;
	border-radius: 16px;
	background: ${colors.BRAND_COLORS.WHITE};
	padding: 20px 24px 0px;

	/* Shadow/Level 2 */
	box-shadow: 0px 4px 8px 0px rgba(0, 0, 0, 0.12),
		0px -1px 2px 0px rgba(0, 0, 0, 0.08);

	position: fixed;
	bottom: 87px;
	right: 12px;
	z-index: 1000001;

	.content {
		position: relative;

		.cross-icon {
			position: absolute;
			top: -5px;
			right: 0;

			&:hover {
				cursor: pointer;
			}
		}
	}

	&.scale-down-to-0 {
		transform: scale(1);
		animation: ${growDown} 300ms cubic-bezier(0, 0, 0.3, 1) 0ms forwards;
		transform-origin: 90% bottom;
	}

	&.tranform-150 {
	}
`;

const SBMobileReviewSheet = styled.div`
	z-index: 100006;
	border-radius: 20px 20px 0px 0px;
	background: var(--Purps-Level-10, #f3e9ff);
	box-shadow: 0px -2px 12px 0px rgba(84, 84, 84, 0.1);
	transform: translateY(150%);
	animation: ${slideIn} 400ms cubic-bezier(0, 0, 0.3, 1) 0ms forwards;
	transition: all 0.2s linear;
	margin-top: auto;
	position: fixed;
	bottom: 0;
	left: 0;
	right: 0;
	padding: 2rem 2.4rem 0;

	.animate-out {
		transform: translateY(0);
		animation: ${slideOut} 400ms cubic-bezier(0, 0, 0.3, 1) 0ms forwards;
	}

	.content {
		position: relative;

		.cross-icon {
			position: absolute;
			top: -5px;
			right: 0;
		}
	}
`;

const ArrowContainer = styled.div`
	height: 32px;
	width: 32px;
	background: ${colors.PURPS_LEVEL[10]};
	border: 1px solid ${colors.PURPS_LEVEL[15]};
	border-radius: 50%;
	display: flex;
	justify-content: center;
	align-items: center;
	transition: box-shadow 0.2s ease-in;
	position: absolute;
	top: 50%;
	transform: translateY(-50%);
	z-index: 100000;

	&:hover {
		box-shadow: 0px 2px 8px rgba(0, 0, 0, 0.1),
			0px 0px 1px rgba(0, 0, 0, 0.1);
		cursor: pointer;
	}

	&:active {
		box-shadow: 0px 2px 8px 0px rgba(0, 0, 0, 0.1),
			0px 0px 1px 0px rgba(0, 0, 0, 0.1);
		background-color: ${colors.PURPS_LEVEL[10]};
		border-color: ${colors.PURPS_LEVEL[25]};
	}

	&.right-container {
		right: 30px;
	}

	&.left-container {
		left: 30px;
	}

	.right-arrow {
		margin-left: 2px;
	}

	.left-arrow {
		transform: rotate(180deg);
		margin-right: 2px;
	}
`;

const SBIntroContentWrapperDesktop = styled.div`
	background-color: ${colors.BRAND_COLORS.WHITE};
	height: 100%;
	width: 100%;
	overflow: auto;
	display: flex;
	flex-direction: column;
	position: relative;
	overscroll-behavior: contain;

	.cross-icon {
		position: absolute;
		top: 16px;
		right: 16px;
		border-radius: 4px;
		background: rgba(0, 0, 0, 0.3);
		display: flex;
		width: 30px;
		height: 30px;
		padding: 10px;
		justify-content: center;
		align-items: center;
		gap: 10px;
		flex-shrink: 0;
		z-index: 1000000;

		&:hover {
			cursor: pointer;
		}
	}
`;

const ArrowButtonEnabledContainer = styled.span`
	&:hover {
		cursor: pointer;
	}
`;

const PromptCardSkeletonContainer = styled.div`
	display: flex;
	flex-direction: column;
	width: 100%;
`;

const mapWidthToAnimationDuration = (width: number) => {
	try {
		const minWidth = 1;
		const maxWidth = 100;
		const minDuration = 1;
		const maxDuration = 2.5;

		const normalizedWidth = Math.min(Math.max(width, minWidth), maxWidth);
		const interpolationFactor =
			(normalizedWidth - minWidth) / (maxWidth - minWidth);
		const interpolatedDuration =
			minDuration + interpolationFactor * (maxDuration - minDuration);

		return `${interpolatedDuration}s`;
	} catch (error) {
		return '2.5s';
	}
};

const PromptCardSkeletonRenderer = styled.div<{
	$width?: number;
	$mb?: number;
}>`
	width: ${({ $width }) => ($width ? `${$width}%` : '100%')};
	height: 18px;
	margin-bottom: ${({ $mb }) => ($mb ? `${$mb}px` : '0px')};
	border-radius: 0.4rem;
	animation: skeleton-shine 2.25s linear infinite forwards;
	animation-duration: ${({ $width }) =>
		$width ? mapWidthToAnimationDuration($width) : '2.5s'};
	background: linear-gradient(to right, #f3e9ff 8%, #f9f7f7 38%, #f3e9ff 54%);

	@keyframes skeleton-shine {
		0% {
			background-position: -46.8rem 0;
		}
		100% {
			background-position: 46.8rem 0;
		}
	}
`;

export {
	ArrowButtonEnabledContainer,
	ArrowButtonLoading,
	ArrowContainer,
	PromptCardSkeletonContainer,
	PromptCardSkeletonRenderer,
	SBAnimatedInputContainer,
	SBChannelWrapperContainer,
	SBCloudContainer,
	SBContentContainer,
	SBEmptySpace,
	SBFabAnimationHandlerWrapper,
	SBFabContentContainer,
	SBInputBoxContainer,
	SBIntroContentWrapperDesktop,
	SBIntroDesktopContainer,
	SBIntroDesktopInnerContainer,
	SBIntroMobileContainer,
	SBIntroTextContainer,
	SBLoadingContainer,
	SBMobileBackButton,
	SBMobileFullHeader,
	SBMobileHeaderInner,
	SBMobileReviewSheet,
	SBNegativeReviewContainer,
	SBNegativeReviewFeedbackContainer,
	SBPositiveReviewContainer,
	SBPromptCard,
	SBPromptCardContainer,
	SBPromptSectionContainer,
	SBPromptSectionHeadingContainer,
	SBReviewSheetDesktopContainer,
	SBReviewSheetHeaderComponent,
	SBScreenHandlerContainer,
	SBSubmitReviewContainer,
	SBVideoContainer,
};
