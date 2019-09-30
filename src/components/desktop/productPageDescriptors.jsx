import React from 'react';
import { withCookies } from 'react-cookie';
import ProductPageDescriptorsBase from '../common/productPageDescriptors';

/**
 * Product page descriptors
 */

class ProductPageDescriptors extends ProductPageDescriptorsBase {
	getDescriptorHTMLFromList = () => (
		<div className='product-page-descriptors'>
			{this.getDescriptorList()}
		</div>
	);

	render() {
		return this.getDescriptorHTMLFromList();
	}
}

export default withCookies(ProductPageDescriptors);
