import { useEffect, useRef } from 'react';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { strings } from 'Constants/strings';

import LP from 'Components/common/localizedTags/localizedParagraph';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const Wrapper = styled.div`
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR_HEAVY)}
	background: ${colors.FADED_GREEN};
	padding: 0.375rem 1.5rem;
	color: ${colors.GREEN_3};
	display: flex;
	align-items: center;
	gap: 0.5rem;
	box-shadow: 0 -2px 12px rgba(84, 84, 84, 0.1);
	position: relative;
	z-index: 1;
	opacity: 0;
	height: 2rem;

	.emoji {
		line-height: 1.2;
		margin-bottom: 0.0625rem;
	}

	&.loaded {
		opacity: 1;
		animation-name: slideIn;
		animation-timing-function: cubic-bezier(0.7, 0, 0.3, 1.3);
		animation-duration: 450ms;
	}

	@keyframes slideIn {
		0% {
			transform: translateY(100%);
			opacity: 0;
		}

		100% {
			transform: translateY(0);
			opacity: 1;
		}
	}
`;

const DiscountSliver = ({ bestDiscount }: { bestDiscount: number }) => {
	const sliverRef = useRef<HTMLDivElement | null>(null);

	useEffect(() => {
		if (!sliverRef.current) return;

		const timeoutId = setTimeout(() => {
			sliverRef.current!.classList.add('loaded');
		}, 300);

		return () => {
			clearTimeout(timeoutId);
		};
	}, [sliverRef]);

	return (
		<Wrapper ref={sliverRef} id='discount-sliver'>
			<LP className='emoji'>🤑</LP>
			{strings.formatString(strings.OFF_PERCENT, bestDiscount)}
		</Wrapper>
	);
};

export default DiscountSliver;
