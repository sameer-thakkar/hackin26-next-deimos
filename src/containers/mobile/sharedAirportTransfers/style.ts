import styled from 'styled-components';

import { COLORS } from '@headout/fresh-aer';

export const SelectScreenWrapper = styled.div<{
	$hasBookPageInstructions: boolean;
}>`
	display: flex;
	row-gap: 2.8rem;
	flex-direction: column;
	margin: ${({ $hasBookPageInstructions }) =>
		$hasBookPageInstructions ? '2.4rem auto 3.2rem' : '2.4rem auto'};

	.page-loader {
		z-index: 10;
		position: fixed;
	}

	padding: 0 2rem;

	.date-list-wrap {
		margin: 0 -2rem;
		padding: 0 2rem;
		width: calc(100% + 4rem);
	}

	.date-list-container {
		padding: 0 0 1.6rem 0;

		.more-dates-button::after {
			display: none;
		}
	}

	.time-list {
		padding-bottom: 2.8rem;
		margin-top: 0.8rem;
	}

	padding-bottom: 4rem;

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
	row-gap: 2rem;

	${({ addBottomMargin }) => addBottomMargin && '	margin-bottom: 6.2rem;'}

	padding-bottom: 2.8rem;

	border-bottom: 1px solid ${COLORS.GRAY.G6};

	.date-select-text {
		margin-top: 0.4rem;
	}

	&.last-section {
		border-bottom: 0;
	}

	.only-one-ticket-text {
		display: flex;
		align-items: center;
		margin-top: 0.4rem;
		gap: 0.4rem;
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
