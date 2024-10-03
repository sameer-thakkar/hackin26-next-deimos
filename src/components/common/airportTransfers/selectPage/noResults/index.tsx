import { ReactNode, useEffect } from 'react';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import Image from '@headout/aer/src/atoms/Image';
import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { COLORS } from '@headout/fresh-aer';

import { trackEvent } from 'Utils/analytics';

import TYPE_LABELS from 'Static/typography/labels';

export const NoResults = ({
	image,
	title,
	description,
}: {
	image: ReactNode;
	title: string;
	description: string;
}) => {
	useEffect(() => {
		trackEvent({
			eventName: 'Error Viewed',
			'Error Reason': 'No results found',
		});
	}, []);

	return (
		<EmptyStateContainer>
			{image}

			<EmptyStateText>
				<p className='title'>{title}</p>

				<div className='description'>{description}</div>
			</EmptyStateText>
		</EmptyStateContainer>
	);
};

const EmptyStateContainer = styled.div`
	grid-column: span 2;

	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
	gap: 2rem;

	margin-top: 6.25rem;

	@media (max-width: 768px) {
		margin-top: 0;
		gap: 0.5rem;
	}
`;

const EmptyStateText = styled.div`
	text-align: center;

	.title {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_REGULAR)};
		color: ${COLORS.GRAY.G2};
	}

	.description {
		margin-top: 0.25rem;
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_MEDIUM)}
		color: ${COLORS.GRAY.G3};
	}

	@media (max-width: 768px) {
		.title {
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_XS)}
		}
		.description {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
			margin-top: 2px;
		}
	}
`;
