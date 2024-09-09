/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import colors from 'Static/typography/colors';

export const SvgMapDisplayWrapper = styled.div`
	.seating-chart-svg {
		svg {
			circle,
			ellipse,
			line,
			path,
			polygon,
			polyline,
			rect,
			use {
				// do not use default color, it will be set by classes in SVG
				//fill: @gray-light;
				//stroke: @gray;
				cursor: pointer;

				.-transition;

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
				font-family: 'gotham', 'avenir', 'san francisco',
				'helvetica neue', 'roboto', 'serif';
				fill: #444;
			}
		}
	}

	#availableSeats {
		.content-inside {
			background: ${colors.WHITE};
            max-width: 12.5rem;
            z-index: 2;
            display: none;
            position: fixed;
            font-size: 0.75rem;
            font-weight: 500;
            pointer-events: none;
            border-radius: 2px;
            overflow-wrap: break-word;
            padding: 1.25rem 1.875rem;
        }
    }
}

`;
