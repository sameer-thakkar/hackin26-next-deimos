/* eslint-disable-next-line no-restricted-imports */
import styled, { css } from 'styled-components';

import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';

export const SeatingChartWrapper = styled.div`
	.seating-chart-svg {
		svg {
			max-height: 13.75rem;
			margin: auto;
			padding: 0.625rem 1.5rem;
			width: 100%;

			circle,
			ellipse,
			line,
			path,
			polygon,
			polyline,
			rect,
			use {
				cursor: pointer;

				&.selected {
					fill: ${colors.PURPS};
					stroke: #8090a0;
				}

				&.stage {
					fill: rgb(255, 187, 88, 37%);
					stroke: rgb(255, 187, 88, 30%);
				}
			}

			text {
				font-family: ${fonts.HALYARD.TEXT};
				fill: #444;
			}
		}
	}

	#availableSeats {
		background: ${colors.WHITE};
		max-width: 12.5rem;
		z-index: 2;
		display: none;
		position: absolute;
		font-size: 0.75rem;
		font-weight: 500;
		border-radius: 0.0625rem;
		overflow-wrap: break-word;
		line-height: 1.125rem;
		pointer-events: none;

		.seatmapWrapper {
			padding: 0.625rem;
			.bestSeats {
				margin-bottom: 0.25rem;
				font-weight: bold;
				font-size: 0.6875rem;
			}
			.outerDiv {
				margin-bottom: 0.25rem;
				.timeSlot {
					font-weight: 600;
				}
			}
		}
	}
`;
