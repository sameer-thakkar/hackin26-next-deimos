/* eslint-disable-next-line no-restricted-imports */
import styled, { css } from 'styled-components';

import { COLORS } from '@headout/fresh-aer';

import colors from 'Static/typography/colors';

const enableControls = css`
	touch-action: initial;
	pointer-events: all;
`;

export const disableActions = css`
	touch-action: none;
	pointer-events: none;
`;

const hide = css`
	z-index: 0;
`;

const show = css`
	z-index: 3;
`;

export const StyledVideoContainer = styled.div<{ $isPlaying: boolean }>`
	${hide}

	${({ $isPlaying }) => $isPlaying && show}
	position: absolute;
	left: 50%;
	top: 50%;
	transform: translate(-50%, -50%);
	cursor: pointer;
	height: 100%;
	width: 100%;
	--plyr-color-main: ${COLORS.BRAND_COLORS.WHITE};
	--plyr-video-control-background-hover: rgba(0, 0, 0, 0.2);

	.plyr--video.plyr--hide-controls .plyr__controls {
		transition-delay: 2s;
		transform: translateY(1.25rem);
		opacity: 0;
	}

	.plyr {
		iframe {
			${disableActions}
			${({ $isPlaying }) => $isPlaying && enableControls}
			transition: all 0.3s ease;
		}

		.plyr__controls {
			opacity: 1;

			${({ $isPlaying }) =>
				!$isPlaying &&
				`
            margin-top: 1.25rem;
            opacity: 0;
            `}

			transition: opacity .4s ease-in-out .3s, transform .4s ease-in-out, margin-top .4s ease-in-out .3s;
		}

		.plyr__control.plyr__control--overlaid {
			background: ${COLORS.BRAND_COLORS.WHITE};
			color: ${colors.BLACK};
		}

		.plyr__controls__item.plyr__time--current.plyr__time {
			--plyr-font-size-time: 14px;
			line-height: 16px;
			margin-bottom: 0.2rem;
		}

		.plyr__menu__container {
			--plyr-video-control-color-hover: #000;
			--plyr-control-toggle-checked-background: #4a5464;
		}

		@media (min-width: 768px) {
			height: 100%;
		}

		@media (max-width: 768px) {
			.plyr__controls {
				padding-bottom: 3%;
			}

			.plyr__controls__item.plyr__control {
				background: rgba(0, 0, 0, 0.01);
			}

			&:fullscreen {
				.plyr__controls {
					margin-bottom: 4.375rem;
				}
			}
		}
	}

	@media (max-width: 768px) {
		z-index: 0;
	}
`;

export const StyledContainer = styled.div`
	position: relative;
	overflow: hidden;
`;
