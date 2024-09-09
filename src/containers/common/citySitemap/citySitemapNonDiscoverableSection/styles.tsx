/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import Colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const StyledCitySitemapNonDiscoverableSectionWrapper = styled.div`
	width: 100%;
	background: ${Colors.GREY.F8};
	display: flex;

	.content-wrapper {
		display: flex;
		flex-direction: column;
		padding: 1.5rem 0.75rem;
		width: 100%;
	}

	.heading {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
		color: ${Colors.GREY['44']};
		margin-bottom: 0.75rem;
		padding: 0 0.75rem;
	}

	.non-discoverable-cities-grid {
		display: grid;
		grid-template-columns: repeat(1, minmax(0, 1fr));
		gap: 0.25rem;
	}

	@media only screen and (min-width: 768px), print {
		padding: 2.625rem 0;
		margin: 0 auto;
		justify-content: center;

		.content-wrapper {
			max-width: 75rem;
			width: 75rem;
			padding: unset;
		}

		.heading {
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_LARGE)};
			margin-bottom: 1.25rem;
			padding: unset;
		}

		.non-discoverable-cities-grid {
			gap: 2rem 0.75rem;
			grid-template-columns: repeat(4, minmax(0, 1fr));
			margin-left: -0.75rem;
		}
	}
`;

export const StyledNonDiscoverableCityItem = styled.a`
	display: flex;
	flex-direction: column;
	gap: 0.25rem;
	padding: 0.75rem;
	border-radius: 8px;
	width: 100%;

	.heading-text {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR_HEAVY)};
		color: ${Colors.GREY['44']};
		text-decoration: underline;
	}

	.subheading-text {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
		color: ${Colors.GREY['66']};
	}

	&:focus {
		outline: 0.0625rem solid ${Colors.GREY['44']};
	}

	&:hover {
		cursor: pointer;
		background-color: ${Colors.GREY.F0};
	}

	@media only screen and (min-width: 768px), print {
		.heading-text {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_LARGE_HEAVY)};
		}

		.subheading-text {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)};
		}
	}
`;
