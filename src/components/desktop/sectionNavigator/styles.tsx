import styled, { css, keyframes } from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import Colors from 'Static/typography/colors';
import Fonts from 'Static/typography/fonts';
import TYPE_LABELS from 'Static/typography/labels';

const slideIn = keyframes`
  from {
    transform: translateY(-100%);
    height: 0;
    opacity: 0;
  }
  to {
    transform: translateY(0);
    height: 5.2rem;
    opacity: 1;
  }
`;

const slideOut = keyframes`
  from {
    transform: translateY(0);
    height: 5.2rem;
    opacity: 1;
  }
  to {
    transform: translateY(-100%);
    height: 0;
    opacity: 0;
  }
`;

export const SectionNavigatorWrapper = styled.nav<{
	$isVisible?: boolean;
	$listGap: number;
	$isRedesigned?: boolean;
}>`
	display: flex;
	justify-content: center;
	align-items: center;
	border-bottom: ${({ $isVisible }) => ($isVisible ? '1px' : 0)} solid
		${Colors.GREY.E2};
	position: sticky;
	top: ${({ $isRedesigned }) => ($isRedesigned ? 7.9 : 12.9)}rem;
	height: ${({ $isVisible }) => ($isVisible ? '5.2rem' : 0)};
	z-index: 6;
	background: ${Colors.WHITE};
	animation: ${({ $isVisible }) => ($isVisible ? slideIn : slideOut)} 0.3s
		ease-in-out;

	.navigator-container {
		height: 100%;
		margin-bottom: -0.2rem;

		&:after,
		&:before {
			height: calc(100% - 0.1rem);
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
		width: 120em;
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
		top: 1.8rem !important;
		z-index: 20;

		&::before {
			position: absolute;
			bottom: 0;
			height: 3.2rem;
			width: 18rem;
			content: '';
			z-index: 0;
			pointer-events: none;
		}
	}

	.prev-button,
	.next-button {
		height: 2.4rem;
		width: 2.4rem;
		top: 2.75rem;

		svg {
			height: 0.9rem;
		}
	}

	.prev-button {
		left: 0.8rem;
	}

	.next-button {
		right: 0.8rem;
	}
`;

export const SectionNavigatorListItem = styled.li<{
	$active?: boolean;
}>`
	display: flex;
	align-items: center;
	cursor: pointer;

	.list-item-text {
		${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_REGULAR)};
		color: ${Colors.GREY['66']};
		white-space: nowrap;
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
}>`
	position: absolute;
	bottom: -0.1rem;
	left: ${({ $left }) => $left};
	width: ${({ $width }) => $width};
	height: 0.3rem;
	background: ${Colors.GREY_DS.G2};
	transition: all 0.2s linear;
`;
