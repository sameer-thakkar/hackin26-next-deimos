import React from 'react';
import PropTypes from 'prop-types';
import styled from 'styled-components';
import LSpan from './localizedTags/localizedSpan';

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
	<div className='booking-flow-title'>
		<LSpan>{title}</LSpan>
		<Span>{children}</Span>
	</div>
);

BookingFlowTitle.propTypes = {
	title: PropTypes.string.isRequired,
};

export default BookingFlowTitle;
