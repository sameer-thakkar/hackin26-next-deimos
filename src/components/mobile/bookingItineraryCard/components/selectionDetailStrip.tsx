import { useLayoutEffect, useRef, useState } from 'react';
/* eslint-disable-next-line no-restricted-imports */
import styled, { keyframes } from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import { Selection } from 'Components/desktop/bookingItineraryCard/components/selection';

import { truncateWithEllipsis } from 'Utils/gen';
import { getRemValuesForStyling } from 'Utils/stylingUtils';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const CONTAINER_HEIGHT = 92;

const slideDownAnimationFrame = keyframes`
	from {
        transform: translateY(-100%);
    }
    to {
		transform: translateY(0);
    }
`;

const Layout = styled.div<{ $top: number; $elHeight: number }>`
	position: sticky;
	top: ${({ $top }) => `${$top}px`};
	${getRemValuesForStyling({
		'padding-top': 8,
		'padding-left': 24,
		'padding-right': 24,
		'padding-bottom': 8,
	})}
	background-color: ${colors.WHITE};
	z-index: 100;
	box-shadow: 0px 12px 24px 0px rgba(0, 0, 0, 0.05);
	margin-bottom: ${({ $elHeight }) => `-${$elHeight}px`};
	animation: ${slideDownAnimationFrame} 400ms cubic-bezier(0.7, 0, 0.3, 1)
		forwards;
`;

const Container = styled.div`
	display: flex;
	flex-direction: column;
	gap: 0.5rem;
`;

const Heading = styled.h1`
	${getFontDetailsByLabel(TYPE_LABELS.HEADING_XS)};
	color: ${colors.GREY['44']};
`;

export const SelectionDetailStrip = ({
	heading,
	seatNumbers,
	top,
	id,
}: {
	heading: string;
	id: string;
	seatNumbers?: string[];
	top: number;
}) => {
	const truncatedHeading = truncateWithEllipsis({ text: heading, limit: 50 });
	const containerRef = useRef<HTMLDivElement | null>(null);
	const [elHeight, setElHeight] = useState(CONTAINER_HEIGHT);

	useLayoutEffect(() => {
		if (containerRef.current) {
			setElHeight(containerRef.current?.getBoundingClientRect().height);
		}
	}, []);

	return (
		<Layout ref={containerRef} $top={top} $elHeight={elHeight}>
			<Container>
				<Heading>{truncatedHeading}</Heading>
				<Selection id={id} seatNumbers={seatNumbers} isMobileStrip />
			</Container>
		</Layout>
	);
};
