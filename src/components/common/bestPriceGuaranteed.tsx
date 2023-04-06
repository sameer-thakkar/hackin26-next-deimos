import React from 'react';
import styled from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { getFontDetailsByLabel } from '@headout/aer';

import LSpan from 'Components/common/localizedTags/localizedSpan';

import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const Wrapper = styled.div`
	display: flex;
	align-items: center;
	justify-content: center;
	margin-top: 1.8rem;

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
