import React from 'react';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import LSpan from 'Components/common/localizedTags/localizedSpan';

import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const Wrapper = styled.div`
	display: flex;
	align-items: center;
	justify-content: center;
	margin-top: 1.125rem;

	.best-price {
		text-transform: uppercase;
		color: ${colors.PURPS};
		${getFontDetailsByLabel(TYPE_LABELS.MISC_OVERLINE)};
	}
`;

const BestPriceGuaranteed = () => (
	<Wrapper>
		<LSpan className='block best-price'>{strings.BBC_BEST_PRICE}</LSpan>
	</Wrapper>
);

export default BestPriceGuaranteed;
