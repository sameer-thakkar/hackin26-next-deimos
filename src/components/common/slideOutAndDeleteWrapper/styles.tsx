/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

export const DummyComponent = styled.div<{
	$height: string | number;
	slidDuration: string;
	slidTimingFunction: string;
	slidDelay?: string;
}>`
	@keyframes shrinkDown {
		from {
			min-height: ${({ $height }) => `${$height}px`};
		}
		to {
			min-height: 0;
		}
	}
	animation-name: shrinkDown;
	animation-fill-mode: forwards;
	animation-duration: ${({ slidDuration }) => slidDuration};
	animation-timing-function: ${({ slidTimingFunction }) =>
		slidTimingFunction};
	animation-delay: ${({ slidDelay }) => slidDelay};
	min-height: ${({ $height }) => `${$height}px`};
`;
