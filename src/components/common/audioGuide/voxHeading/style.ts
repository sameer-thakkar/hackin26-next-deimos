/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const AudioGuideHeader = styled.div`
	position: relative;
	display: flex;
	flex-direction: column;
	align-items: center;
	border-bottom: 1px solid rgba(228, 218, 244, 0);
	background: linear-gradient(
			180deg,
			rgba(233, 238, 255, 0) 0%,
			rgba(243, 233, 255, 0.5) 100%
		),
		#fff;
	height: 295px;

	h2 {
		${getFontDetailsByLabel(TYPE_LABELS.DISPLAY_LARGE)};
		color: ${colors.GREY_DS.G2};
		margin-top: 4.5rem;
	}

	.subheading {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_REGULAR)};
		color: ${colors.GREY_DS.G3};
		margin-top: 1.75rem;
	}

	img {
		position: absolute;
		right: 0;
		bottom: 0;
	}

	@media only screen and (max-width: 680px) {
		align-items: flex-start;
		padding-left: 24px;

		h2 {
			${getFontDetailsByLabel(TYPE_LABELS.DISPLAY_SMALL)};
			max-width: 300px;
			margin-top: 2rem;
		}

		.subheading {
			${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_LARGE)};
			margin-top: 0.75rem;
			max-width: 185px;
		}
	}
`;
