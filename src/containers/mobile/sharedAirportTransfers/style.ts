import styled from 'styled-components';

import { COLORS } from '@headout/fresh-aer';

export const SelectScreenWrapper = styled.div<{
	$hasBookPageInstructions: boolean;
}>`
	display: flex;
	row-gap: 1.75rem;
	flex-direction: column;
	margin: ${({ $hasBookPageInstructions }) =>
		$hasBookPageInstructions ? '1.5rem auto 2rem' : '1.5rem auto'};

	.page-loader {
		z-index: 10;
		position: fixed;
	}

	padding: 0 1.25rem;

	.date-list-wrap {
		margin: 0 -1.25rem;
		padding: 0 1.25rem;
		width: calc(100% + 2.5rem);
	}

	.date-list-container {
		padding: 0 0 1rem 0;

		.more-dates-button::after {
			display: none;
		}
	}

	.time-list {
		padding-bottom: 1.75rem;
		margin-top: 0.5rem;
	}

	padding-bottom: 2.5rem;

	& .shared-at-bottom-bar {
		position: static;

		// Disable hover on mobile
		@media (max-width: 768px) {
			button:hover {
				background-color: ${COLORS.BRAND_COLORS.PURPS};
			}
		}
	}
`;

export const Section = styled.div<{ addBottomMargin?: boolean }>`
	display: flex;
	flex-direction: column;
	row-gap: 1.25rem;

	${({ addBottomMargin }) => addBottomMargin && '\tmargin-bottom: 3.875rem;'}

	padding-bottom: 1.75rem;

	border-bottom: 1px solid ${COLORS.GRAY.G6};

	.date-select-text {
		margin-top: 0.25rem;
	}

	&.last-section {
		border-bottom: 0;
	}

	.only-one-ticket-text {
		display: flex;
		align-items: center;
		margin-top: 0.25rem;
		gap: 0.25rem;
	}
`;

export const SingleTourTimeList = styled.div<{
	$showContent: boolean;
}>`
	display: ${({ $showContent }) => ($showContent ? 'block' : 'none')};
	.single-time-slot-mode {
		margin: 0;
	}
`;
