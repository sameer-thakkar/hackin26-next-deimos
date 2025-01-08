/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { strings } from '@headout/aqua';
import { COLORS } from '@headout/fresh-aer';

import { capitalizeFirstLetter } from 'Utils/stringUtils';

import TYPE_LABELS from 'Static/typography/labels';

export const BottomSheetNavigation = ({
	handleBackClick,
	handleNextClick,
	isNextDisabled,
	currentStepNumber,
}: {
	handleBackClick: () => void;
	handleNextClick: () => void;
	isNextDisabled: boolean;
	currentStepNumber: number;
}) => (
	<Navigation>
		<div className='progress'>
			{Array.from({ length: 5 }).map((_, i) => (
				<ProgressRectangle
					$filled={i === currentStepNumber || i < currentStepNumber}
					key={i}
				/>
			))}
		</div>
		<button
			className='back'
			onClick={handleBackClick}
			data-qa-marker='back'
		>
			{capitalizeFirstLetter(strings.CMN_BACK.toLowerCase())}
		</button>
		<button
			className='next'
			onClick={handleNextClick}
			disabled={isNextDisabled}
			data-qa-marker='next'
		>
			{capitalizeFirstLetter(strings.CMN_NEXT.toLowerCase())}
		</button>
	</Navigation>
);

const Navigation = styled.div`
	background: white;
	position: absolute;
	bottom: 0;
	width: calc(100% + 1rem);
	padding: 1rem 1.5rem 0;
	margin: 0 -1.5rem;

	display: grid;
	grid-template-columns: 1fr 1fr;

	grid-column-gap: 0.5rem;
	grid-row-gap: 0.625rem;

	box-shadow: 0px -2px 12px 0px rgba(84, 84, 84, 0.1);

	z-index: 99;

	.progress {
		display: none;
		background: white;

		grid-column: span 2;
		display: flex;
		justify-content: center;
		gap: 0.5rem;
		background-color: white;
	}

	.next,
	.back {
		width: 100%;
		padding: 0.75rem 1rem;
		border-radius: 0.5rem;

		${getFontDetailsByLabel(TYPE_LABELS.BUTTON_MEDIUM)}

		&:disabled {
			background-color: ${COLORS.GRAY.G6};
		}
	}

	.next {
		background: ${COLORS.BRAND_COLORS.PURPS};
		color: white;
	}

	.back {
		background: ${COLORS.PURPS_LEVEL[10]};

		color: ${COLORS.BRAND_COLORS.PURPS};
	}
`;

const ProgressRectangle = styled.span<{
	$filled: boolean;
}>`
	display: inline-block;
	width: 1.9375rem;
	height: 0.25rem;

	border-radius: 0.125rem;
	background: ${({ $filled }) =>
		$filled ? COLORS.BRAND_COLORS.PURPS : COLORS.GRAY.G6};
`;
