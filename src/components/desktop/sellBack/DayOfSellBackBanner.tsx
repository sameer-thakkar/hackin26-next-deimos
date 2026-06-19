import { css } from '@headout/pixie/css';
import { Text } from '@headout/eevee';

type DayOfSellBackBannerProps = {
	show: string;
	walletCreditAmount: string;
	onSellBack: () => void;
};

const bannerContainer = css({
	display: 'flex',
	alignItems: 'center',
	justifyContent: 'space-between',
	padding: 'space.16',
	marginBottom: 'space.16',
	background: 'linear-gradient(135deg, #f3e8ff 0%, #ede9fe 100%)',
	border: '1px solid #c4b5fd',
	borderRadius: 'radius.12',
	gap: 'space.12',
});

const contentStyle = css({
	display: 'flex',
	flexDirection: 'column',
	gap: 'space.4',
	flex: 1,
});

const headingStyle = css({
	fontSize: 'font.size.16',
	fontWeight: 'font.weight.600',
	lineHeight: 'lh.24',
	color: 'semantic.text.grey.2',
});

const subTextStyle = css({
	fontSize: 'font.size.13',
	fontWeight: 'font.weight.400',
	lineHeight: 'lh.20',
	color: 'semantic.text.grey.3',
});

const ctaButtonStyle = css({
	display: 'inline-flex',
	alignItems: 'center',
	justifyContent: 'center',
	padding: 'space.10 space.20',
	background: '#8000ff',
	color: '#ffffff',
	fontSize: 'font.size.14',
	fontWeight: 'font.weight.600',
	lineHeight: 'lh.20',
	borderRadius: 'radius.8',
	border: 'none',
	cursor: 'pointer',
	whiteSpace: 'nowrap',
	flexShrink: 0,
	'&:hover': { background: '#6b00d6' },
});

const boltIconStyle = css({
	marginRight: 'space.8',
	fontSize: 'font.size.16',
});

export const DayOfSellBackBanner = ({
	show,
	walletCreditAmount,
	onSellBack,
}: DayOfSellBackBannerProps) => {
	return (
		<div className={bannerContainer} role='region' aria-label='Sell Back offer'>
			<div className={contentStyle}>
				<Text className={headingStyle}>
					Can&apos;t make it to {show} tonight?
				</Text>
				<Text className={subTextStyle}>
					Sell Back your ticket — get {walletCreditAmount} back.
					Paid out when your seat is claimed.
				</Text>
			</div>
			<button
				className={ctaButtonStyle}
				onClick={onSellBack}
				type='button'
				aria-label={`Sell back your ${show} ticket for ${walletCreditAmount}`}
			>
				<span className={boltIconStyle}>⚡</span>
				Sell Back
			</button>
		</div>
	);
};
