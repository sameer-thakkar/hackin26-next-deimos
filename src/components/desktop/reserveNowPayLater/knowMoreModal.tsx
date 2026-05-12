// eslint-disable-next-line no-restricted-imports
import styled from 'styled-components';

import { Icon, Text } from '@headout/eevee';
import Cross from '@headout/onix/web/ui/cross/Cross';
import { css } from '@headout/pixie/css';

import SlimModal, { ModalWrapper } from 'Components/desktop/genericSlimModal';

import { WalletLarge } from 'Assets/svg/rnpl';

import { useBodyScrollLock } from 'Hooks/useBodyScrollLock';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import colors from 'Static/typography/colors';

const Layout = styled.div`
	position: absolute;
	${ModalWrapper} {
		background-color: ${colors.WHITE};
		padding: 20px;
	}
`;

const headingLayout = css({
	display: 'flex',
	flexDirection: 'column',
	gap: 'space.4',
});

const headingSubLayout = css({
	display: 'flex',
	justifyContent: 'space-between',
	alignItems: 'flex-start',
});

const Header = ({ onClose }: { onClose: () => void }) => {
	const intl = useIntlAdapter();
	return (
		<div className={headingLayout}>
			<div className={headingSubLayout}>
				<div>
					<WalletLarge />
				</div>
				<button onClick={onClose}>
					<Icon svg={Cross} width={20} height={20} />
				</button>
			</div>
			<Text textStyle='heading.medium' color='core.oceanblue.900'>
				{intl.t('RESERVE_NOW_PAY_LATER.BOOK_NOW_PAY_LATER')}
			</Text>
			<Text textStyle='ui.label.regular.heavy' color='core.oceanblue.900'>
				{intl.t('RESERVE_NOW_PAY_LATER.OPTION_AT_CHECKOUT')}
			</Text>
		</div>
	);
};

export const KnowMoreModal = ({
	onClose,
	pricePayableToday,
	cancellationText,
}: {
	pricePayableToday: string;
	onClose: () => void;
	cancellationText: number;
}) => {
	const intl = useIntlAdapter();
	useBodyScrollLock(true);
	return (
		<Layout>
			<SlimModal onClose={onClose} width='446px'>
				<div
					className={css({
						display: 'flex',
						flexDirection: 'column',
						gap: 'space.12',
					})}
				>
					<Header onClose={onClose} />
					<div
						className={css({
							borderBottom: '1px solid',
							borderColor: 'core.grey.200',
						})}
					/>
					<Text textStyle='para.medium' color='core.grey.800'>
						{intl.formatMessage(
							'RESERVE_NOW_PAY_LATER.KNOW_MORE_DETAILS',
							pricePayableToday,
							cancellationText,
						)}
					</Text>
				</div>
			</SlimModal>
		</Layout>
	);
};
