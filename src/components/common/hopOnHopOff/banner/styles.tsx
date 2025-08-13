/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { COLORS } from '@headout/fresh-aer';
import { css } from '@headout/pixie/css';

import TYPE_LABELS from 'Static/typography/labels';

import { ChevronContainer } from '../header/styles';

export const Banner = styled.div<{ $showHoHoExperimentV2: boolean }>`
	display: flex;
	flex-direction: column;
	width: 100%;
	padding: 24px 1rem 8px;
	z-index: 1;
	position: relative;
	overflow: hidden;

	@media (max-width: 768px) {
		background: linear-gradient(
			0deg,
			#fafafa 0%,
			${COLORS.BRAND_COLORS.WHITE} 100%
		);
		box-shadow: 0px -1px 0px 0px ${COLORS.GRAY.G7} inset;
		margin-top: -1px;
		padding: 1.25rem 1rem 1.25rem;
		${({ $showHoHoExperimentV2 }) =>
			$showHoHoExperimentV2
				? 'padding: 18px 1rem 1.25rem;'
				: 'padding: 1.25rem 1rem 1.25rem;'}
	}
`;

export const BannerContentWrapper = styled.div`
	width: 75rem;
	margin: 0 auto;
	z-index: 2;
	position: relative;

	@media (max-width: 768px) {
		width: 100%;
		margin: 0;
		${ChevronContainer} {
			height: 1rem;
			width: 1rem;
			margin-bottom: 0.625rem;
			svg {
				path {
					stroke: ${COLORS.GRAY.G2};
				}
			}
		}
	}
`;

export const experienceTitleWrapperCss = css({
	maxWidth: '50rem',
	textStyle: 'heading.large',
	color: 'semantic.text.grey.1',
	'@media (max-width: 768px)': {
		textStyle: 'heading.regular',
		color: 'semantic.text.grey.1',
		maxWidth: '100%',
	},
});

export const DescriptorSection = styled.div`
	display: flex;
	flex-direction: column;
	justify-content: start;
	margin-top: 12px;
	gap: 0.5rem;

	.descriptor {
		display: flex;
		justify-content: start;
		align-items: start;
		max-width: 43.125rem;
		color: ${COLORS.BRAND_COLORS.WHITE}CC;

		.content {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)};
		}

		svg {
			height: 0.875rem;
			width: 0.875rem;
			min-width: 0.875rem;
			margin: 1px 0.375rem 0 0;
			path {
				stroke: ${COLORS.BRAND_COLORS.WHITE}CC;
			}
		}

		.details {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)};
			font-size: 0.9375rem;
			margin-left: 0.375rem;
			margin-top: 0.0625rem;
			text-decoration: underline;
			cursor: pointer;
			min-width: fit-content;
			color: ${COLORS.BRAND_COLORS.WHITE}F0;

			@media (max-width: 768px) {
				font-size: 14px;
			}
		}
	}

	@media (max-width: 768px) {
		.descriptor {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)};
		}
	}
`;

export const BackgroundElipse = styled.div<{ $position?: 'left' | 'right' }>`
	${({ $position }) =>
		$position === 'left'
			? `
        top: -0.625rem;
        left: -13rem;
        width: 25.1875rem;
        height: 25.1875rem;
    `
			: `
        right: -16.875rem;
        width: 38rem;
        height: 38rem;
        top: 2rem;
    `}
	position: absolute;
	background-color: red;
	border-radius: 50%;
	z-index: -1;
	background: radial-gradient(
		circle,
		${({ $position }) => ($position === 'left' ? '#2C0752BF' : '#4c075266')}
			0%,
		#150029 100%
	);
	box-shadow: 0 0 20px 20px #150029;
	filter: blur(30px);
`;
