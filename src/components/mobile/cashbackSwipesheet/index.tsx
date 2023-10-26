import React, { useState } from 'react';
import dynamic from 'next/dynamic';
import styled from 'styled-components';

import LSpan from 'Components/common/localizedTags/localizedSpan';

import CashbackCoin from 'Assets/svg/cashbackCoin';
import { InfoIconSvg } from 'Assets/svg/productPage';

import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';

const InfoDrawer = dynamic(
	() => import('Components/mobile/cashbackSwipesheet/infoDrawer'),
	{ ssr: false },
);

const CashbackWrapper = styled.div`
	display: flex;
	align-items: center;
	background: ${colors.FADED_PALE};
	padding: 0.8rem 2.4rem;
	font-weight: 500;
	gap: 0.8rem;

	svg {
		height: 2.4rem;
		width: 2.4rem;
	}

	.notranslate {
		font-size: 1.2rem;
	}

	.info-icon {
		height: 1.6rem;
		width: 1.6rem;
		margin-left: auto;
	}
`;

type CashbackSwipesheetProps = {
	cashback: string;
	trackCashbackDrawerOpened: () => void;
};

const CashbackSwipesheet: React.FC<CashbackSwipesheetProps> = ({
	cashback,
	trackCashbackDrawerOpened,
}) => {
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
					{strings.formatString(
						strings.GET_CASHBACK_HEADER,
						cashback,
					)}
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
