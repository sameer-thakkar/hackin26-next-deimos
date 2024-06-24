import React from 'react';
import styled from 'styled-components';

import withCookies from 'HOC/withCookies';

import { BookNowTravelLaterBanner } from 'Components/common/bookNowTravelLaterBanner';
import Conditional from 'Components/common/conditional';
import { ProductDescriptor } from 'Components/common/descriptors/interface';
import LongDescriptors from 'Components/common/descriptors/longDescriptors';

import { isTourGroupOpenDated } from 'Utils/bookingFlowUtils';

const Wrapper = styled.div`
	.open-dated-banner {
		margin-top: -0.625rem;
	}
`;

type Props = {
	product?: any;
	cookies?: any;
	lang: string;
	poiInfo?: any;
};

const ProductOverview = ({
	product,
	// @ts-expect-error TS(6133): 'cookies' is declared but its value is never read.
	cookies,
	lang,
	poiInfo,
}: Props) => {
	return (
		<Wrapper>
			<Conditional if={isTourGroupOpenDated(product)}>
				<BookNowTravelLaterBanner className='open-dated-banner' />
			</Conditional>

			<LongDescriptors
				product={product}
				lang={lang}
				poiInfo={poiInfo}
				excludedDescriptors={[
					ProductDescriptor.MOBILE_TICKET,
					ProductDescriptor.INSTANT_CONFIRMATION,
					ProductDescriptor.TRANSFERS,
					ProductDescriptor.HOTEL_PICKUP,
				]}
			/>
		</Wrapper>
	);
};

export default withCookies(ProductOverview);
