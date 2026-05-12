import { useState } from 'react';
import dynamic from 'next/dynamic';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import LH2 from 'Components/common/localizedTags/localizedHeading2';
import LSpan from 'Components/common/localizedTags/localizedSpan';

import CashbackCoin from 'Assets/svg/cashbackCoin';
import { InfoIcon } from 'Assets/svg/selectScreen';

import { useIntlAdapter } from 'I18n/useIntlAdapter';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const CashbackModal = dynamic(
	() => import('Components/desktop/product/cashbackModal'),
	{ ssr: false },
);

const SliverWrapper = styled.div`
	background: ${colors.GREY['F8']};
	margin-top: -0.75rem;
	padding: 1.75rem 0.75rem 0.75rem;
	border-radius: 0 0 1rem 1rem;
	display: flex;
	align-items: center;
	gap: 0.5rem;
	cursor: pointer;

	svg {
		width: 1.25rem;
		height: 1.25rem;
	}

	.cashback {
		&-cta {
			display: flex;
			flex-direction: column;
		}

		&-value {
			${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_REGULAR)};
		}

		&-text {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
		}
	}

	.info-icon {
		height: 1.125rem;
		width: 1.125rem;
		margin-left: auto;
		> path {
			stroke: ${colors.GREY_DS['G4']};
		}
	}
`;

type CashbackSliverProps = {
	cashback: string;
	onSliverClicked?: () => void;
};

const CashbackSliver = ({ cashback, onSliverClicked }: CashbackSliverProps) => {
	const intl = useIntlAdapter();
	const [showModal, setShowModal] = useState(false);
	const closeCashbackModal = () => setShowModal(false);

	return (
		<>
			<SliverWrapper
				onClick={() => {
					onSliverClicked?.();
					setShowModal(true);
				}}
				tabIndex={0}
				role='button'
				aria-label='Show more Cashback info'
			>
				<CashbackCoin />

				<div className='cashback-cta'>
					<LH2 className='cashback-value'>
						{intl.formatMessage('GET_CASHBACK_HEADER', cashback)}
					</LH2>

					<LSpan className='cashback-text'>
						{intl.t('GET_CASHBACK_INFO')}
					</LSpan>
				</div>

				<InfoIcon className='info-icon' />
			</SliverWrapper>

			<CashbackModal
				showModal={showModal}
				cashback={cashback!}
				closeModal={closeCashbackModal}
			/>
		</>
	);
};

export default CashbackSliver;
