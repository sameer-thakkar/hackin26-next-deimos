import styled, { css } from 'styled-components';

import { COLORS } from '@headout/fresh-aer';

const hide = css`
	opacity: 0;
	visibility: none;
	z-index: 0;
	touch-action: none;
	pointer-events: none;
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
	--plyr-color-main: ${COLORS.BRAND_COLORS.PURPS};

	.plyr {
		height: 100%;
		@media (max-width: 768px) {
			&:fullscreen {
				.plyr__controls {
					margin-bottom: 7rem;
				}
			}
		}
	}
`;

export const StyledBigPlayButton = styled.button<{ $isPlaying: boolean }>`
	height: 100px;
	width: 100px;
	background-color: ${COLORS.BRAND_COLORS.PURPS};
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

	svg {
		height: 60px;
		width: 60px;
		transition: all 0.7s ease;
		fill: white;
		touch-action: none;
		pointer-events: none;
	}

	&:hover {
		background-color: white;
		svg {
			fill: ${COLORS.BRAND_COLORS.PURPS};
		}
	}

	@media (max-width: 768px) {
		height: 70px;
		width: 70px;

		svg {
			height: 45px;
			width: 45px;
		}
	}
`;
