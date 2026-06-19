import { css } from '@headout/pixie/css';

type DayOfSellBackBannerProps = {
	show: string;
	walletCreditAmount: string;
	onSellBack: () => void;
};

const bannerWrapper = css({
	display: 'flex',
	alignItems: 'center',
	justifyContent: 'space-between',
	gap: '16px',
	padding: '18px 20px',
	marginBottom: '16px',
	background: '#FFFBEB',
	borderLeft: '4px solid #F59E0B',
	borderRadius: '12px',
	boxShadow: '0 2px 12px rgba(245,158,11,0.12)',
});

const leftSection = css({
	display: 'flex',
	flexDirection: 'row',
	alignItems: 'center',
	gap: '14px',
});

const iconContainer = css({
	display: 'flex',
	alignItems: 'center',
	justifyContent: 'center',
	width: '40px',
	height: '40px',
	borderRadius: '10px',
	background: 'rgba(245,158,11,0.15)',
	flexShrink: 0,
});

const textBlock = css({
	display: 'flex',
	flexDirection: 'column',
});

const headline = css({
	fontSize: '15px',
	fontWeight: '700',
	color: '#1A1A1A',
	margin: '0 0 3px',
});

const subText = css({
	fontSize: '13px',
	color: '#6B6B6B',
	margin: '0',
});

const creditAmount = css({
	color: '#F59E0B',
	fontWeight: '700',
});

const ctaButton = css({
	background: '#7C3AED',
	color: '#ffffff',
	border: 'none',
	borderRadius: '8px',
	padding: '11px 20px',
	fontSize: '14px',
	fontWeight: '700',
	cursor: 'pointer',
	whiteSpace: 'nowrap',
	flexShrink: 0,
});

export const DayOfSellBackBanner = ({
	show,
	walletCreditAmount,
	onSellBack,
}: DayOfSellBackBannerProps) => {
	return (
		<div className={bannerWrapper} role='region' aria-label='Flash Deal sell-back offer'>
			<div className={leftSection}>
				<div className={iconContainer}>
					<svg
						viewBox='0 0 24 24'
						width={22}
						height={22}
						fill='#F59E0B'
						aria-hidden='true'
					>
						<path d='M13 2L3 14h9l-1 8 10-12h-9l1-8z' />
					</svg>
				</div>
				<div className={textBlock}>
					<p className={headline}>Flash Deal available for {show}</p>
					<p className={subText}>
						Sell back your ticket · Get{' '}
						<span className={creditAmount}>{walletCreditAmount}</span> wallet credit
					</p>
				</div>
			</div>
			<button
				className={ctaButton}
				onClick={onSellBack}
				type='button'
			>
				Sell Back My Ticket
			</button>
		</div>
	);
};
