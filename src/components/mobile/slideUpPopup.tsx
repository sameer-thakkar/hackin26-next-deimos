import React from 'react';
import styled from 'styled-components';

import { TextBlock } from '@headout/aer';

import Conditional from 'Components/common/conditional';

import { CloseMin } from 'Assets/svg/selectScreen';

import { MODAL_CLOSE_REASON } from 'Constants/constants';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const DrawerContainer = styled.div<{ $zIndex?: number }>`
	position: fixed;
	top: 0;
	left: 0;
	right: 0;
	bottom: 0;
	display: flex;
	flex-direction: column;
	z-index: ${({ $zIndex }) => ($zIndex ? $zIndex : 999)};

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
};

const SlideUpPopup = ({
	heading,
	children,
	isFullWidthSlider,
	onClose,
	headerPaddingBottom,
	showCloseButton = true,
	popupHeight,
	backgroundZIndex,
	minRemGapFromTop,
}: Props) => {
	React.useEffect(() => {
		toggleBodyOverflow(false);
		return () => toggleBodyOverflow(true);
	});

	const closeClickEvent = (cause: any) => {
		toggleBodyOverflow(true);
		if (onClose) onClose(cause);
	};

	const toggleBodyOverflow = (overflow: any) => {
		if (!overflow) {
			window?.document?.body?.classList?.add('overflow-hidden');
		} else if (overflow) {
			window?.document?.body?.classList?.remove('overflow-hidden');
		}
	};

	const customStyle = {
		height: popupHeight || '80%',
		maxHeight: minRemGapFromTop && `calc(100vh - ${minRemGapFromTop}rem)`,
	};

	return (
		<DrawerContainer
			$zIndex={backgroundZIndex}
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
				<Header
					className='popup-header'
					headerPaddingBottom={headerPaddingBottom}
				>
					<TextBlock
						className='block'
						typeSetLabel={TYPE_LABELS.HEADING_SMALL}
					>
						{heading}
					</TextBlock>

					<Conditional if={showCloseButton}>
						<div
							onClick={() =>
								closeClickEvent(MODAL_CLOSE_REASON.CLOSE_BUTTON)
							}
						>
							<CloseMin />
						</div>
					</Conditional>
				</Header>

				<div className='slideup-popup-slide-body'>{children}</div>
			</div>
		</DrawerContainer>
	);
};

export default SlideUpPopup;
