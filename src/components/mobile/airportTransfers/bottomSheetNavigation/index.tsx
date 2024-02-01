import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { COLORS } from '@headout/fresh-aer';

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
		<button className='back' onClick={handleBackClick}>
			Back
		</button>
		<button
			className='next'
			onClick={handleNextClick}
			disabled={isNextDisabled}
		>
			Next
		</button>
	</Navigation>
);

const Navigation = styled.div`
	background: white;
	position: absolute;
	bottom: 0;
	width: 100%;
	padding: 1.6rem 2.4rem 0;
	margin: 0 -2.4rem;

	display: grid;
	grid-template-columns: 1fr 1fr;

	grid-column-gap: 0.8rem;
	grid-row-gap: 1rem;

	box-shadow: 0px -2px 12px 0px rgba(12, 9, 9, 0.1);

	z-index: 99;

	.progress {
		display: none;
		background: white;

		grid-column: span 2;
		display: flex;
		justify-content: center;
		gap: 0.8rem;
		background-color: white;
	}

	.next,
	.back {
		width: 100%;
		padding: 1.2rem 1.6rem;
		border-radius: 0.8rem;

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
	width: 3.1rem;
	height: 0.4rem;

	border-radius: 0.2rem;
	background: ${({ $filled }) =>
		$filled ? COLORS.BRAND_COLORS.PURPS : COLORS.GRAY.G6};
`;
