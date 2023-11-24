import React from 'react';
import styled from 'styled-components';

import ProductPageDescriptors from 'Components/common/productPageDescriptors';

const ProductOverviewWrapper = styled.div<{ $isRedesigned?: boolean }>`
	margin: ${({ $isRedesigned }) => ($isRedesigned ? '2.4rem 0' : '3rem 0')};
`;

const ProductOverview = ({
	product,
	disableTranslate,
	cookies,
	isRedesignedExperiment,
}: any) => (
	<ProductOverviewWrapper
		className={disableTranslate ? 'notranslate' : ''}
		$isRedesigned={isRedesignedExperiment}
	>
		<ProductPageDescriptors
			product={product}
			cookies={cookies}
			isRedesignedExperiment={isRedesignedExperiment}
		/>
	</ProductOverviewWrapper>
);

export default ProductOverview;
