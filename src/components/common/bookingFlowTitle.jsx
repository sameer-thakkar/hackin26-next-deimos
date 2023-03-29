import React from 'react';
import PropTypes from 'prop-types';
import styled from 'styled-components';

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

const BookingFlowTitle = ({ title, children }) => (
	<BookingFlowTitleStyled className='booking-flow-title'>
		<LSpan className='booking-title'>{title}</LSpan>
		<Span>{children}</Span>
	</BookingFlowTitleStyled>
);

BookingFlowTitle.propTypes = {
	title: PropTypes.string,
};

export default BookingFlowTitle;
