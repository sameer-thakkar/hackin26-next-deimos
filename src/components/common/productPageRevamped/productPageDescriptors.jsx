import React from 'react';
import styled, { css } from 'styled-components';
import TourDescriptor from './tourDescriptor';
import PropTypes from 'prop-types';
import { getDescriptorList } from 'Utils/productUtils';
import colors from 'Static/typography/colors';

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

const ProductPageDescriptors = ({
	product,
	cookies,
	showFlexiCancellation,
}) => {
	const descriptors = getDescriptorList(
		product,
		cookies,
		showFlexiCancellation,
	).filter(x => x);

	const descriptorsLength = descriptors.size;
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
	showFlexiCancellation: PropTypes.bool,
};

export default ProductPageDescriptors;
