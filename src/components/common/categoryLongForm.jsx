import React from 'react';
import PropTypes from 'prop-types';
import sliceHandler from './slices/sliceHandler';
import styled from 'styled-components';
import colors from 'Static/typography/colors';

const LongformWrapper = styled.div`
	font-size: 8px;
	border-top: 1em solid ${colors.GREY.F7};
	margin-top: 3.25em;
	display: grid;
	grid-row-gap: 9em;
	padding: 6em 2rem;
	@media (max-width: 768px) {
		padding-left: 1em;
		padding-right: 1em;
	}
`;

const CategoryLongForm = ({ slices, parentProps }) => (
	<LongformWrapper>
		{slices
			.map((slice) => sliceHandler(slice, parentProps))
			.filter((slice) => !!slice)}
	</LongformWrapper>
);

CategoryLongForm.prototype = {
	slices: PropTypes.array,
};

export default CategoryLongForm;
