/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { COLORS } from '@headout/fresh-aer';

import TYPE_LABELS from 'Static/typography/labels';

export const HeaderWrapper = styled.div<{
	$scrolledUp?: boolean;
	$disableShadow?: boolean;
}>`
	z-index: 103;
	position: fixed;
	top: 0px;
	width: 100%;
	display: flex;
	-webkit-box-align: center;
	align-items: center;
	-webkit-box-pack: justify;
	justify-content: space-between;
	height: 3.5rem;
	padding: 0px 1rem;
	padding-left: calc(1rem - 4px);

	${({ $scrolledUp }) =>
		$scrolledUp &&
		`background-color: ${COLORS.BRAND_COLORS.WHITE};
			box-shadow: 0px 2px 8px 0px rgba(0, 0, 0, 0.1);
			border-bottom: 1px solid ${COLORS.GRAY.G6};
		`};

	${({ $disableShadow }) =>
		$disableShadow && `box-shadow: 0px 0px 0px 0px rgba(0, 0, 0, 0);`}

	.header-heading {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_XS)};
		line-height: 20px;
		letter-spacing: 0.6px;
		text-align: center;
		color: ${COLORS.GRAY.G2};
	}

	.left,
	.right {
		height: 100%;
	}

	.left {
		display: flex;
		justify-content: flex-start;
		align-items: center;

		button {
			padding: 4px;
		}

		.icon-container {
			svg {
				transform: rotate(180deg);
			}
		}
	}

	.right {
		display: flex;
		align-items: center;
		justify-content: flex-end;

		.help-icon-mobile {
			line-height: 0.625rem;
		}
	}
`;
