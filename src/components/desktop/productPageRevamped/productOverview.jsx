import React from 'react';
import PropTypes from 'prop-types';
import styled from 'styled-components';

import ProductRating from './productRating';

import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';
import ProductPageDescriptors from 'Components/common/productPageRevamped/productPageDescriptors';
// Utils
import { getSuffixNameFromTag } from 'Utils/productUtils';
import {
	trackEvent,
	getExperiencePageEventCommonProperties,
} from 'Utils/analytics';

const ProductOverviewWrapper = styled.div`
	margin: 3rem 0;
`;

const ProductOverview = ({ product, disableTranslate, cookies }) => {
	const className = disableTranslate ? 'notranslate' : '';

	return (
		<ProductOverviewWrapper className={className}>
			<ProductPageDescriptors product={product} cookies={cookies} />
		</ProductOverviewWrapper>
	);
};

ProductOverview.propTypes = {
	params: PropTypes.object,
	product: PropTypes.object,
	citiesMap: PropTypes.object,
	disableTranslate: PropTypes.bool,
	reviewSectionRef: PropTypes.any,
};

export default ProductOverview;
