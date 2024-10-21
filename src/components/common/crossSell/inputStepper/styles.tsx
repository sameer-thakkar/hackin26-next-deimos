// eslint-disable-next-line no-restricted-imports
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { css } from '@headout/pixie/css';

import TYPE_LABELS from 'Static/typography/labels';

//main container
export const stepperWrapper = css({
	width: '100%',
	height: '100%',
	display: 'flex',
	flexDirection: 'row',
	alignItems: 'center',
});

export const minusButton = css({
	paddingLeft: '10px',
	flex: 1,
	height: '100%',
	display: 'flex',
	justifyContent: 'flex-start',
	alignItems: 'center',
});

export const plusButton = css({
	paddingRight: '10px',
	flex: 1,
	height: '100%',
	display: 'flex',
	justifyContent: 'flex-end',
	alignItems: 'center',
});

export const numberContainer = css({
	display: 'inline-block',
	position: 'relative',
	overflow: 'hidden',
	width: '36px',
	height: '100%',
});

export const NumberWrapper = styled.div`
	${getFontDetailsByLabel(TYPE_LABELS.TABLE_SMALL_HEAVY)};
	font-size: 14px;
	text-align: center;
	height: 100%;
`;

export const CurrentNumber = styled.div<{ isIncrementing: boolean }>`
	position: absolute;
	width: 100%;
	height: 100%;
	text-align: center;
	display: flex;
	justify-content: center;
	align-items: center;
	transform: ${({ isIncrementing }) =>
		isIncrementing ? 'translateY(100%)' : 'translateY(-100%)'};
	animation: ${({ isIncrementing }) =>
		isIncrementing
			? 'slide-up 0.3s ease-in-out forwards'
			: 'slide-down 0.3s ease-in-out forwards'};

	@keyframes slide-up {
		0% {
			transform: translateY(100%);
		}
		100% {
			transform: translateY(0);
		}
	}

	@keyframes slide-down {
		0% {
			transform: translateY(-100%);
		}
		100% {
			transform: translateY(0);
		}
	}
`;

export const PreviousNumber = styled.div<{ isIncrementing: boolean }>`
	position: absolute;
	width: 100%;
	height: 100%;
	text-align: center;
	transform: translateY(0);

	animation: ${({ isIncrementing }) =>
		isIncrementing
			? 'slide-up-out 0.3s ease-in-out forwards'
			: 'slide-down-out 0.3s ease-in-out forwards'};

	@keyframes slide-up-out {
		0% {
			transform: translateY(0);
		}
		100% {
			transform: translateY(-100%);
		}
	}

	@keyframes slide-down-out {
		0% {
			transform: translateY(0);
		}
		100% {
			transform: translateY(100%);
		}
	}
`;
