/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const InfoBox = styled.div<{
	$clampText?: boolean;
	$hasBottomBar?: boolean;
	$isOpen: boolean;
	$isDesktop?: boolean;
	$isSingleItem?: boolean;
}>`
	padding: 0.75rem 0.75rem 0.75rem 1.125rem;

	${({ $isDesktop }) =>
		$isDesktop
			? `
		margin: 7px 16px 7px 16px
	`
			: 'margin: 1rem 1rem 2rem 1rem'};
	background: #f8f8f8;
	border-radius: 0.25rem;
	overflow: hidden;
	position: relative;

	&::after {
		content: '';
		height: 100%;
		width: 0.375rem;
		background: ${colors.GREY['66']};
		position: absolute;
		left: 0;
		top: 0;
	}

	h6 {
		${({ $isDesktop }) =>
			$isDesktop
				? getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_LARGE)
				: getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_REGULAR)};

		color: ${colors.GREY['44']};
	}

	.markdown {
		background: #f1f5ff;
		z-index: 100;
		opacity: ${({ $isOpen }) => ($isOpen ? '0' : '1')};
		position: absolute;

		ul {
			li {
				${({ $isDesktop }) =>
					$isDesktop
						? getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)
						: getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_SMALL)};
			}
		}

		p {
			${({ $isDesktop }) =>
				$isDesktop
					? getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)
					: getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_SMALL)};
		}

		margin-top: 0.25rem;
	}

	.read-more {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
		text-decoration: underline;
		margin-top: 0.125rem;
	}

	.openList {
		${({ $clampText }) =>
			$clampText &&
			`
			display: -webkit-box;
  			-webkit-line-clamp: 1;
  			-webkit-box-orient: vertical;
  			overflow: hidden;
  			text-overflow: ellipsis;
		`}
		margin-top: 0.25rem;
		p {
			${({ $isDesktop }) =>
				$isDesktop
					? getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)
					: getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_SMALL)};
		}
		ul {
			li {
				display: flex;
				align-items: start;
				gap: 0.25rem;
				margin-bottom: 0.25rem;
				${({ $isDesktop }) =>
					$isDesktop
						? getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)
						: getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_SMALL)};
				position: relative;
				padding-left: ${({ $isSingleItem }) =>
					$isSingleItem ? '0' : '0.625rem'};
				&::after {
					content: '';
					position: absolute;
					height: 0.1875rem;
					width: 0.1875rem;
					background: ${colors.GREY['44']};
					margin: 0 auto;
					left: 0;
					margin-top: 0.55rem;
					${({ $isSingleItem }) =>
						$isSingleItem &&
						`
						display: none;
					`}
				}
			}
		}
	}
`;
