import styled, { css } from 'styled-components';

export const VideoCarouselWrapper = styled.div`
	position: relative;
	border-radius: 0.8rem;
	z-index: 0;

	&.column-width {
		width: 100%;
		height: 56em;
		margin: 0 auto 2em auto;
	}

	&.full-width {
		width: 100%;
		padding-bottom: 33.67%;
	}

	.video-loader.page-loader {
		height: 100%;

		.spinning-loader {
			top: 40%;
		}

		.spinning-loader:before,
		.spinning-loader:after {
			border-top-color: white;
		}

		.spinning-loader:before {
			z-index: 100;
			animation: spin 1s infinite;
		}

		.spinning-loader:after {
			border: 6px solid #d8dadf;
		}
	}
`;

export const isActive = css`
	opacity: 2;
	z-index: 2;
`;

export const CarouselWrapper = styled.div`
	border-radius: 0.8rem;
	position: absolute;
	top: 0;
	left: 0;
	width: 100%;
	height: 100%;
	transition: all 0.7s ease;
	overflow: hidden;
`;

export const VideoCarouselPlayWrapper = styled.div`
	position: absolute;
	top: 0;
	left: 0;
	right: 0;
	bottom: 0;

	display: flex;
	align-items: center;
	justify-content: center;

	z-index: 1;
`;

export const VideoCarouselPlay = styled.svg`
	width: 8em;
	height: 8em;
	fill: rgba(255, 255, 255, 0.7);
	cursor: pointer;
`;

export const VideoWrapper = styled.div<{ showVideo: boolean }>`
	position: absolute;
	top: 0;
	left: 0;
	width: 100%;
	height: 100%;
	opacity: 0;
	z-index: -1;
	transition: all 0.7s ease;

	${props => props.showVideo && isActive}
`;
