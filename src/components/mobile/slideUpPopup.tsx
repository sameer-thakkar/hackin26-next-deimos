import { useEffect, useState } from 'react';
import styled from 'styled-components';

import TextBlock from '@headout/aer/src/atoms/TextBlock';

import Conditional from 'Components/common/conditional';

import { CloseMin } from 'Assets/svg/selectScreen';

import { MODAL_CLOSE_REASON } from 'Constants/constants';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const DrawerContainer = styled.div<{
	$zIndex?: number;
	$animationState?: string | null;
	$hideScrollBar?: boolean;
}>`
	position: fixed;
	top: 0;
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
		height: 80%;
		bottom: 0;
		position: absolute;
		width: 100%;
		background: white;
		border-top-left-radius: 2rem;
		border-top-right-radius: 2rem;
		padding-bottom: 6em;
		overflow-y: scroll;

		transform: ${({ $animationState }) =>
			$animationState === 'enter' ? 'translateY(0)' : 'translateY(100%)'};
		transition: all 250ms cubic-bezier(0, 0, 0.3, 1);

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
			padding: 0 2.4rem;
			background: white;
			display: flex;

			position: relative;
			flex-direction: column;
			margin-top: auto;
			overflow-y: scroll;

			-webkit-overflow-scrolling: touch;
			.mobile-person-selection {
				margin-top: 0.8rem;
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
	transition: 200ms linear;
`;

const Header = styled.div<{ headerPaddingBottom?: number }>`
	display: grid;
	grid-template-columns: 1fr 2rem;
	padding: 2.4rem;
	position: sticky;
	top: 0;
	z-index: 1;
	background: ${colors.WHITE};
	border-top-left-radius: 2rem;
	border-top-right-radius: 2rem;
	padding-bottom: ${({ headerPaddingBottom }) =>
		headerPaddingBottom ? `${headerPaddingBottom}rem` : '2.4rem'};
`;

type Props = {
	children?: any;
	heading?: string;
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
};

const SlideUpPopup = ({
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
}: Props) => {
	const [animationState, setAnimationState] = useState<string>('');

	// slide in animation enabler
	useEffect(() => {
		setTimeout(() => {
			setAnimationState('enter');
		}, 50);
	}, []);

	useEffect(() => {
		toggleBodyOverflow(false);
		return () => toggleBodyOverflow(true);
	});

	const closeClickEvent = (cause: any) => {
		toggleBodyOverflow(true);
		if (onClose) {
			setAnimationState('exit');
			setTimeout(() => {
				onClose(cause);
			}, closeAnimationDelay);
		}
	};

	const toggleBodyOverflow = (overflow: any) => {
		if (window?.document?.body)
			if (!overflow) {
				window?.document?.body?.classList?.add('overflow-hidden');
			} else if (overflow) {
				window?.document?.body?.classList?.remove('overflow-hidden');
			}
	};

	const customStyle = {
		height: takeContentHeight ? 'auto' : popupHeight,
		maxHeight: minRemGapFromTop && `calc(100vh - ${minRemGapFromTop}rem)`,
		...wrapperStyles,
	};

	return (
		<DrawerContainer
			$zIndex={backgroundZIndex}
			$animationState={animationState}
			$hideScrollBar={hideScrollBar}
			className='drawer-container'
		>
			<Background
				onClick={() =>
					closeClickEvent(MODAL_CLOSE_REASON.CLICK_OUTSIDE)
				}
			/>
			<div
				className={`slideup-popup-content-wrapper ${
					isFullWidthSlider ? 'full-width' : ''
				}`}
				style={customStyle}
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
							>
								<CloseMin />
							</div>
						</Conditional>
					</Header>
				</Conditional>
				<div style={bodyStyles} className='slideup-popup-slide-body'>
					{children}
				</div>
			</div>
		</DrawerContainer>
	);
};

export default SlideUpPopup;
