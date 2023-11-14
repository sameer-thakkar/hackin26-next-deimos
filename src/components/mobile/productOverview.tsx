import React from 'react';

import withCookies from 'HOC/withCookies';

import { BookNowTravelLaterBanner } from 'Components/common/bookNowTravelLaterBanner';
import Conditional from 'Components/common/conditional';
import ProductPageDescriptors from 'Components/common/productPageDescriptors';

import { isTourGroupOpenDated } from 'Utils/bookingFlowUtils';

type Props = {
	product?: any;
	cookies?: any;
};

const ProductOverview = ({
	product,
	// @ts-expect-error TS(6133): 'cookies' is declared but its value is never read.
	cookies,
}: Props) => {
	return (
		<>
			<Conditional if={isTourGroupOpenDated(product)}>
				<BookNowTravelLaterBanner />
			</Conditional>

			<ProductPageDescriptors product={product} className='no-margin' />
		</>
	);
};

export default withCookies(ProductOverview);
