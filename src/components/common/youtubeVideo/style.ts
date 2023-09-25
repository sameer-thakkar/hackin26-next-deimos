import styled, { css } from 'styled-components';

import { COLORS } from '@headout/fresh-aer';

export const disableActions = css`
	touch-action: none;
	pointer-events: none;
`;

const hide = css`
	opacity: 0;
	visibility: hidden;
	z-index: 0;
	${disableActions}
`;

const show = css`
	visibility: visible;
	opacity: 1;
	z-index: 2;
	touch-action: all;
	pointer-events: all;
`;

export const StyledCarouselContainer = styled.div<{ $isPlaying: boolean }>`
	height: 100%;
	width: 100%;
	transition: all 0.7s ease;
	${show}

	${({ $isPlaying }) => $isPlaying && hide}
`;

export const StyledVideoContainer = styled.div<{ $isPlaying: boolean }>`
	height: 100%;
	${hide}

	${({ $isPlaying }) => $isPlaying && show}
	position: absolute;
	left: 50%;
	top: 50%;
	transform: translate(-50%, -50%);
	cursor: pointer;
	height: 100%;
	width: 100%;
	transition: all 0.7s ease;
	border-radius: 0.8rem;
	overflow: hidden;
	--plyr-color-main: ${COLORS.BRAND_COLORS.WHITE};
	--plyr-video-control-background-hover: rgba(0, 0, 0, 0.2);

	.plyr {
		height: 100%;

		.plyr__control.plyr__control--overlaid {
			color: black;
		}

		.plyr__controls__item.plyr__time--current.plyr__time {
			--plyr-font-size-time: 14px;
			line-height: 16px;
			margin-bottom: 0.32rem;
		}

		.plyr__menu__container {
			--plyr-video-control-color-hover: #000;
			--plyr-control-toggle-checked-background: #4a5464;
		}

		@media (max-width: 768px) {
			&:fullscreen {
				.plyr__controls {
					margin-bottom: 7rem;
				}
			}
		}
	}
`;

export const StyledBigPlayButton = styled.button<{
	$isPlaying: boolean;
	$hide: boolean;
}>`
	height: 6.4rem;
	width: 6.4rem;
	background-color: ${COLORS.BRAND_COLORS.WHITE};
	border-radius: 50%;
	transition: all 0.7s ease;
	position: absolute;
	left: 50%;
	top: 50%;
	transform: translate(-50%, -50%);
	cursor: pointer;
	${show}
	display: flex;
	justify-content: center;
	align-items: center;

	${({ $isPlaying }) => $isPlaying && hide}
	${({ $hide }) => $hide && disableActions}

	svg {
		height: 4.5rem;
		width: 4.5rem;
		transition: all 0.7s ease;
		fill: #000000;
		touch-action: none;
		pointer-events: none;
	}

	&:hover {
		background-color: #f6f6f6;
	}
`;
