import styled from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { getFontDetailsByLabel } from '@headout/aer';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const ShowTimingsContainer = styled.div`
	padding: 1.6rem 2rem;
	border-radius: 1.2rem;
	border: 1px solid ${colors.GREY.E2};

	@media (max-width: 768px) {
		margin: auto;
		width: calc(100vw - 4.8rem);
		padding: 1.2rem;
	} ;
`;

export const ShowTimingsTitle = styled.div`
	${getFontDetailsByLabel(TYPE_LABELS.MISC_OVERLINE_LARGE)};
	color: ${colors.GREY_DS.G4};

	@media (max-width: 768px) {
		${getFontDetailsByLabel(TYPE_LABELS.MISC_OVERLINE)};
	} ;
`;

export const ShowTimingContainer = styled.div`
	display: flex;
	margin-top: 1rem;

	@media (max-width: 768px) {
		flex-direction: column;
		margin-top: 1.2rem;
	} ;
`;

export const ShowPartContainer = styled.div`
	.show-part-heading {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
	}

	.durationContainer {
		margin-top: 0.4rem;
		display: flex;
		align-items: center;
	}

	.icon {
		margin-top: 2px;
	}

	.duration {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)};
		margin-left: 0.8rem;
	}
`;

export const ShowPartDetails = styled.div`
	margin: 2rem 0 0 0.8rem;
	${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_MEDIUM)};
	display: flex;
	flex-direction: column;
`;

export const StyledContainerItem = styled.div`
	display: flex;

	&.flex-column {
		flex-direction: column;
	}

	&.align-items-center {
		align-items: center;
	}

	${({
		// @ts-expect-error TS(2339): Property 'itemWidth' does not exist on type 'Pick<... Remove this comment to see the full error message
		itemWidth,
	}) => itemWidth && `width: ${itemWidth * 100}%;`}

	${({
		// @ts-expect-error TS(2339): Property 'marginLeft' does not exist on type 'Pick... Remove this comment to see the full error message
		marginLeft,
	}) => marginLeft && `margin-left: ${marginLeft}rem;`}
`;

export const Separator = styled.div`
	border-right: 1px solid ${colors.GREY.E2};
	margin: 0 4rem;

	@media (max-width: 768px) {
		border-right: 0;
		border-bottom: 1px solid ${colors.GREY.E2};
		margin: 1.6rem 0;
	} ;
`;

export const ShowPartDetailsContainer = styled.div`
	display: flex;
	flex-direction: column;
`;

export const ShowPartOneDetails = styled.div`
	display: flex;
	align-items: center;
`;

export const ShowPartDetailsMobile = styled.div<{ $marginLeft: string }>`
	${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)};
	margin-left: ${({ $marginLeft }) => $marginLeft};
`;
