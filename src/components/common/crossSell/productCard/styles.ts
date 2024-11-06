/**
 * This is the styles file for the cross sell recommendation product cards
 * This file is divided into 2 parts - wrapper styles, card styles
 */

/* eslint-disable-next-line no-restricted-imports */
import styled, { css, keyframes } from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { COLORS } from '@headout/fresh-aer';

import { convertPixelToRem } from 'Utils/gen';

import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';
import TYPE_LABELS from 'Static/typography/labels';

const toastCollapseAnimation = keyframes`
	0% {
    	height: 44px; 
    	opacity: 1;
  	}
	100% {
    	height: 0;
    	opacity: 0;
		margin-bottom: 0;
  	}
`;

const collapseAnimation = keyframes`
  0% {
    height: 390px; 
    opacity: 1;
  }
  100% {
    height: 44px;
    opacity: 0;
	border-color: ${COLORS.BRAND_COLORS.WHITE};
  }
`;

/* card styles */
export const ProductCardContainer = styled.div<{
	$isLastCard: boolean;
	$isCollapsed: boolean;
	$isToastAnimationShown: boolean;
	$shouldShowCardExpandedState: boolean;
}>`
	position: relative;
	margin-bottom: ${convertPixelToRem(20)}rem;
	animation: ${props =>
		props.$isToastAnimationShown &&
		css`
			${toastCollapseAnimation} 0.5s ease-in-out forwards;
		`};

	.card-content {
		display: flex;
		flex-direction: column;
		box-shadow: 0px 2px 8px 0px rgba(0, 0, 0, 0.1);
		border: 1px solid rgba(226, 226, 226, 1);
		background: rgba(255, 255, 255, 1);
		border-radius: 12px;
		overflow: hidden;
		position: relative;
		height: ${props => (props.$isCollapsed ? '0' : 'auto')};
		opacity: ${props => (props.$isCollapsed ? '0' : '1')};
		transition: transform 300ms ease-in-out;
		animation: ${props =>
			props.$isCollapsed &&
			css`
				${collapseAnimation} 0.5s ease-in-out forwards;
			`};

		${({ $shouldShowCardExpandedState }) =>
			!$shouldShowCardExpandedState &&
			`&[tabindex]:active:focus {
				transform: scale(0.98);
			}`}
	}
`;

const bounceAnimation = keyframes`
  0%  {
	transform: scale(1)
  }	
  75% {
    transform: scale(1.029);
  }
  100% {
    transform: scale(1);
  }
`;

export const GreenStrip = styled.div<{ $show: boolean }>`
	position: absolute;
	top: 0;
	left: 0;
	right: 0;
	width: 100%;
	border-radius: 8px;
	border: 0.97px solid rgba(8, 130, 41, 0.1);
	background: rgba(242, 253, 235, 1);
	opacity: 0;
	display: flex;
	transition: opacity 0.2s ease-in;

	${({ $show }) =>
		$show &&
		css`
			animation: ${bounceAnimation} 500ms ease-in-out;
			animation-delay: 300ms;
			opacity: 1;
		`};

	.strip-content {
		width: 100%;
		display: flex;
		align-items: center;
		padding: 5.81px 11.63px 5.81px 5.81px;

		.experience-image {
			width: 31.01px;
			height: 31.01px;
			border-radius: 3.88px;
			display: block;
		}

		.item-added-text {
			margin-left: 9.18px;
			font-family: ${fonts.HALYARD.TEXT};
			font-size: 14.53px;
			font-weight: 500;
			line-height: 19.38px;
			text-align: left;
			color: ${COLORS.TEXT.OKAY_GREEN_3};
		}

		.icon-container {
			margin-left: auto;
		}
	}
`;

export const ProductCardUpper = styled.div`
	display: flex;
	flex-direction: row;
	border-bottom: 1px solid rgba(226, 226, 226, 1);
	padding: ${convertPixelToRem(12)}rem;
	z-index: 100;
	background-color: ${COLORS.BRAND_COLORS.WHITE};

	.left-section {
		margin-right: ${convertPixelToRem(12)}rem;
	}

	.right-section {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		margin-left: auto;

		.product-image {
			border-radius: 8px;
			overflow: hidden;
			min-width: 139px;
			height: 104px;
			display: flex;
			justify-content: center;
			align-items: center;
			position: relative;
			background-color: ${colors.GREY.F8};

			.card-image {
				width: 100%;
				height: 100%;
				object-fit: cover;
			}
		}
	}
`;

export const RatingsAndReviewContainer = styled.div`
	display: flex;
	flex-direction: row;
	align-items: center;
	color: ${COLORS.TEXT.HEADOUT_CANDY_1};

	.review-container {
		display: flex;
		align-items: center;

		margin-right: ${convertPixelToRem(2)}rem;
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL_HEAVY)};

		.candy-star-container {
			margin-right: ${convertPixelToRem(2)}rem;
			display: flex;
			align-items: center;
		}

		.ratings-text {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL_HEAVY)};
			text-transform: uppercase;
		}

		.rating-hidden {
			margin-right: 0;
		}
	}

	.ratings-container {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
	}
`;

export const ProductName = styled.div`
	margin-top: ${convertPixelToRem(2)}rem;

	.product-name-title-text {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_LARGE_HEAVY)};
		-webkit-line-clamp: 3;
		line-height: 22px;
		color: ${COLORS.GRAY.G1};
		text-overflow: ellipsis;
		-webkit-box-orient: vertical;
		display: inline;
		overflow: hidden;
		display: -webkit-box;
	}
`;

export const MoreDetails = styled.div`
	display: inline-flex;
	flex-direction: row;
	align-items: center;
	margin-top: ${convertPixelToRem(4)}rem;

	.more-details-text {
		color: ${COLORS.GRAY.G3};
		margin-right: ${convertPixelToRem(2)}rem;
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL_HEAVY)};
	}

	.chevron-down {
		margin-top: ${convertPixelToRem(2)}rem;

		svg {
			stroke-width: 1px;
		}
	}
`;

export const ProductCardLower = styled.div<{
	$isShowingExpandedState: boolean;
}>`
	display: flex;
	flex-direction: row;
	margin: 10px 0;
	padding: 0 12px;
	background-color: ${COLORS.BRAND_COLORS.WHITE};
	z-index: 100;

	${({ $isShowingExpandedState }) =>
		$isShowingExpandedState &&
		`
			margin: 16px 0;
			align-items: center;
		`};
`;

export const ProductPriceContainer = styled.div`
	flex: 1;

	.from-text {
		color: ${COLORS.GRAY.G3};
		margin-bottom: 2px;
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL_HEAVY)};
	}

	.scratch-price {
		color: ${COLORS.GRAY.G3};
		margin-bottom: 2px;
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL_HEAVY)};
		text-decoration: line-through;
	}

	.price-text {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_PRODUCT_CARD)};
		color: ${COLORS.GRAY.G2};
		line-height: 18px;
		text-align: left;
	}

	.disable-margin-top {
		margin-top: 0;
	}
`;

export const ProductSelectCTAWrapper = styled.button<{
	isSelectionLoading: boolean;
}>`
	padding: ${convertPixelToRem(10)}rem ${convertPixelToRem(50)}rem;
	border: 1px solid ${COLORS.BRAND_COLORS.PURPS};
	border-radius: 8px;
	display: flex;
	justify-content: center;
	align-items: center;
	min-width: 139px;
	min-height: 40px;
	transition: transform 300ms ease-in-out;
	position: relative;
	overflow: hidden;
	background-color: ${COLORS.BRAND_COLORS.WHITE};

	${({ isSelectionLoading }) =>
		!isSelectionLoading &&
		`&[tabindex]:active:focus {
				transform: scale(0.98);
			}`};

	.loading-dots {
		position: absolute;
		top: ${({ isSelectionLoading }) =>
			isSelectionLoading ? '50%' : '150%'};
		left: 50%;
		transform: translate(-50%, -50%);
		opacity: ${({ isSelectionLoading }) => (isSelectionLoading ? 1 : 0)};
		transition: top 0.3s ease-in-out, opacity 0.3s ease-in-out;
	}

	.select-cta {
		${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_REGULAR)};
		color: ${COLORS.BRAND_COLORS.PURPS};
		position: absolute;
		top: ${({ isSelectionLoading }) =>
			isSelectionLoading ? '-50%' : '50%'};
		left: 50%;
		transform: translate(-50%, -50%);
		opacity: ${({ isSelectionLoading }) => (isSelectionLoading ? 0 : 1)};
		transition: top 0.3s ease-in-out, opacity 0.3s ease-in-out;
		display: block;
	}
`;

export const ProductCardExpandedSectionContainer = styled.div<{
	$isExpanded: boolean;
}>`
	will-change: transform;
	background-color: ${COLORS.BRAND_COLORS.WHITE};
	z-index: 1;
	display: grid;
	grid-template-rows: 0fr;
	transition: grid-template-rows 300ms ease-in-out;
	align-items: flex-start;
	overflow: hidden;

	${({ $isExpanded }) => $isExpanded && `grid-template-rows: 1fr;`}

	.expanded-product-card-content {
		align-self: end;
		overflow-y: auto;
	}
`;

export const ProductAddCTAWrapper = styled.button<{
	isLoading: boolean;
}>`
	padding: ${convertPixelToRem(10)}rem ${convertPixelToRem(50)}rem;
	border: 1px solid ${COLORS.BRAND_COLORS.PURPS};
	border-radius: 8px;
	display: flex;
	justify-content: center;
	align-items: center;
	min-width: 139px;
	min-height: 40px;
	transition: width 0.2s ease-in;
	position: relative;
	overflow: hidden;
	background-color: ${COLORS.BRAND_COLORS.PURPS};

	.loading-dots {
		position: absolute;
		top: ${({ isLoading }) => (isLoading ? '50%' : '150%')};
		left: 50%;
		transform: translate(-50%, -50%);
		opacity: ${({ isLoading }) => (isLoading ? 1 : 0)};
		transition: top 0.3s ease-in-out, opacity 0.3s ease-in-out;
	}

	.add-cta {
		${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_REGULAR)};
		color: ${COLORS.BRAND_COLORS.WHITE};
		position: absolute;
		left: 50%;
		top: ${({ isLoading }) => (isLoading ? '-50%' : '50%')};
		transform: translate(-50%, -50%);
		opacity: ${({ isLoading }) => (isLoading ? 0 : 1)};
		transition: top 0.3s ease-in-out, opacity 0.3s ease-in-out;
		display: block;
	}
`;

export const TimeListItemWrapper = styled.div`
	display: flex;
	flex-direction: column;
	gap: 0.75rem;
	padding-bottom: 2rem;
`;

export const PaxSelectionSectionWrapper = styled.div`
	.person-profile {
		width: 100% !important;
		padding: ${convertPixelToRem(18)}rem 0;

		&:first-of-type {
			padding-top: 0;
		}
	}
`;

export const LoaderWrapper = styled.div<{ $marginTop?: string }>`
	background: white;
	margin-top: ${props => props.$marginTop ?? '0px'};
`;

export const LoadingContent = styled.div<{
	$gap?: string;
	$centerAlign?: boolean;
}>`
	position: relative;
	display: flex;
	flex-direction: column;
	align-items: ${props => (props.$centerAlign ? 'center' : 'flex-start')};
	gap: ${props => props.$gap ?? '1rem'};
`;

export const LoadingCard = styled.div<{
	$padding?: string;
	$backgroundColor?: string;
}>`
	width: 100%;
	background-color: ${props => props.$backgroundColor ?? '#fff'};
	border-radius: 0.5rem;
	position: relative;
	overflow: hidden;
	padding: ${props => props.$padding ?? '12px'};
`;

export const LoadingContainer = styled.div<{
	$width: string;
	$height: string;
	$borderRadius?: string;
	$showGradient?: boolean;
	$marginTop?: string;
	$border?: string;
}>`
	height: ${props => props.$height};
	background: ${props =>
		props.$showGradient
			? 'linear-gradient(274.75deg, #ffffff 0%, #f0f0f0 100%)'
			: '#eee'};
	border-radius: ${props => props.$borderRadius ?? '0.5rem'};
	width: ${props => props.$width};
	margin-top: ${props => (props.$marginTop ? props.$marginTop : '0px')};
	border: ${props => props.$border ?? 0};
`;

export const LoadingBottomBar = styled.div`
	display: flex;
	justify-content: space-between;
	align-items: center;
	margin-top: 1rem;
`;

export const TimeSelectionWrapper = styled.div``;

export const BookPageBannerContainer = styled.div``;

export const MoreDetailsProductDetailsWrapper = styled.div`
	position: relative;

	.aqua-html-content-section {
		color: ${COLORS.GRAY.G2} !important;
		font-weight: 300;
		font-family: ${fonts.HALYARD.TEXT};

		p:first-of-type {
			margin-top: 0px;
		}

		p,
		li,
		a {
			@media (min-width: 600px) {
				font-size: 0.9375rem !important;
			}
			@media (max-width: 600px) {
				font-size: 0.875rem !important;
			}
		}

		li {
			line-height: 1.25rem;
			margin-bottom: 0.5rem;
			strong {
				display: inline;
			}
		}

		ul {
			list-style: initial;
			padding: 0 1.25rem;
			:not(:last-child) {
				margin-bottom: 1rem;
			}
		}

		p {
			line-height: 1.25rem;
			margin-bottom: 0.625rem;

			:last-child {
				margin-bottom: 0;
			}

			:first-child > strong {
				margin-top: 0.5rem;
			}
			strong {
				display: inline;
			}
		}

		strong {
			font-family: ${fonts.HALYARD.DISPLAY};
			letter-spacing: 0.0375rem;
			display: block;
			margin-top: 1.5rem;
			margin-bottom: 0.625rem;

			+ br {
				display: none;
			}
		}

		a {
			text-decoration: underline;
		}

		div {
			max-width: 55rem;
			align-self: stretch;
		}
	}
`;

export const BOOK_PAGE_BANNER_STYLES: React.CSSProperties = {
	margin: '8px 0 20px 0',
	width: '100%',
	borderRadius: '12px',
};

export const PopupWrapper = styled.div<{ $isPaxSelectionOpen?: boolean }>`
	.header {
		display: flex;
		align-items: center;
		padding: 1.25rem 1rem 1rem;
		padding-right: 1.5rem;
		border-bottom: 1px solid ${colors.GREY.E2};
		border-radius: 1.25rem 1.25rem 0 0;
		background-color: revert;
		gap: 0.75rem;
		height: 3.75rem;
		.heading {
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
			color: ${colors.GREY_DS.G2};
		}
		.close-btn {
			margin-left: auto;
		}
	}

	.overflow-container {
		position: relative;
		top: 0;
		overflow: scroll;
		max-height: 85vh;
		max-height: calc((var(--1dvh, 1vh) * 85));
		max-height: calc(85dvh);
		height: 100%;
		padding: 16px;
		padding-bottom: ${({ $isPaxSelectionOpen }) =>
			$isPaxSelectionOpen ? '170px' : '120px'};
	}
`;
