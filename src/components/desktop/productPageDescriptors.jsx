import React from 'react';
import TourDescriptor from 'Components/common/tourDescriptor';
import PropTypes from 'prop-types';
import { getDescriptorList } from 'Utils/productUtils';

const ProductPageDescriptors = ({ product, cookies }) => (
	<div className='product-page-descriptors'>
		{getDescriptorList(product, cookies)
			.filter(x => x)
			.map((item, i) => (
				<TourDescriptor
					icon={item.icon}
					label={item.label}
					key={'descriptor'.concat(i)}
				/>
			))}
	</div>
);

ProductPageDescriptors.propTypes = {
	product: PropTypes.object.isRequired,
};

export default ProductPageDescriptors;
