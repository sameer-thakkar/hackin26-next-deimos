/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { COLORS } from '@headout/fresh-aer';

import { PaddedDiscountLayout } from 'Components/mobile/bookingItineraryCard/components/discount';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const Header = styled.header<{ $showBackButton: boolean }>`
	display: flex;
	align-items: center;
	padding: 1.25rem 1rem 1rem;
	padding-right: 1.5rem;
	border-bottom: 1px solid ${colors.GREY.E2};
	border-radius: 1.25rem 1.25rem 0 0;
	background-color: revert;
	gap: 0.75rem;
	height: 3.75rem;

	#order-details-back-btn {
		background-color: ${COLORS.GRAY.G8};
		width: 1.875rem;
		height: 1.875rem;
		border-radius: 0.25rem;
		display: flex;
		align-items: center;
		justify-content: center;
		position: relative;
		margin-right: -2.625rem;
		transform: translateX(-3.625rem);
		${({ $showBackButton }) =>
			$showBackButton &&
			`
				margin-right: 0;
				transform: translateX(0);
		`}
		transition: all 300ms ease-in-out;
		svg {
			height: 1rem;
			width: 1rem;
			path {
				stroke: ${COLORS.GRAY.G2};
			}
		}
	}
	#close-order-details-btn {
		margin-left: auto;
	}
`;

export const Heading = styled.div`
	${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
	color: ${colors.GREY_DS.G2};
`;

export const StyledContainer = styled.div<{ $showIndividualBreakup?: boolean }>`
	.overflow-container {
		position: relative;
		top: 0;
		overflow: hidden;
		max-height: 85vh;
		height: 100%;
		.cards-list {
			overflow-y: scroll;
			height: 100%;
			padding: 1.25rem 1rem 5.75rem;
			display: flex;
			flex-direction: column;
			transition: transform 300ms ease-in-out;
			${({ $showIndividualBreakup }) =>
				$showIndividualBreakup && `transform: translateX(-100%);`}
		}

		.individual-breakup {
			height: 100%;
			width: 100%;
			position: absolute;
			top: 0;
			transform: translateX(100%);
			transition: transform 300ms ease-in-out;
			padding: 1rem;
			${({ $showIndividualBreakup }) =>
				$showIndividualBreakup && `transform: translateX(0);`}
		}
	}

	.core-popup-slide-body {
		height: calc(85vh - 3.75rem);
		height: calc((var(--1dvh, 1vh) * 85) - 3.75rem);
		height: calc(85dvh - 3.75rem);
	}
`;

export const DiscountWrapper = styled.div<{ $isCrossSell: boolean }>`
	.discount-layout {
		margin-top: 1rem;
		${({ $isCrossSell }) =>
			$isCrossSell
				? `
					background: white !important;
					border: none;
				`
				: `
					background-color: #f2fdebbf;
					border: 1px solid ${COLORS.BACKGROUND.SOOTHING_GREEN};
					${PaddedDiscountLayout} { padding: 0.75rem ; }
				`}
		border-radius: 0.75rem;
	}
`;

export const TotalPayableWrapper = styled.div<{
	$isTotalPayableSticky: boolean;
	$isStickyBar?: boolean;
	$enableStickyBottomBar?: boolean;
}>`
	${({ $isTotalPayableSticky }) =>
		$isTotalPayableSticky
			? `
				box-shadow: 0px -2px 12px 0px #0000001a;
				position: fixed;
				bottom: 0;
				left: 0;
				width: 100%;
				padding: 16px 1rem;
				z-index: 20;
				background-color: ${COLORS.BRAND_COLORS.WHITE};
			`
			: `
				border-top: 1px solid ${COLORS.GRAY.G6};
				padding-top: 16px;
				margin-top: 16px;
			`}
	display: flex;
	justify-content: space-between;

	${({ $isStickyBar, $enableStickyBottomBar }) =>
		$isStickyBar &&
		`transform: ${
			!$enableStickyBottomBar ? 'translateY(100%)' : 'translateY(0)'
		};`}

	transition: transform 200ms ease-in-out;

	div {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)}
		color: ${COLORS.GRAY.G2};
	}
`;
