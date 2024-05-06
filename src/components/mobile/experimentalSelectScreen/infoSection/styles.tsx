import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import TYPE_LABELS from 'Static/typography/labels';

export const InfoBox = styled.div<{
	$clampText?: boolean;
	$hasBottomBar?: boolean;
	$isOpen: boolean;
}>`
	padding: 1.2rem 1.2rem 1.2rem 1.8rem;
	margin: 1.6rem 1.6rem
		${({ $hasBottomBar }) => ($hasBottomBar ? '10rem' : '3.6rem')} 1.6rem;
	background: #f1f5ff;
	border-radius: 0.4rem;
	overflow: hidden;
	position: relative;

	&::after {
		content: '';
		height: 100%;
		width: 0.6rem;
		background: #447cff;
		position: absolute;
		left: 0;
		top: 0;
	}

	h6 {
		${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_REGULAR)};
		color: #114cd6;
	}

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

		margin-top: 0.4rem;
	}

	.read-more {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
		text-decoration: underline;
		margin-top: 0.2rem;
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
		margin-top: 0.4rem;
		ul {
			li {
				display: flex;
				align-items: start;
				gap: 0.4rem;
				margin-bottom: 0.4rem;
				${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_SMALL)}
				position: relative;
				padding-left: 1rem;
				&::after {
					content: '';
					position: absolute;
					height: 0.3rem;
					width: 0.3rem;
					background: #444444;
					margin: 0 auto;
					left: 0;
					margin-top: 0.8rem;
				}
			}
		}
	}
`;
