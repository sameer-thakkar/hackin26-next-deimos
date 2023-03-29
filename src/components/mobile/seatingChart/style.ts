import styled, { css } from 'styled-components';

import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';

export const SeatingChartWrapper = styled.div<{
	$isArabianGrandPrixProduct: boolean;
}>`
	.seating-chart-svg {
		svg {
			max-height: 22rem;
			margin: auto;
			padding: 1rem 2.4rem;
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

			${({ $isArabianGrandPrixProduct }) =>
				$isArabianGrandPrixProduct &&
				css`
					max-height: 100%;
					padding: 1rem;
				`};
		}
	}

	#availableSeats {
		background: ${colors.WHITE};
		max-width: 20rem;
		z-index: 2;
		display: none;
		position: absolute;
		font-size: 1.2rem;
		font-weight: 500;
		border-radius: 0.1rem;
		overflow-wrap: break-word;
		line-height: 1.8rem;
		pointer-events: none;

		.seatmapWrapper {
			padding: 1rem;
			.bestSeats {
				margin-bottom: 0.4rem;
				font-weight: bold;
				font-size: 1.1rem;
			}
			.outerDiv {
				margin-bottom: 0.4rem;
				.timeSlot {
					font-weight: 600;
				}
			}
		}
	}
`;
