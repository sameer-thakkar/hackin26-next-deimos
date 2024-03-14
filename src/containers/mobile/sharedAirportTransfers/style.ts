import styled from 'styled-components';

import { COLORS } from '@headout/fresh-aer';

export const SelectScreenWrapper = styled.div<{
	$hasBookPageInstructions: boolean;
}>`
	display: flex;
	row-gap: 2.4rem;
	flex-direction: column;
	margin: ${({ $hasBookPageInstructions }) =>
		$hasBookPageInstructions ? '1.6rem auto 3.2rem' : '1.6rem auto'};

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

	&.last-section {
		border-bottom: 0;
	}
`;

export const SingleTourTimeList = styled.div`
	.single-time-slot-mode {
		margin: 0;
	}
`;
