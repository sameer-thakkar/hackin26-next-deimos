import React from 'react';
import styled from 'styled-components';
import TourDescriptor from './tourDescriptor';
import PropTypes from 'prop-types';
import { getDescriptorList } from 'Utils/productUtils';
import colors from 'Static/typography/colors';

const DescriptorsWrapper = styled.div`
	display: grid;
	grid-template-columns: auto auto auto;
	grid-template-rows: auto auto;
	align-items: space-between;
	margin: 4em 0 2em;
	max-width: 100%;

	@media only screen and (max-width: 768px) {
		margin: 2em 0 2em;
		display: block;
		border-bottom: 1px solid ${colors.GREY.G7};
	}
`;

const ProductPageDescriptors = ({ product, cookies }) => (
	<DescriptorsWrapper>
		{getDescriptorList(product, cookies)
			.filter(x => x)
			.map(item => (
				<TourDescriptor
					icon={item.icon}
					label={item.label}
					key={item.label}
				/>
			))}
	</DescriptorsWrapper>
);

ProductPageDescriptors.propTypes = {
	product: PropTypes.object.isRequired,
};

export default ProductPageDescriptors;
