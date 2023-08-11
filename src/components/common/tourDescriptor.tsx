import React from 'react';
import styled from 'styled-components';

import Conditional from 'Components/common/conditional';
import LSpan from 'Components/common/localizedTags/localizedSpan';

import { descriptorSvg } from 'Constants/descriptorSvg';

import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';

const Descriptor = styled.div`
	display: flex;
	align-items: center;
	margin-bottom: 1.6rem;
	margin-right: 1.6rem;

	.svg-image {
		svg {
			fill: ${colors.GREY['44']};
			width: 1.6em;
		}
	}

	.label {
		width: max-content;
		font-family: ${fonts.HALYARD.TEXT};
		color: ${colors.GREY['44']};
		font-size: 1.7rem;
		margin-left: 0.8rem;
	}

	@media only screen and (max-width: 768px) {
		margin-bottom: 1.2rem;
		.label {
			margin-left: 1.6rem;
			font-size: 1.5rem;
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
