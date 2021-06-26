import React from 'react';
import styled from 'styled-components';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import { strings } from 'Constants/strings';
import { Emoji100Svg } from 'Assets/svg/productPage';
import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';

const Wrapper = styled.div`
	display: flex;
	align-items: center;
	justify-content: center;

	margin-top: 1.6em;
	svg {
		width: 1.6em;
		height: 1.6em;
		margin-right: 1em;
	}
	.best-price {
		text-transform: uppercase;
		color: ${colors.PINK};
		font-family: ${fonts.HALYARD.TEXT};
		letter-spacing: 0.08em;
		font-size: 1em;
		font-weight: 500;
	}
`;

const BestPriceGuaranteed = () => {
	return (
		<Wrapper>
			<Emoji100Svg />
			<LSpan className='block best-price'>{strings.BBC_BEST_PRICE}</LSpan>
		</Wrapper>
	);
};

export default BestPriceGuaranteed;
