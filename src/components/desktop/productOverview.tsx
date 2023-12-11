import React from 'react';
import styled from 'styled-components';

import ProductPageDescriptors from 'Components/common/productPageDescriptors';

const ProductOverviewWrapper = styled.div`
	margin: 2.4rem 0;
`;

const ProductOverview = ({ product, disableTranslate, cookies }: any) => (
	<ProductOverviewWrapper className={disableTranslate ? 'notranslate' : ''}>
		<ProductPageDescriptors product={product} cookies={cookies} />
	</ProductOverviewWrapper>
);

export default ProductOverview;
