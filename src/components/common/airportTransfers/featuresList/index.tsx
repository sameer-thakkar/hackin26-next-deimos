/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { COLORS } from '@headout/fresh-aer';

import { SnowflakeIcon } from 'Assets/svg/airportTransfers/productCard';
import { CarPlaneIcon, ClockIcon } from 'Assets/svg/airportTransfers/search';

import TYPE_LABELS from 'Static/typography/labels';

export const AirportTransferFeaturesList = () => (
	<FeaturesContainer>
		<PaddingWrapper>
			<h4>All our transfers include</h4>
			<Item>
				<SnowflakeIcon className='snowflake' />{' '}
				<span>Air-Conditioned vehicles</span>
			</Item>

			<Item>
				<ClockIcon /> <span> Free 1 hr waiting time </span>
			</Item>
			<Item>
				<CarPlaneIcon /> <span> English speaking drivers</span>
			</Item>
		</PaddingWrapper>

		<PaddingWrapper>
			<h4>How this works</h4>

			<Item>
				<span className='number'>1 </span>
				<span>Book Online</span>
			</Item>

			<Item>
				<span className='number'>2 </span>
				<span>Receive confirmation</span>
			</Item>

			<Item>
				<span className='number'>3 </span>
				<span>Meet your driver</span>
			</Item>

			<Item>
				<span className='number'>4 </span>
				<span>Enjoy your ride</span>
			</Item>
		</PaddingWrapper>
	</FeaturesContainer>
);

const FeaturesContainer = styled.div`
	position: sticky;
	top: 6.25rem;

	padding: 1.5rem 0rem;

	border-radius: 0.5rem;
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
