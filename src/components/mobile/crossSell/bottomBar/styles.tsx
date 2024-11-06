/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { COLORS } from '@headout/fresh-aer';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const LeftContainer = styled.div<{
	$isSwipeSheetOpen?: boolean;
	$preventAnimation: boolean;
	$showSkipCTA: boolean;
}>`
	@keyframes slideInLeftContainer {
		from {
			margin-left: -100%;
		}
		to {
			margin-left: 0;
		}
	}
	display: flex;
	gap: 4px;
	flex-direction: column;
	width: min-content;
	margin-left: -100%;
	${({ $showSkipCTA, $preventAnimation }) =>
		!$showSkipCTA &&
		!$preventAnimation &&
		`animation: slideInLeftContainer 300ms ease-in-out forwards;`}
	${({ $preventAnimation }) => $preventAnimation && `margin-left: 0;`}
	.price {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
		color: ${COLORS.GRAY.G2};
	}
	.details-toggle-cta {
		color: ${COLORS.TEXT.PURPS_3};
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR_HEAVY)};
		white-space: nowrap;
		display: flex;
		gap: 4px;
		align-items: center;
		svg {
			transition: transform 300ms ease-in-out;
			${({ $isSwipeSheetOpen }) =>
				$isSwipeSheetOpen && `transform: rotate(180deg)`}
		}
	}
`;

export const BottomBarContainer = styled.div<{ $isAddonFlow?: boolean }>`
	${({ $isAddonFlow }) =>
		$isAddonFlow && '	box-shadow: 0px -2px 12px 0px #0000001a;'}
`;

export const BottomBarWrapper = styled.div<{
	$showSkipCTA: boolean;
	$showTopBorder: boolean;
	$preventAnimation: boolean;
	$primaryContent?: string;
	$secondaryContent?: string;
	$isAddonFlow?: boolean;
}>`
	@keyframes reduceButtonWidth {
		from {
			max-width: 100vw;
		}
		to {
			max-width: 14.375rem;
		}
	}
	position: fixed;
	bottom: 0;
	height: 72px;
	width: 100vw;
	left: 0;
	padding: 0.75rem 1rem 1rem;
	display: flex;
	gap: 1.5rem;
	background-color: ${COLORS.BRAND_COLORS.WHITE};
	z-index: 1000;
	justify-content: space-between;
	${({ $isAddonFlow }) =>
		$isAddonFlow && 'box-shadow: 0px -2px 12px 0px #0000001a;'}

	button[data-qa-marker='cross-sell-cta'] {
		position: relative;
		overflow: hidden;
		&::after {
			content: ${({ $primaryContent }) =>
				$primaryContent ? `"${$primaryContent}"` : '""'};
			background: ${colors.BRAND_COLORS.PURPS};
			${getFontDetailsByLabel(TYPE_LABELS.BUTTON_MEDIUM)};
			position: absolute;
			top: 100%;
			left: 0;
			width: 100%;
			height: 100%;
			display: flex;
			justify-content: center;
			align-items: center;
			transition: transform 300ms ease-in-out;
			transform: ${({ $showTopBorder }) =>
				$showTopBorder ? 'translateY(-100%)' : 'translateY(0)'};
		}
		&::before {
			content: ${({ $secondaryContent }) =>
				$secondaryContent ? `"${$secondaryContent}"` : '""'};
			background: ${colors.BRAND_COLORS.PURPS};
			${getFontDetailsByLabel(TYPE_LABELS.BUTTON_MEDIUM)};
			position: absolute;
			top: 0;
			left: 0;
			width: 100%;
			height: 100%;
			display: flex;
			justify-content: center;
			align-items: center;
			transition: transform 300ms ease-in-out;
			transform: ${({ $showTopBorder }) =>
				$showTopBorder ? 'translateY(-100%)' : 'translateY(0)'};
		}
		max-width: 14.375rem;
	}
`;

type TSlides = 'unlock-discount' | 'product-saving-list';

export const ItemsAddedStripWrapper = styled.div`
	position: fixed;
	height: 36px;
	width: 100vw;
	left: 0;
	bottom: 72px;
	z-index: 999;
	pointer-events: none;
`;

export const OverflowWrapper = styled.div<{ $isVisible: boolean }>`
	overflow: hidden;
	height: 100%;
	box-shadow: 0px -2px 12px 0px #0000001a;
	transition: transform 300ms ease-in-out;
	background-color: transparent;
	background-color: ${COLORS.BRAND_COLORS.WHITE};
	${({ $isVisible }) => !$isVisible && 'transform: translateY(100%);'};
`;

export const UnlockDiscountBanner = styled.div<{
	$showDiscountUnlocked?: boolean;
	$currSlide: TSlides;
}>`
	max-height: 100%;
	width: 100%;
	overflow: hidden;
	background: linear-gradient(
		90deg,
		rgba(219, 253, 219, 0.6) 0%,
		rgba(242, 255, 237, 0.6) 38.6%,
		rgba(219, 253, 219, 0.6) 100%
	);
	border-top: 1px solid ${COLORS.BACKGROUND.SOOTHING_GREEN};
	transition: transform 300ms ease-in-out;
	${({ $currSlide }) =>
		$currSlide === 'product-saving-list' && 'transform: translateY(-100%)'};
	.unlock-discount-banner,
	.discount-unlocked-banner {
		transition: transform 300ms ease-in-out;
		${({ $showDiscountUnlocked }) =>
			$showDiscountUnlocked && 'transform: translateY(-100%);'}
		width: 100%;
		height: 100%;
		display: flex;
		gap: 0.25rem;
		padding: 0.625rem 1rem;
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR_HEAVY)}
		color: ${COLORS.TEXT.OKAY_GREEN_3};
	}
`;

export const ProductListAndSavingsWrapper = styled.div<{ $currSlide: TSlides }>`
	top: 100%;
	position: absolute;
	transition: transform 300ms ease-in-out;
	background-color: ${COLORS.BRAND_COLORS.WHITE};
	width: 100%;
	height: 100%;
	border-top: 1px solid ${COLORS.GRAY.G6};
	padding: 8px 1rem;
	display: flex;
	justify-content: space-between;
	${({ $currSlide }) =>
		$currSlide === 'product-saving-list' && 'transform: translateY(-100%)'};
	&:after {
		content: '';
		width: 9.75rem;
		height: 100%;
		position: absolute;
		z-index: -1;
		top: 0;
		right: 0;
		background: linear-gradient(
			90deg,
			rgba(255, 255, 255, 0.6) 0%,
			rgba(219, 253, 219, 0.6) 100%
		);
	}
	.saved-amt {
		display: flex;
		gap: 2px;
		justify-content: center;
		align-items: center;
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR_HEAVY)}
		color: ${COLORS.TEXT.OKAY_GREEN_3};
	}
	.experiences-summary {
		display: flex;
		gap: 6px;
		.images {
			display: flex;
			align-items: center;
			img {
				border: 0.2px solid ${COLORS.BRAND_COLORS.WHITE};
				border-radius: 0.25rem;
			}
			img:first-child {
				width: 27px;
				height: 20px;
				z-index: 3;
			}
			img:nth-child(2) {
				z-index: 2;
				width: 23px;
				height: 17px;
				margin-left: -16px;
			}
			img:nth-child(3) {
				z-index: 1;
				width: 21px;
				height: 16px;
				margin-left: -15px;
			}
		}
		.count {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR_HEAVY)}
			color: ${COLORS.GRAY.G2};
		}
	}
`;

export const LottieContainer = styled.div`
	position: fixed;
	width: 100vw;
	bottom: 108px;
	pointer-events: none;
`;
