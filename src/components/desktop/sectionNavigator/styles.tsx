/* eslint-disable-next-line no-restricted-imports */
import styled, { css } from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import Colors from 'Static/typography/colors';
import Fonts from 'Static/typography/fonts';
import TYPE_LABELS from 'Static/typography/labels';

export const SectionNavigatorWrapper = styled.nav<{
	$isVisible?: boolean;
	$listGap: number;
}>`
	display: flex;
	justify-content: center;
	align-items: center;
	border-bottom: ${({ $isVisible }) => ($isVisible ? '1px' : 0)} solid
		${Colors.GREY.E2};
	position: fixed;
	top: 4.9375rem;
	left: 0;
	right: 0;
	z-index: 6;
	background: ${Colors.WHITE};
	transition: transform 0.3s ease-in-out, height 0.3s ease-in-out,
		opacity 0.3s ease-in-out;

	transform: ${({ $isVisible }) =>
		$isVisible ? 'translateY(0)' : 'translateY(-100%)'};
	height: 3.25rem;
	opacity: ${({ $isVisible }) => ($isVisible ? '1' : '0')};

	.navigator-container {
		height: 100%;
		margin-bottom: -0.125rem;

		&:after,
		&:before {
			height: calc(100% - 0.0625rem);
			z-index: 10;
		}
	}

	.arrow-button-list-wrapper {
		height: 100%;
		overflow: hidden;
	}

	.list-wrapper {
		list-style: none;
		display: inline-flex;
		gap: ${({ $listGap }) => `${$listGap}px`};
		height: 100%;
		width: 75rem;
		position: relative;
	}

	.arrow-button-list {
		overflow: hidden;
		transform: none;
	}

	.prev-button-wrapper {
		left: 0;

		&::before {
			left: 0;
			background: linear-gradient(
				90deg,
				${Colors.WHITE} 25%,
				rgba(255, 255, 255, 0) 100%
			);
		}
	}

	.next-button-wrapper {
		right: 0;

		&::before {
			right: 0;
			background: linear-gradient(
				270deg,
				${Colors.WHITE} 25%,
				rgba(255, 255, 255, 0) 100%
			);
		}
	}

	.prev-button-wrapper,
	.next-button-wrapper {
		top: 1.125rem !important;
		z-index: 20;

		&::before {
			position: absolute;
			bottom: 0;
			height: 2rem;
			width: 11.25rem;
			content: '';
			z-index: 0;
			pointer-events: none;
		}
	}

	.prev-button,
	.next-button {
		height: 1.5rem;
		width: 1.5rem;
		top: 1.7188rem;

		svg {
			height: 0.5625rem;
		}
	}

	.prev-button {
		left: 0.5rem;
	}

	.next-button {
		right: 0.5rem;
	}
`;

export const SectionNavigatorListItem = styled.li<{
	$active?: boolean;
}>`
	display: flex;
	align-items: center;
	cursor: pointer;
	gap: 0.25rem;

	.list-item-text {
		${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_REGULAR)};
		color: ${Colors.GREY['66']};
		white-space: nowrap;
	}

	.new-tag {
		display: flex;
		align-items: center;
		justify-content: center;
		border-radius: 4px;
		padding: 0.125rem 0.375rem 0.1875rem;
		color: ${Colors.WHITE};
		${getFontDetailsByLabel(TYPE_LABELS.MISC_OVERLINE)};
		letter-spacing: 0.8px;
		margin-top: 1px;
		background: linear-gradient(
			180deg,
			${Colors.CANDY_PINK} 0%,
			#d8096d 100%
		);
		text-transform: uppercase;
	}

	${({ $active }) =>
		$active &&
		css`
			.list-item-text {
				color: ${Colors.GREY_DS.G2};
				font-weight: ${Fonts.FONT_WEIGHT.MEDIUM};
			}
		`}
`;

export const SectionActiveTabMarker = styled.div<{
	$width: string;
	$left: string;
	$isResetElementInView?: boolean;
}>`
	position: absolute;
	bottom: -0.0625rem;
	left: ${({ $left }) => $left};
	width: ${({ $width }) => $width};
	height: 0.1875rem;
	background: ${Colors.GREY_DS.G2};
	transition: all 0.2s linear;
	display: block;

	${({ $isResetElementInView }) =>
		$isResetElementInView &&
		css`
			display: none;
		`}
`;
