/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { COLORS } from '@headout/fresh-aer';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const IconWrapper = styled.div<{ $isSection?: boolean }>`
	position: relative;
	width: min-content;
	z-index: 1;
	img {
		height: 2rem;
	}
`;

export const MarkerText = styled.p`
	position: absolute;
	top: 44%;
	left: 49%;
	transform: translate(-45%, -75%);
	margin: 0;
	display: flex;
	justify-content: center;
	align-items: center;
	width: max-content;
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR_HEAVY)}
	color: ${COLORS.BRAND_COLORS.PURPS};
`;

export const MapContainer = styled.div`
	position: relative;
	height: 100%;
	width: 100%;
	.marker-title {
		margin-top: 1.5625rem;
	}
	.leaflet-tooltip {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL_HEAVY)}
		color: ${colors.BLACK};
	}
	.leaflet-control-attribution {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)}
	}
`;
