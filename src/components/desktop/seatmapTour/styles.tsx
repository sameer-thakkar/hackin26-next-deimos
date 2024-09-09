/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import colors from 'Static/typography/colors';

export const TourPageWrapper = styled.main`
	flex-grow: 1;
	max-height: calc(100% - 5.3125rem);
	background-color: ${colors.GREY.F0};
	width: auto;
	display: flex;
	width: calc(100% - 22.25rem);
	& > .seatmap-iframe {
		flex-grow: 1;
		iframe {
			width: 100%;
			height: 100%;
			border: none;
			body {
				margin: 0;
				background-color: red;
			}
		}
		.seatmap-loader {
			height: 100% !important;
			flex-grow: 1;
			position: relative !important;
			display: flex;
			justify-content: center;
			align-items: center;
			background-color: ${colors.GREY.EB};
		}
	}
`;

export const SeatmapSelectPageContainer = styled.div<{
	hasPromotionBanner?: boolean;
}>`
	display: flex;
	flex-direction: column;
	height: ${({ hasPromotionBanner }) =>
		hasPromotionBanner ? 'calc(100vh - 50px)' : '100vh'};
	max-height: 100vh;
	max-width: 100vw;
	overflow: hidden;
`;
