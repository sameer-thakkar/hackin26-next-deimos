/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { COLORS } from '@headout/fresh-aer';

import TYPE_LABELS from 'Static/typography/labels';

export const EmptyRecommendationsScreenWrapper = styled.div`
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
	margin: 0 16px 0;
	height: calc(100vh - 56px - 109px);
	background-color: ${COLORS.BRAND_COLORS.WHITE};

	.lottie-container {
		max-width: 150px;
		max-height: 188px;
	}

	.text-container {
		margin-top: 4px;
		width: 100%;
		text-align: center;

		.hero-text {
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_REGULAR)};
		}

		.green-strip {
			display: flex;
			align-items: center;
			justify-content: center;
			margin-top: 12px;
			padding: 8px;
			width: 100%;
			background: linear-gradient(
				90deg,
				rgba(255, 255, 255, 0.6) 0%,
				rgba(219, 253, 219, 0.6) 19.29%,
				rgba(219, 253, 219, 0.6) 81.51%,
				rgba(255, 255, 255, 0.6) 100%
			);
			border: 1px solid;
			border-image-source: linear-gradient(
				90deg,
				rgba(255, 255, 255, 0.3) 0%,
				rgba(8, 130, 41, 0.3) 46.07%,
				rgba(255, 255, 255, 0.3) 100%
			);

			.savings-text {
				${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR_HEAVY)};
				color: ${COLORS.TEXT.OKAY_GREEN_3};
				margin-left: 4px;
				margin-bottom: 2px;
			}
		}
	}

	.proceed-to-checkout {
		margin-top: 70px;
		position: absolute;
		bottom: 128px;
		left: 50%;
		transform: translateX(-50%);

		.proceed-text {
			font-family: halyard-text, -apple-system;
			font-size: 14px;
			font-style: italic;
			font-weight: 400;
			line-height: 16px;
			text-align: center;
			color: ${COLORS.GRAY.G2};
		}

		.icon-container {
			margin-top: 12px;
			margin-left: auto;
			align-self: flex-end;
			display: flex;
			flex-direction: column;
			align-items: flex-end;
			margin-right: 14px;
		}
	}
`;
