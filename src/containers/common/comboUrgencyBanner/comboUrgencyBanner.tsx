/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import Conditional from 'Components/common/conditional';

import { Lightning } from 'Assets/svg/checkout/Lightning';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

import { useComboUrgencyBanner } from './useComboUrgencyBanner';

const Container = styled.div`
	display: flex;
	align-items: center;
	gap: 0.25rem;
`;

const RemainingText = styled.div<{ $isMobile: boolean }>`
	${({ $isMobile }) =>
		$isMobile
			? getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)
			: getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)}
	color: ${colors.GREY['66']};
`;

export const ComboUrgencyBanner = ({
	tourId,
	isMobile = false,
}: {
	tourId: string;
	isMobile?: boolean;
}) => {
	const { showUrgencyBanner, renderRemainingTicketsBanner } =
		useComboUrgencyBanner({ tourId });

	return (
		<Conditional if={tourId && showUrgencyBanner}>
			<Container>
				<Lightning />
				<RemainingText $isMobile={isMobile}>
					{renderRemainingTicketsBanner()}
				</RemainingText>
			</Container>
		</Conditional>
	);
};
