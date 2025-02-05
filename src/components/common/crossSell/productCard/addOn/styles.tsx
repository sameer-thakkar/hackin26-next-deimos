import type { HTMLAttributes, PropsWithChildren, Ref } from 'react';
import { forwardRef } from 'react';
// eslint-disable-next-line no-restricted-imports
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { COLORS } from '@headout/fresh-aer';
import { css } from '@headout/pixie/css';

import TYPE_LABELS from 'Static/typography/labels';

interface AddOnCardWrapperProps extends HTMLAttributes<HTMLDivElement> {}

export const AddOnCardContainer = forwardRef<
	HTMLDivElement,
	PropsWithChildren<AddOnCardWrapperProps>
>(({ children, ...props }, ref: Ref<HTMLDivElement>) => {
	return (
		<div
			{...props}
			className={css({
				position: 'relative',
				marginBottom: 'space.20',
			})}
			ref={ref}
		>
			{children}
		</div>
	);
});

export const productCardInnerSection = css({
	display: 'flex',
	flexDirection: 'row',
	zIndex: 100,
	backgroundColor: `${COLORS.BRAND_COLORS.WHITE}`,
	border: '1px solid rgba(226, 226, 226, 1)',
	background: 'rgba(255, 255, 255, 1)',
	borderRadius: '12px',
	overflow: 'hidden',
	position: 'relative',
	padding: '12px',

	'& > .left-section': {
		marginRight: '12px',
		display: 'flex',
		flexDirection: 'column',
	},

	'& > .right-section': {
		display: 'flex',
		flexDirection: 'column',
		alignItems: 'center',
		justifyContent: 'flex-start',
		marginLeft: 'auto',

		'& > .product-image': {
			borderRadius: '8px',
			overflow: 'hidden',
			minWidth: '136px',
			height: '102px',
			display: 'flex',
			justifyContent: 'center',
			alignItems: 'center',
			position: 'relative',
			backgroundColor: 'core.grey.100',

			'& > .card-image': {
				width: '100%',
				height: '100%',
				objectFit: 'cover',
			},
		},
	},
});

export const productNameTitleText = css({
	textStyle: 'Semantics/Heading/Regular',
	lineClamp: 2,
	boxOrient: 'vertical',
	overflow: 'hidden',
	color: 'semantic.text.grey.1',
	textOverflow: 'ellipsis',
});

export const productSummary = css({
	marginTop: 'space.6',
	'& > .summary-content': {
		lineClamp: 2,
		boxOrient: 'vertical',
		overflow: 'hidden',
		textOverflow: 'ellipsis',
		'& > p': {
			textStyle: 'Semantics/UI Label/Small',
			color: 'semantic.text.grey.3',
		},
	},
});

export const productPrice = css({
	marginTop: 'auto',
	'& > .price-text': {
		textStyle: 'Semantics/UI Label/Large (Heavy)',
		color: 'semantic.text.grey.1',
	},
});

export const ProductAddCTAWrapper = styled.div<{
	isLoading: boolean;
	shouldShowExpandedState: boolean;
}>`
	border: 1px solid ${COLORS.BRAND_COLORS.PURPS};
	align-self: center;
	z-index: 100;
	border-radius: 8px;
	overflow: hidden;
	background-color: ${COLORS.BRAND_COLORS.WHITE};
	margin-top: -20px;
	box-shadow: 0px 1px 6px 1px rgba(17, 17, 17, 0.1);
	transition: all 0.2s ease-in;
	min-width: 112px;
	min-height: 36px;
	position: relative;

	.input-stepper {
		position: absolute;
		width: 100%;
		height: 100%;
		top: 50%;
		transform: ${({ shouldShowExpandedState }) =>
			shouldShowExpandedState
				? 'translateY(-50%) translateZ(0)'
				: 'translateY(150%) translateZ(0)'};
		transition: transform 0.3s ease-in-out;
	}

	.loading-dots {
		position: absolute;
		top: 50%;
		left: 50%;
		transform: ${({ isLoading, shouldShowExpandedState }) =>
			shouldShowExpandedState
				? 'translate(-50%, -150%) translateZ(0)'
				: isLoading
				? 'translate(-50%, -50%) translateZ(0)'
				: 'translate(-50%, 150%) translateZ(0)'};
		opacity: ${({ isLoading }) => (isLoading ? 1 : 0)};
		transition: transform 0.3s ease-in-out, opacity 0.3s ease-in-out;
	}

	.add-cta {
		${getFontDetailsByLabel(TYPE_LABELS.TABLE_SMALL_HEAVY)};
		color: ${COLORS.BRAND_COLORS.PURPS};
		position: absolute;
		height: 100%;
		width: 100%;
		display: flex;
		justify-content: center;
		align-items: center;
		top: 50%;
		transform: ${({ isLoading, shouldShowExpandedState }) =>
			isLoading || shouldShowExpandedState
				? 'translateY(-150%) translateZ(0)'
				: 'translateY(-50%) translateZ(0)'};
		transition: transform 0.3s ease-in-out;
	}
`;

AddOnCardContainer.displayName = 'AddOnCardWrapper';
