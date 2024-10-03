/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { strings } from '@headout/aqua';
import { COLORS } from '@headout/fresh-aer';

import { SnowflakeIcon } from 'Assets/svg/airportTransfers/productCard';
import { CarPlaneIcon, ClockIcon } from 'Assets/svg/airportTransfers/search';

import TYPE_LABELS from 'Static/typography/labels';

export const AirportTransferFeaturesList = () => (
	<FeaturesContainer>
		<PaddingWrapper>
			<h4>{strings.PRIVATE_AIRPORT_TRANSFER.ALL_TRANSFERS_INCLUDE}</h4>
			<Item>
				<SnowflakeIcon className='snowflake' />{' '}
				<span>{strings.PRIVATE_AIRPORT_TRANSFER.AIRCON_VEHICLES}</span>
			</Item>

			<Item>
				<ClockIcon className='clock-icon' />{' '}
				<span>
					{strings.PRIVATE_AIRPORT_TRANSFER.FREE_HOUR_WAITING}{' '}
				</span>
			</Item>
			<Item>
				<CarPlaneIcon />{' '}
				<span>
					{strings.PRIVATE_AIRPORT_TRANSFER.ENG_SPEAKING_DRIVER}
				</span>
			</Item>
		</PaddingWrapper>

		<PaddingWrapper>
			<h4> {strings.PRIVATE_AIRPORT_TRANSFER.HOW_THIS_WORKS}</h4>

			<Item>
				<span className='number'>1 </span>
				<span>{strings.PRIVATE_AIRPORT_TRANSFER.BOOK_ONLINE}</span>
			</Item>

			<Item>
				<span className='number'>2 </span>
				<span>
					{strings.PRIVATE_AIRPORT_TRANSFER.RECIEVE_CONFIRMATION}
				</span>
			</Item>

			<Item>
				<span className='number'>3 </span>
				<span>{strings.PRIVATE_AIRPORT_TRANSFER.MEET_DRIVER}</span>
			</Item>

			<Item>
				<span className='number'>4 </span>
				<span>{strings.PRIVATE_AIRPORT_TRANSFER.ENJOY_RIDE}</span>
			</Item>
		</PaddingWrapper>
	</FeaturesContainer>
);

const FeaturesContainer = styled.div`
	position: sticky;
	top: 6.25rem;

	padding: 1.5rem 0rem;

	border-radius: 12px;
	background: rgba(248, 246, 255, 0.3);
	border: 1px solid ${COLORS.GRAY.G6};

	height: max-content;

	h4 {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_PRODUCT_CARD)};
		color: ${COLORS.GRAY.G2};
	}

	svg {
		width: 0.875rem;
	}

	.snowflake path {
		fill: ${COLORS.BRAND_COLORS.PURPS};
	}

	.clock-icon path {
		stroke: ${COLORS.BRAND_COLORS.PURPS};
	}

	@media (max-width: 768px) {
		position: static;
		border: none;
		background: none;

		padding: unset;

		margin-top: 1.25rem;
	}

	@media (max-height: 790px) {
		overflow-y: auto;

		max-height: 72%;

		padding-bottom: 3.125rem;
	}
`;

const Item = styled.div`
	display: flex;
	align-items: center;
	gap: 0.75rem;

	span {
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)};
		font-size: 0.875rem !important;
	}

	color: ${COLORS.GRAY.G3};

	.number {
		${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_LARGE)}
		color: ${COLORS.BRAND_COLORS.PURPS};
	}
`;

const PaddingWrapper = styled.div`
	padding: 0 1.5rem;
	display: flex;
	flex-direction: column;
	align-items: flex-start;
	gap: 1rem;

	:first-child {
		border-bottom: 1px solid ${COLORS.GRAY.G6};
		padding-bottom: 1.5rem;
	}

	:last-child {
		padding-top: 1.5rem;
	}

	@media (max-width: 768px) {
		padding: unset;

		:first-child {
			border: none;
			padding-bottom: 0.5rem;
		}
	}
`;
