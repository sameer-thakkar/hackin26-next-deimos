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
	padding: ${({ $isDesktop }) =>
		$isDesktop
			? `0.75rem 0.75rem 0.875rem 1.125rem`
			: '0.75rem 0.75rem 0.875rem 1.2rem'};

	margin: ${({ $isDesktop }) =>
		$isDesktop ? `7px 16px 0 16px` : '2rem 1rem 2rem 1rem'};
	border-radius: 0.375rem;
	overflow: hidden;
	position: relative;

	border: 1px solid ${colors.GREY.E2};
	border-left: 0;

	&::after {
		content: '';
		height: 100%;
		width: 0.375rem;
		background-image: radial-gradient(
				at 1.954732510288066% 100%,
				#0b4744 0px,
				transparent 50%
			),
			radial-gradient(at 100% 0%, #0f5753 0px, transparent 50%);
		background-color: #001d1c;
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
						? getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_MEDIUM)
						: getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)};
			}
		}

		p {
			${({ $isDesktop }) =>
				$isDesktop
					? getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_MEDIUM)
					: getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)};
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
					? getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_MEDIUM)
					: getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)};
		}
		ul {
			li {
				margin-bottom: 0.25rem;
				${({ $isDesktop }) =>
					$isDesktop
						? getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_MEDIUM)
						: getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)};
				position: relative;
				${({ $isSingleItem }) =>
					$isSingleItem
						? `
							padding-left: 0;
						`
						: `
							line-height: 20px;
							padding-left: 0.625rem;
						`}

				a {
					${({ $isDesktop }) =>
						$isDesktop
							? getFontDetailsByLabel(
									TYPE_LABELS.PARAGRAPH_MEDIUM,
							  )
							: getFontDetailsByLabel(
									TYPE_LABELS.PARAGRAPH_REGULAR,
							  )};
					text-decoration: underline;
				}

				&::after {
					content: '';
					position: absolute;
					height: 0.1875rem;
					width: 0.1875rem;
					background: ${colors.GREY['44']};
					margin: 0 auto;
					left: 0;
					top: 0;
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
