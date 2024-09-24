import React from 'react';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { Button } from '@headout/eevee';
import { css } from '@headout/pixie/css';

import Conditional from 'Components/common/conditional';
import LSpan from 'Components/common/localizedTags/localizedSpan';

import { formatPrice } from 'Utils/gen';

import { BUTTON_LOADING_THRESHOLD_TIME } from 'Constants/constants';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const BarWrapper = styled.div`
	background-color: ${colors.WHITE};
	width: 100%;
	position: fixed;
	align-items: center;
	bottom: 0;
	z-index: 999;
	box-shadow: 0px -4px 12px rgba(0, 0, 0, 0.08);
`;

const BarContent = styled.div`
	display: grid;
	grid-template-columns: max-content auto max-content;
	grid-template-areas: 'name price cta' 'name price cta';
	max-width: 75rem;
	min-width: 62.5rem;
	margin: 0 auto;
	padding: 1.5rem 0;

	/* vertical line separator b/w title, price */
	&::after {
		content: '';
		display: block;
		height: 100%;
		width: 1px;
		grid-column: 2;
		grid-row: 1 / 3;
		background: ${colors.GREY['C4']};
	}
`;

const Name = styled.div`
	grid-area: name;
	justify-self: end;
	align-self: center;
	padding: 0 1.25rem 0 0;
	max-width: 25rem;

	.name-text {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
		color: ${colors.GREY['44']};
	}
`;

const Price = styled.div`
	grid-area: price;
	display: flex;
	flex-direction: column;
	margin-left: 1.25rem;
	align-self: center;
	justify-self: start;

	.from-text {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
		color: ${colors.GREY['88']};
	}

	.price-text {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
		color: ${colors.GREY['44']};
	}
`;

const buttonContainerStyles = css({
	width: '20rem',
});

type Props = {
	selectedVariantId?: number;
	product: any;
	onClick: (...args: any[]) => any;
	isButtonLoading: boolean;
	setIsButtonLoading: (state: boolean) => void;
};

const SelectedVariantBar = ({
	selectedVariantId,
	product,
	onClick,
	isButtonLoading,
	setIsButtonLoading,
}: Props) => {
	const { variants, currency } = product;
	const variantDetails = variants.find(
		(variant: any) => variant?.id === selectedVariantId,
	);
	if (!variantDetails) return null;
	const { name, listingPrice } = variantDetails;
	if (!listingPrice) return null;
	const { finalPrice, otherPriceExist } = listingPrice;
	const price = formatPrice(finalPrice, currency);

	return (
		<BarWrapper>
			<BarContent>
				<Name>
					<span className='name-text'>{name}</span>
				</Name>
				<Price>
					<Conditional if={otherPriceExist}>
						<LSpan className='from-text'>{strings.FROM}</LSpan>
					</Conditional>
					<span className='price-text'>{price}</span>
				</Price>
				<div className={buttonContainerStyles}>
					<Button
						as={'button'}
						state={isButtonLoading ? 'loading' : 'default'}
						data-qa-marker='tour-CTA-button'
						onClick={() => {
							setIsButtonLoading(true);
							setTimeout(() => {
								setIsButtonLoading(false);
							}, BUTTON_LOADING_THRESHOLD_TIME);
							onClick();
						}}
						primaryText={strings.CBB_CHECK_AVAIL}
					/>
				</div>
			</BarContent>
		</BarWrapper>
	);
};

export default SelectedVariantBar;
