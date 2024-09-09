import { useEffect } from 'react';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { COLORS } from '@headout/fresh-aer';

import { NoResultsSVG } from 'Assets/svg/airportTransfers/noResultsSVG';

import { trackEvent } from 'Utils/analytics';

import TYPE_LABELS from 'Static/typography/labels';

export const NoResults = ({ showIllustration = true }) => {
	useEffect(() => {
		trackEvent({
			eventName: 'Error Viewed',
			'Error Reason': 'No results found',
		});
	}, []);

	return (
		<EmptyStateContainer>
			{showIllustration && <NoResultsSVG />}

			<EmptyStateText>
				<p className='title'>No results found</p>

				<div className='description'>
					We couldn’t find any results for your search
				</div>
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
	gap: 1.5rem;

	margin-top: 6.25rem;

	@media (max-width: 768px) {
		margin-top: 0;
	}
`;

const EmptyStateText = styled.div`
	text-align: center;

	max-width: 17.5rem;

	.title {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_REGULAR)}
	}

	.description {
		margin-top: 0.5rem;
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_MEDIUM)}
		color: ${COLORS.GRAY.G4};

		@media (max-width: 768px) {
			${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)}
		}
	}
`;
