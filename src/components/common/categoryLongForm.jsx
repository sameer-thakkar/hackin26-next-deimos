import React from 'react';
import PropTypes from 'prop-types';
import sliceHandler from './slices/sliceHandler';
import styled from 'styled-components';
import colors from 'Static/typography/colors';

const LongformWrapper = styled.div`
	font-size: 10px;
	border-top: 1em solid ${colors.GREY.F7};
	margin-top: 3.25em;
	display: grid;
	grid-row-gap: 7.2em;
	padding: 6em 2rem;
	@media (max-width: 768px) {
		padding-left: 1.6em;
		padding-right: 1.6em;
		grid-row-gap: 4.8em;
	}
`;

const CategoryLongForm = ({ slices, parentProps }) => (
	<LongformWrapper>
		{slices
			.map(slice => sliceHandler(slice, parentProps))
			.filter(slice => !!slice)}
	</LongformWrapper>
);

CategoryLongForm.prototype = {
	slices: PropTypes.array,
	parentProps: PropTypes.any,
};

export default CategoryLongForm;
