import React from 'react';
import styled from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { getFontDetailsByLabel } from '@headout/aer';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

import LSpan from './localizedTags/localizedSpan';

const BookingFlowTitleStyled = styled.div`
	.booking-title {
		color: ${colors.GREY_DS.G2};
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_LARGE)};
	}
`;

const Span = styled.span`
	margin-left: 1.5rem;

	a {
		text-decoration: underline;
	}

	@media (max-width: 768px) {
		margin: 0 0 0.75rem 0;
		display: block;
	}
`;

type Props = {
    title?: string;
};

// @ts-expect-error TS(2339): Property 'children' does not exist on type 'Props'... Remove this comment to see the full error message
const BookingFlowTitle = ({ title, children }: Props) => (
	<BookingFlowTitleStyled className='booking-flow-title'>
		<LSpan className='booking-title'>{title}</LSpan>
		<Span>{children}</Span>
	</BookingFlowTitleStyled>
);

export default BookingFlowTitle;
