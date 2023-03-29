import React from 'react';
import PropTypes from 'prop-types';
import styled, { css } from 'styled-components';

import { getDescriptorList } from 'Utils/productUtils';

import colors from 'Static/typography/colors';

import TourDescriptor from './tourDescriptor';

const gridLayout = css`
	display: grid;
	grid-template-columns: auto auto auto;
	grid-template-rows: auto auto;
	align-items: space-between;
`;

const flexLayout = css`
	display: flex;
	> div {
		margin-right: 3.2rem;
	}
`;

const DescriptorsWrapper = styled.div`
	${({ useGridLayout }) => (useGridLayout ? gridLayout : flexLayout)};
	margin: 4em 0 2em;
	max-width: 100%;

	@media only screen and (max-width: 768px) {
		margin: 2em 0 2em;
		display: block;
		border-bottom: 1px solid ${colors.GREY.G7};
	}
`;

const ProductPageDescriptors = ({ product }) => {
	const descriptors = getDescriptorList(product).filter(x => x);
	const descriptorsLength = descriptors.length;

	if (!descriptorsLength) return null;

	return (
		<DescriptorsWrapper useGridLayout={descriptorsLength > 3}>
			{descriptors.map(item => (
				<TourDescriptor
					icon={item.icon}
					label={item.label}
					key={item.label}
				/>
			))}
		</DescriptorsWrapper>
	);
};

ProductPageDescriptors.propTypes = {
	product: PropTypes.object.isRequired,
	cookies: PropTypes.object,
};

export default ProductPageDescriptors;
