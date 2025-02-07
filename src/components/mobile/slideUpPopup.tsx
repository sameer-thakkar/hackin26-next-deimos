import type { ReactNode, RefAttributes } from 'react';
import {
	forwardRef,
	useEffect,
	useImperativeHandle,
	useRef,
	useState,
} from 'react';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import TextBlock from '@headout/aer/src/atoms/TextBlock';
import { COLORS } from '@headout/fresh-aer';

import Conditional from 'Components/common/conditional';

import { CloseMin } from 'Assets/svg/selectScreen';

import { useResizeObserver } from 'Hooks/useResizeObserver';

import { MODAL_CLOSE_REASON } from 'Constants/constants';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const DrawerContainer = styled.div<{
	$zIndex?: number;
	$animationState?: string | null;
	$hideScrollBar?: boolean;
	$disableTop?: boolean;
	$disableContentScroll?: boolean;
}>`
	position: fixed;
	${({ $disableTop }) => (!$disableTop ? 'top: 0;' : '')};
	left: 0;
	right: 0;
	bottom: 0;
	display: flex;
	flex-direction: column;
	z-index: ${({ $zIndex }) => ($zIndex ? $zIndex : 999)};

	&.slide-in {
		.slideup-popup-content-wrapper {
			transform: translateY(0%);
		}
	}

	&.slide-out {
		.slideup-popup-content-wrapper {
			transform: translateY(100%);
		}
	}

	.slideup-popup-content {
		display: flex;
		flex-direction: column;
	}

	.slideup-popup-content-wrapper {
		bottom: 0;
		position: absolute;
		width: 100%;
		background: white;
		border-top-left-radius: 1.25rem;
		border-top-right-radius: 1.25rem;
		padding-bottom: 3.75rem;
		overflow-y: scroll;

		${({ $disableContentScroll }) =>
			$disableContentScroll ? 'overflow: hidden;' : ''}

		transform: ${({ $animationState }) =>
			$animationState === 'enter' ? 'translateY(0)' : 'translateY(100%)'};
		transition: all 300ms cubic-bezier(0.7, 0, 0.3, 1);

		${({ $hideScrollBar }) =>
			$hideScrollBar
				? `&::-webkit-scrollbar { 
				display: none;
			}
			-ms-overflow-style: none; 
  			scrollbar-width: none;
		`
				: ''}

		.slideup-popup-slide-body {
			padding: 0 1rem;
			background: white;
			display: flex;
			position: relative;
			flex-direction: column;
			margin-top: auto;
			overflow-y: scroll;
			transition: height 250ms cubic-bezier(0.7, 0, 0.3, 1);

			-webkit-overflow-scrolling: touch;
			.mobile-person-selection {
				margin-top: 0.5rem;
			}
		}
		&.full-width .slideup-popup-slide-body {
			padding: 0;
			width: 100%;
		}
	}
`;

const Background = styled.div`
	position: absolute;
	height: 100%;
	width: 100%;
	background-color: rgba(0, 0, 0, 0.7);
	transition: 300ms cubic-bezier(0.7, 0, 0.3, 1);
`;

export const Header = styled.div<{ headerPaddingBottom?: number }>`
	display: grid;
	grid-template-columns: 1fr 1.25rem;
	padding: 1rem;
	position: sticky;
	top: 0;
	z-index: 1;
	background: ${colors.WHITE};
	border-top-left-radius: 1.25rem;
	border-top-right-radius: 1.25rem;
	border-bottom: 1px solid ${COLORS.GRAY.G6};
	margin-bottom: 1.5rem;
	padding-bottom: ${({ headerPaddingBottom }) =>
		headerPaddingBottom ? `${headerPaddingBottom}rem` : '1rem'};
`;

export interface ISlideUpPopupRef {
	closePopup: () => void;
	animationState: string;
}

export interface ISlideUpPoupup {
	children?: any;
	heading?: string | JSX.Element;
	visible?: boolean;
	onClose?: (...args: any[]) => any;
	isFullWidthSlider?: boolean;
	headerPaddingBottom?: number;
	showCloseButton?: boolean;
	popupHeight?: string;
	backgroundZIndex?: number;
	minRemGapFromTop?: number;
	takeContentHeight?: boolean;
	headerStyles?: any;
	wrapperStyles?: any;
	bodyStyles?: any;
	headingStyles?: any;
	hideScrollBar?: boolean;
	closeAnimationDelay?: number;
	showHeading?: boolean;
	closeBtnDimensions?: number;
	withoutBackground?: boolean;
	shouldToggleBodyOverflow?: boolean;
	disableTopPositionForDrawer?: boolean;
	shouldAllowUserToClosePopup?: () => boolean;
	onBackgroundClick?: (e: React.MouseEvent<HTMLDivElement>) => void;
	disableContentScroll?: boolean;
}

const SlideUpPopup: React.ForwardRefExoticComponent<
	ISlideUpPoupup & { children?: ReactNode } & RefAttributes<ISlideUpPopupRef>
> = forwardRef((props, popupRef) => {
	const {
		heading,
		children,
		isFullWidthSlider,
		onClose,
		headerPaddingBottom,
		showCloseButton = true,
		popupHeight = '80%',
		backgroundZIndex,
		minRemGapFromTop,
		takeContentHeight = false,
		headerStyles,
		bodyStyles,
		headingStyles,
		hideScrollBar = false,
		wrapperStyles,
		closeAnimationDelay = 100,
		showHeading = true,
		closeBtnDimensions = 20,
		withoutBackground = false,
		shouldToggleBodyOverflow = false,
		disableTopPositionForDrawer = false,
		shouldAllowUserToClosePopup = () => true,
		onBackgroundClick,
		disableContentScroll,
	} = props;

	const [animationState, setAnimationState] = useState<string>('');
	const contentRef = useRef<HTMLDivElement>(null);

	const contentHeight = useResizeObserver(contentRef);

	const toggleBodyOverflow = (overflow: any) => {
		if (window?.document?.body)
			if (!overflow) {
				window?.document?.body?.classList?.add('overflow-hidden');
			} else if (overflow) {
				window?.document?.body?.classList?.remove('overflow-hidden');
			}
	};

	const closeClickEvent = (cause: any) => {
		if (shouldAllowUserToClosePopup && !shouldAllowUserToClosePopup())
			return;

		toggleBodyOverflow(true);
		if (onClose) {
			setAnimationState('exit');
			setTimeout(() => {
				onClose(cause);
			}, closeAnimationDelay);
		}
	};

	const customStyle = {
		height: takeContentHeight ? 'auto' : popupHeight,
		maxHeight: minRemGapFromTop && `calc(100vh - ${minRemGapFromTop}rem)`,
		...wrapperStyles,
	};

	// slide in animation enabler
	useEffect(() => {
		let timeoutId: NodeJS.Timeout;
		timeoutId = setTimeout(() => {
			setAnimationState('enter');
		}, 50);

		return () => {
			if (timeoutId) {
				clearTimeout(timeoutId);
			}
		};
	}, []);

	useEffect(() => {
		toggleBodyOverflow(shouldToggleBodyOverflow);
		return () => toggleBodyOverflow(true);
	});

	useImperativeHandle(popupRef, () => {
		return {
			closePopup: () => {
				closeClickEvent(MODAL_CLOSE_REASON.AUTOMATIC);
			},
			animationState,
		};
	});

	return (
		<DrawerContainer
			$zIndex={backgroundZIndex}
			$animationState={animationState}
			$hideScrollBar={hideScrollBar}
			$disableTop={disableTopPositionForDrawer}
			$disableContentScroll={disableContentScroll}
			className='drawer-container'
			onClick={onBackgroundClick}
		>
			<Conditional if={!withoutBackground}>
				<Background
					onClick={() =>
						closeClickEvent(MODAL_CLOSE_REASON.CLICK_OUTSIDE)
					}
				/>
			</Conditional>

			<div
				className={`slideup-popup-content-wrapper ${
					isFullWidthSlider ? 'full-width' : ''
				}`}
				style={{
					...customStyle,
					height:
						takeContentHeight && contentHeight
							? `${contentHeight}px`
							: customStyle.height,
				}}
			>
				<Conditional if={showHeading}>
					<Header
						className='popup-header'
						headerPaddingBottom={headerPaddingBottom}
						style={headerStyles}
					>
						<TextBlock
							className='block'
							style={headingStyles}
							typeSetLabel={TYPE_LABELS.HEADING_SMALL}
						>
							{heading}
						</TextBlock>
						<Conditional if={showCloseButton}>
							<div
								onClick={() =>
									closeClickEvent(
										MODAL_CLOSE_REASON.CLOSE_BUTTON,
									)
								}
								data-qa-marker='mobile-popup-close-button'
								className='mobile-popup-close-button'
							>
								<CloseMin
									width={closeBtnDimensions}
									height={closeBtnDimensions}
								/>
							</div>
						</Conditional>
					</Header>
				</Conditional>
				<div
					ref={contentRef}
					style={bodyStyles}
					className='slideup-popup-slide-body'
				>
					{children}
				</div>
			</div>
		</DrawerContainer>
	);
});

SlideUpPopup.displayName = 'SlideUpPopup';
export default SlideUpPopup;
