import React, { useState } from 'react';
import dynamic from 'next/dynamic';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import LSpan from 'Components/common/localizedTags/localizedSpan';

import CashbackCoin from 'Assets/svg/cashbackCoin';
import { InfoIconSvg } from 'Assets/svg/productPage';

import { useIntlAdapter } from 'I18n/useIntlAdapter';

import colors from 'Static/typography/colors';

const InfoDrawer = dynamic(
	() => import('Components/mobile/cashbackSwipesheet/infoDrawer'),
	{ ssr: false },
);

const CashbackWrapper = styled.div`
	display: flex;
	align-items: center;
	background: ${colors.FADED_PALE};
	padding: 0.5rem 1.5rem;
	font-weight: 500;
	gap: 0.5rem;

	svg {
		height: 1.5rem;
		width: 1.5rem;
	}

	.notranslate {
		font-size: 0.75rem;
	}

	.info-icon {
		height: 1rem;
		width: 1rem;
		margin-left: auto;
	}
`;

type CashbackSwipesheetProps = {
	cashback: string;
	trackCashbackDrawerOpened: () => void;
};

const CashbackSwipesheet: React.FC<
	React.PropsWithChildren<CashbackSwipesheetProps>
> = ({ cashback, trackCashbackDrawerOpened }) => {
	const intl = useIntlAdapter();
	const [showInfo, setShowInfo] = useState(false);
	const handleCashbackClick = () => {
		setShowInfo(true);
		trackCashbackDrawerOpened();
	};

	return (
		<>
			<CashbackWrapper
				role='button'
				aria-label='Show product cashback info'
				onClick={handleCashbackClick}
			>
				<CashbackCoin />

				<LSpan>
					{intl.formatMessage('GET_CASHBACK_HEADER', cashback)}
				</LSpan>

				<InfoIconSvg
					className='info-icon'
					height='18'
					width='18'
					role='img'
					aria-hidden='true'
				/>
			</CashbackWrapper>

			<InfoDrawer
				isVisible={showInfo}
				setIsVisible={setShowInfo}
				cashback={cashback}
			/>
		</>
	);
};

export default CashbackSwipesheet;
