import React from 'react';
import styled from 'styled-components';

import withCookies from 'HOC/withCookies';

import { BookNowTravelLaterBanner } from 'Components/common/bookNowTravelLaterBanner';
import Conditional from 'Components/common/conditional';
import LongDescriptors from 'Components/common/descriptors/longDescriptors';
import ProductPageDescriptors from 'Components/common/productPageDescriptors';
import RenderOneOf from 'Components/common/renderOneOf';

import { isTourGroupOpenDated } from 'Utils/bookingFlowUtils';

const Wrapper = styled.div`
	.open-dated-banner {
		margin-top: -1rem;
	}
`;

type Props = {
	product?: any;
	cookies?: any;
	lang: string;
	isRedesignedDescriptors: boolean;
};

const ProductOverview = ({
	product,
	// @ts-expect-error TS(6133): 'cookies' is declared but its value is never read.
	cookies,
	lang,
	isRedesignedDescriptors,
}: Props) => {
	return (
		<Wrapper>
			<Conditional if={isTourGroupOpenDated(product)}>
				<BookNowTravelLaterBanner className='open-dated-banner' />
			</Conditional>

			<RenderOneOf
				positionalConditions={[
					!isRedesignedDescriptors,
					isRedesignedDescriptors,
				]}
			>
				<ProductPageDescriptors
					product={product}
					className='no-margin'
				/>
				<LongDescriptors product={product} lang={lang} />
			</RenderOneOf>
		</Wrapper>
	);
};

export default withCookies(ProductOverview);
