import React from 'react';
import styled, { css } from 'styled-components';

import { getDescriptorList } from 'Utils/productUtils';

import colors from 'Static/typography/colors';

import TourDescriptor from './tourDescriptor';

const gridLayout = css`
	display: grid;
	grid-template-columns: auto auto auto;
	grid-template-rows: auto auto;
	align-items: space-between;
`;

const flexLayout = css`
	display: flex;
	> div {
		margin-right: 3.2rem;
	}
`;

const DescriptorsWrapper = styled.div<{
	useGridLayout?: boolean;
	$isRedesigned?: boolean;
}>`
	${({ useGridLayout }) => (useGridLayout ? gridLayout : flexLayout)};
	margin: ${({ $isRedesigned }) =>
		$isRedesigned ? '2.4rem 0 2rem' : '4rem 0 2rem'};
	max-width: 100%;

	@media only screen and (max-width: 768px) {
		margin: 2em 0 2em;
		display: block;
		border-bottom: 1px solid ${colors.GREY.G7};

		&.no-margin {
			margin: 0 0 2rem;
		}
	}
`;

type Props = {
	product: any;
	cookies?: any;
	className?: string;
	isRedesignedExperiment?: boolean;
};

const ProductPageDescriptors = ({
	product,
	className,
	isRedesignedExperiment,
}: Props) => {
	const descriptors = getDescriptorList(product).filter((x: any) => x);
	const descriptorsLength = descriptors.length;

	if (!descriptorsLength) return null;

	return (
		<DescriptorsWrapper
			useGridLayout={descriptorsLength > 3}
			className={className}
			$isRedesigned={isRedesignedExperiment}
		>
			{descriptors.map((item: any) => (
				<TourDescriptor
					icon={item.icon}
					label={item.label}
					key={item.label}
				/>
			))}
		</DescriptorsWrapper>
	);
};

export default ProductPageDescriptors;
