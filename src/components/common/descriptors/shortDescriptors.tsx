/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import LSpan from 'Components/common/localizedTags/localizedSpan';

import { getDescriptorObject } from 'Utils/productUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

import { ProductDescriptor } from './interface';

const DescriptorsWrapper = styled.ul`
	overflow: scroll;
	white-space: nowrap;
	display: flex;
	padding: 0.25rem 1.5rem 0.75rem 1.5rem;
	background: ${colors.DARK_PURPLE_BANNER_BG};
	color: ${colors.WHITE};
	&::-webkit-scrollbar {
		display: none;
	}

	@media (min-width: 768px) {
		background: none;
		color: ${colors.GREY_DS['G3']};
		padding: 0;
		margin-top: 1.5rem;
	}
`;

const DescriptorItem = styled.li`
	display: flex;
	align-items: center;

	.descriptor-label {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)};
		line-height: 23px !important;
	}

	.dot-spacer {
		width: 0.25rem;
		height: 0.25rem;
		border-radius: 100%;
		background: ${colors.GREY_DS['G6']};
		margin: 0 0.75rem;
	}

	@media (min-width: 768px) {
		.descriptor-label {
			color: ${colors.GREY[44]};
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_LARGE)};
		}

		.dot-spacer {
			background: ${colors.GREY[44]};
		}
	}
`;

type TShortDescriptorsProps = {
	descriptors: {
		code: ProductDescriptor;
		name: string;
	}[];
};

const SHORT_DESCRIPTORS_CODE: ProductDescriptor[] = [
	ProductDescriptor.TRANSFERS,
	ProductDescriptor.HOTEL_PICKUP,
];

const ShortDescriptors = ({ descriptors }: TShortDescriptorsProps) => {
	const intl = useIntlAdapter();
	const mappedDescriptors = descriptors
		.filter(({ code }) => SHORT_DESCRIPTORS_CODE.includes(code))
		.map(({ code }) => getDescriptorObject(code, intl));

	return (
		<DescriptorsWrapper className='short-descriptors'>
			{mappedDescriptors.map((descriptor, index) => (
				<DescriptorItem key={index}>
					<LSpan className='descriptor-label'>
						{descriptor.label}
					</LSpan>
					{index < mappedDescriptors.length - 1 && (
						<div className='dot-spacer'></div>
					)}
				</DescriptorItem>
			))}
		</DescriptorsWrapper>
	);
};

export default ShortDescriptors;
