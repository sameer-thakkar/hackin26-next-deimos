import React from 'react';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import Conditional from 'Components/common/conditional';
import LSpan from 'Components/common/localizedTags/localizedSpan';

import { descriptorSvg } from 'Constants/descriptorSvg';

import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';

const Descriptor = styled.div`
	display: flex;
	align-items: center;
	margin-bottom: 1rem;
	margin-right: 1rem;

	.svg-image {
		svg {
			fill: ${colors.GREY['44']};
			width: 1rem;
		}
	}

	.label {
		width: max-content;
		font-family: ${fonts.HALYARD.TEXT};
		color: ${colors.GREY['44']};
		font-size: 1.0625rem;
		margin-left: 0.5rem;
	}

	@media only screen and (max-width: 768px) {
		margin-bottom: 0.75rem;
		.label {
			margin-left: 1rem;
			font-size: 0.9375rem;
		}
	}
`;

type Props = {
	icon?: string;
	label?: string;
	onClick?: (...args: any[]) => any;
	isMobile?: boolean;
};

const TourDescriptor = ({ icon, label, onClick }: Props) => {
	// @ts-expect-error TS(2538): Type 'undefined' cannot be used as an index type.
	const DescriptorSVG = descriptorSvg[icon];

	return (
		<Conditional if={DescriptorSVG}>
			<Descriptor onClick={onClick}>
				<div role='presentation'>
					<DescriptorSVG />
				</div>
				<LSpan className='label'>{label}</LSpan>
			</Descriptor>
		</Conditional>
	);
};

export default TourDescriptor;
