// eslint-disable-next-line no-restricted-imports
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const CitiesPageHeadingSection = styled.div`
	display: flex;
	margin: 1.5rem;
	justify-content: space-between;
	align-items: center;

	.heading-text {
		max-width: none !important;
	}

	.city-page-heading-container {
		max-width: 70% !important;
	}

	a {
		margin-left: 1.5rem;

		.show-more-container-mobile {
			display: flex;
			justify-content: center;
			align-items: center;
		}

		svg {
			height: 0.75rem;
			width: 0.75rem;
			stroke: #444;
			margin-left: 0.25rem;
			stroke-width: 0.0813rem;
		}

		.view-all-text {
			${getFontDetailsByLabel(TYPE_LABELS.BUTTON_SMALL)};
			color: ${colors.GREY['44']};
		}
	}
`;
