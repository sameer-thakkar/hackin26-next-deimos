/* eslint-disable-next-line no-restricted-imports */
import styled, { keyframes } from 'styled-components';

import colors from 'Static/typography/colors';

const shine = keyframes`
  0% {
    background-position: -400px 0;
  }
  100% {
    background-position: 400 0;
  }
`;

export const SeatingChartWrapper = styled.div<{
	$isDesktop: boolean;
	$showShadow: boolean;
	$showSvg: boolean;
}>`
	width: 100%;
	height: ${({ $isDesktop }) => ($isDesktop ? '30rem' : '20rem')};
	display: flex;
	align-items: center;
	justify-content: center;
	padding: ${({ $isDesktop }) => ($isDesktop ? '0' : '1.5rem')};
	padding-bottom: 1rem;
	opacity: ${({ $showSvg }) => ($showSvg ? 1 : 0)};
	position: sticky;
	box-shadow: ${({ $showShadow }) =>
		$showShadow ? '0px 2px 12px -2px #ededed' : 'none'};

	margin-top: ${({ $isDesktop }) => (!$isDesktop ? '-24px' : '0')};
	background: ${({ $isDesktop, $showShadow }) =>
		$isDesktop ? colors.WHITE : $showShadow ? colors.WHITE : 'transparent'};

	.loader {
		height: 100% !important;
		width: 100%;
		border-radius: 8px;
		background: ${colors.GREY['F8']};
		animation: ${shine} 2s infinite linear forwards;
		background: linear-gradient(
			to right,
			#f0f0f0 8%,
			#f9f7f7 38%,
			#f0f0f0 54%
		);
		background-size: 400px 100%;
	}

	svg {
		height: 100% !important;
		width: 100%;
		border-radius: 8px;
		background: ${colors.GREY['F8']};

		#active-section {
			fill: ${colors.PURPS} !important;
		}

		#transparent-section {
			fill: transparent !important;
		}

		#hovered-section {
			fill: ${colors.PURPS_LEVEL[25]} !important;
		}
	}
`;
