/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import { ChevronUp } from 'Assets/svg/checkout/chevron';

import { useRnpl } from 'Hooks/reserveNowPayLater/useRnpl';
import { useDelay } from 'Hooks/useDelay';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const PriceBlock = styled.div<{ $renderEl: boolean }>`
	display: flex;
	flex-direction: column;
	gap: 4px;
	max-width: 8.5rem;
	flex-shrink: 0;
	opacity: ${({ $renderEl }) => ($renderEl ? '1' : '0')};
	transition: opacity 250ms ease-in-out;

	& > div:first-child {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
		color: ${colors.GREY_DS.G2};
		word-break: break-all;
	}

	& > button:last-child {
		display: flex;
		gap: 4px;
		align-items: baseline;
		& > div {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR_HEAVY)};
			color: #60c;
			text-align: left;
			white-space: nowrap;
		}
	}
`;

export const PriceDetailWithTransition = ({
	priceAsString,
	onClick,
	isReserveNowPayLaterSelected,
}: {
	priceAsString: string | null;
	onClick: (position: string) => void;
	isReserveNowPayLaterSelected?: boolean;
}) => {
	const intl = useIntlAdapter();
	const animate = useDelay(50);
	const { pricePayableToday } = useRnpl();

	return (
		<PriceBlock $renderEl={animate}>
			<div>
				{isReserveNowPayLaterSelected
					? pricePayableToday
					: priceAsString}
			</div>
			<button onClick={() => onClick('Bottom CTA')}>
				<div data-qa-marker='view-details'>
					{intl.t('CMN_DETAILS.view')}
				</div>
				<ChevronUp />
			</button>
		</PriceBlock>
	);
};
