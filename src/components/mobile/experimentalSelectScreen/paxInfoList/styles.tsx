/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const InfoBox = styled.div<{
	$clampText?: boolean;
	$hasBottomBar?: boolean;
	$isOpen: boolean;
}>`
	border-radius: 0.25rem;
	overflow: hidden;
	position: relative;
	padding: 0.75rem 1rem;
	border-bottom: 1px solid ${colors.GREY['E2']};
	margin-bottom: 1rem;
	.markdown {
		background: #f1f5ff;
		z-index: 100;
		opacity: ${({ $isOpen }) => ($isOpen ? '0' : '1')};
		position: absolute;
		ul {
			li {
				${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_SMALL)}
			}
		}
		p {
			${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_SMALL)};
		}
		margin-top: 0.25rem;
	}
	.read-more {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
		text-decoration: underline;
		margin-top: 0.125rem;
	}
	.openList {
		p {
			${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_SMALL)}
		}
		ul {
			li {
				a {
					display: inline;
				}
				display: flex;
				align-items: start;
				gap: 4px;
				margin-bottom: 0.25rem;
				${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_SMALL)}
				position: relative;
				padding-left: 0.625rem;
				&::after {
					content: '';
					position: absolute;
					height: 0.25rem;
					width: 0.25rem;
					border-radius: 50%;
					background: ${colors.GREY[44]};
					margin: 0 auto;
					left: 0;
					margin-top: 0.55rem;
				}
			}
		}
	}
`;
