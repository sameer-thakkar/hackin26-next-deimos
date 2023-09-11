import AnimateHeight from 'react-animate-height';
import styled from 'styled-components';

import { getFontDetailsByLabel } from '@headout/aer';

import { Selection } from 'Components/desktop/bookingItineraryCard/components/selection';

import { useDelay } from 'Hooks/useDelay';
import { truncateWithEllipsis } from 'Utils/gen';
import { getRemValuesForStyling } from 'Utils/stylingUtils';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const Layout = styled.div<{ $top: number }>`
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
`;

const Container = styled.div`
	display: flex;
	flex-direction: column;
	gap: 0.8rem;
`;

const Heading = styled.h1`
	${getFontDetailsByLabel(TYPE_LABELS.HEADING_XS)};
	color: ${colors.GREY['44']};
`;

export const SelectionDetailStrip = ({
	heading,
	seatNumbers,
	top,
}: {
	heading: string;
	seatNumbers?: string[];
	top: number;
}) => {
	const showAnimation = useDelay(0);
	const truncatedHeading = truncateWithEllipsis({ text: heading, limit: 50 });

	return (
		<Layout $top={top}>
			<AnimateHeight
				height={showAnimation ? 'auto' : 0}
				duration={300}
				easing='cubic-bezier(0.7, 0, 0.3, 1)'
			>
				<Container>
					<Heading>{truncatedHeading}</Heading>
					<Selection seatNumbers={seatNumbers} isMobileStrip />
				</Container>
			</AnimateHeight>
		</Layout>
	);
};
