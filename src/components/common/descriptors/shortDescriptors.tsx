import styled, { css } from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import { getDescriptorObject } from 'Utils/productUtils';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const DescriptorsWrapper = styled.ul<{ $isRedesigned?: boolean }>`
	overflow: scroll;
	white-space: nowrap;
	display: flex;
	padding: 0.4rem 2.4rem 1.2rem 2.4rem;
	background: ${colors.DARK_PURPLE_BANNER_BG};
	color: ${colors.WHITE};
	&::-webkit-scrollbar {
		display: none;
	}

	@media (min-width: 768px) {
		background: none;
		color: ${colors.GREY_DS['G3']};
		padding: 0;
		${({ $isRedesigned }) =>
			!$isRedesigned &&
			css`
				margin-bottom: 2.4rem;
			`}
	}
`;

const DescriptorItem = styled.li`
	display: flex;
	align-items: center;
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)};

	.dot-spacer {
		width: 0.4rem;
		height: 0.4rem;
		border-radius: 100%;
		background: ${colors.GREY_DS['G6']};
		margin: 0 1.2rem;
	}

	@media (min-width: 768px) {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)};
		.dot-spacer {
			margin: 0.2rem 1.2rem 0 1.2rem;
			background: ${colors.GREY_DS['G4a']};
		}
	}
`;

type TShortDescriptorsProps = {
	descriptors: {
		code: string;
		name: string;
	}[];
	isRedesigned?: boolean;
};

const SHORT_DESCRIPTORS_CODE = [
	'MOBILE_TICKET',
	'INSTANT_CONFIRMATION',
	'TRANSFERS',
	'HOTEL_PICKUP',
];

const ShortDescriptors = ({
	descriptors,
	isRedesigned,
}: TShortDescriptorsProps) => {
	const mappedDescriptors = descriptors
		.filter(({ code }) => SHORT_DESCRIPTORS_CODE.includes(code))
		.map(({ code }) => getDescriptorObject(code));

	return (
		<DescriptorsWrapper
			className='short-descriptors'
			$isRedesigned={isRedesigned}
		>
			{mappedDescriptors.map((descriptor, index) => (
				<DescriptorItem key={index}>
					<span>{descriptor.label}</span>
					{index < mappedDescriptors.length - 1 && (
						<div className='dot-spacer'></div>
					)}
				</DescriptorItem>
			))}
		</DescriptorsWrapper>
	);
};

export default ShortDescriptors;
