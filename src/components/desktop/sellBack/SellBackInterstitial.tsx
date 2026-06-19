import { useState } from 'react';

import { css } from '@headout/pixie/css';
import { Text } from '@headout/eevee';

type RefundMode = 'WALLET' | 'CASH';

type SellBackInterstitialProps = {
	walletCreditCents: number;
	cashRefundCents: number;
	experienceName: string;
	seatLabel: string;
	showtime: string;
	onSellBackWallet: () => void;
	onSellBackCash: () => void;
	onCancelAnyway: () => void;
	onDismiss: () => void;
	currencySymbol?: string;
};

const overlay = css({
	position: 'fixed',
	inset: 0,
	background: 'rgba(0,0,0,0.5)',
	zIndex: 1000,
	display: 'flex',
	alignItems: 'center',
	justifyContent: 'center',
});

const modal = css({
	background: '#ffffff',
	borderRadius: 'radius.16',
	padding: 'space.32',
	width: '32rem',
	boxShadow: '0px 4px 24px rgba(0,0,0,0.18)',
	position: 'relative',
	display: 'flex',
	flexDirection: 'column',
	gap: 'space.20',
});

const dismissBtn = css({
	position: 'absolute',
	top: 'space.16',
	right: 'space.16',
	background: 'transparent',
	border: 'none',
	cursor: 'pointer',
	fontSize: 'font.size.20',
	color: 'semantic.text.grey.3',
	lineHeight: 1,
	'&:hover': { color: 'semantic.text.grey.1' },
});

const headingStyle = css({
	fontSize: 'font.size.22',
	fontWeight: 'font.weight.700',
	lineHeight: 'lh.28',
	color: 'semantic.text.grey.1',
});

const subTextStyle = css({
	fontSize: 'font.size.14',
	fontWeight: 'font.weight.400',
	lineHeight: 'lh.20',
	color: 'semantic.text.grey.3',
	marginTop: 'space.6',
});

const contextPillStyle = css({
	display: 'inline-flex',
	alignItems: 'center',
	gap: 'space.6',
	padding: 'space.6 space.12',
	background: '#f3f4f6',
	borderRadius: 'radius.20',
	fontSize: 'font.size.13',
	fontWeight: 'font.weight.500',
	color: 'semantic.text.grey.2',
});

const optionsWrapper = css({
	display: 'flex',
	flexDirection: 'column',
	gap: 'space.12',
});

const optionCard = (selected: boolean, recommended: boolean) =>
	css({
		display: 'flex',
		alignItems: 'center',
		justifyContent: 'space-between',
		padding: 'space.16',
		borderRadius: 'radius.12',
		border: selected || recommended
			? '2px solid #8000ff'
			: '2px solid #e5e7eb',
		cursor: 'pointer',
		background: selected ? '#faf5ff' : '#ffffff',
		transition: 'border-color 0.15s, background 0.15s',
		'&:hover': {
			borderColor: '#8000ff',
		},
	});

const optionLeft = css({
	display: 'flex',
	flexDirection: 'column',
	gap: 'space.2',
});

const optionLabelStyle = css({
	fontSize: 'font.size.15',
	fontWeight: 'font.weight.600',
	color: 'semantic.text.grey.1',
});

const optionSubLabelStyle = css({
	fontSize: 'font.size.12',
	fontWeight: 'font.weight.400',
	color: 'semantic.text.grey.3',
});

const recommendedBadge = css({
	display: 'inline-block',
	padding: 'space.2 space.8',
	background: '#8000ff',
	color: '#ffffff',
	fontSize: 'font.size.11',
	fontWeight: 'font.weight.600',
	borderRadius: 'radius.20',
	marginBottom: 'space.4',
});

const amountStyle = css({
	fontSize: 'font.size.20',
	fontWeight: 'font.weight.700',
	color: 'semantic.text.grey.1',
});

const radioCircle = (selected: boolean) =>
	css({
		width: '1.25rem',
		height: '1.25rem',
		borderRadius: 'radius.full',
		border: selected ? '6px solid #8000ff' : '2px solid #d1d5db',
		flexShrink: 0,
		background: '#ffffff',
		transition: 'border 0.15s',
	});

const primaryCta = css({
	display: 'flex',
	alignItems: 'center',
	justifyContent: 'center',
	padding: 'space.14 space.24',
	background: '#8000ff',
	color: '#ffffff',
	fontSize: 'font.size.16',
	fontWeight: 'font.weight.600',
	lineHeight: 'lh.24',
	borderRadius: 'radius.10',
	border: 'none',
	cursor: 'pointer',
	width: '100%',
	'&:hover': { background: '#6b00d6' },
	'&:disabled': { opacity: 0.5, cursor: 'not-allowed' },
});

const ghostCta = css({
	display: 'flex',
	alignItems: 'center',
	justifyContent: 'center',
	padding: 'space.12 space.24',
	background: 'transparent',
	color: 'semantic.text.grey.3',
	fontSize: 'font.size.14',
	fontWeight: 'font.weight.400',
	lineHeight: 'lh.20',
	border: 'none',
	cursor: 'pointer',
	width: '100%',
	textDecoration: 'underline',
	'&:hover': { color: 'semantic.text.grey.1' },
});

const finePrintStyle = css({
	fontSize: 'font.size.12',
	fontWeight: 'font.weight.400',
	color: 'semantic.text.grey.4',
	textAlign: 'center',
});

const divider = css({
	height: '1px',
	background: '#f3f4f6',
	margin: 'space.4 0',
});

const formatCents = (cents: number, symbol: string) =>
	`${symbol}${(cents / 100).toFixed(2)}`;

export const SellBackInterstitial = ({
	walletCreditCents,
	cashRefundCents,
	experienceName,
	seatLabel,
	showtime,
	onSellBackWallet,
	onSellBackCash,
	onCancelAnyway,
	onDismiss,
	currencySymbol = '£',
}: SellBackInterstitialProps) => {
	const [selected, setSelected] = useState<RefundMode>('WALLET');

	const handleConfirm = () => {
		if (selected === 'WALLET') {
			onSellBackWallet();
		} else {
			onSellBackCash();
		}
	};

	return (
		<div className={overlay} role='dialog' aria-modal='true' aria-labelledby='sb-heading'>
			<div className={modal}>
				<button
					className={dismissBtn}
					onClick={onDismiss}
					aria-label='Dismiss'
					type='button'
				>
					✕
				</button>

				{/* Header */}
				<div>
					<Text id='sb-heading' className={headingStyle}>
						Get money back for your ticket
					</Text>
					<Text className={subTextStyle}>
						We&apos;ll buy your ticket back. Paid out when your seat is
						claimed.
					</Text>
				</div>

				{/* Context pill */}
				<div>
					<span className={contextPillStyle}>
						🎭 {experienceName} — {seatLabel} · {showtime}
					</span>
				</div>

				{/* Payout options */}
				<div className={optionsWrapper}>
					{/* Option A — Wallet Credit */}
					<div
						className={optionCard(selected === 'WALLET', true)}
						onClick={() => setSelected('WALLET')}
						role='radio'
						aria-checked={selected === 'WALLET'}
						tabIndex={0}
						onKeyDown={e =>
							e.key === 'Enter' && setSelected('WALLET')
						}
					>
						<div className={optionLeft}>
							<span className={recommendedBadge}>Recommended</span>
							<Text className={optionLabelStyle}>Wallet Credit</Text>
							<Text className={optionSubLabelStyle}>
								Best value · Instant on match
							</Text>
						</div>
						<div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
							<Text className={amountStyle}>
								{formatCents(walletCreditCents, currencySymbol)}
							</Text>
							<div className={radioCircle(selected === 'WALLET')} />
						</div>
					</div>

					{/* Option B — Cash Refund */}
					<div
						className={optionCard(selected === 'CASH', false)}
						onClick={() => setSelected('CASH')}
						role='radio'
						aria-checked={selected === 'CASH'}
						tabIndex={0}
						onKeyDown={e =>
							e.key === 'Enter' && setSelected('CASH')
						}
					>
						<div className={optionLeft}>
							<Text className={optionLabelStyle}>Cash Refund</Text>
							<Text className={optionSubLabelStyle}>
								Back to original payment method
							</Text>
						</div>
						<div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
							<Text className={amountStyle}>
								{formatCents(cashRefundCents, currencySymbol)}
							</Text>
							<div className={radioCircle(selected === 'CASH')} />
						</div>
					</div>
				</div>

				<div className={divider} />

				{/* CTAs */}
				<div>
					<button
						className={primaryCta}
						onClick={handleConfirm}
						type='button'
					>
						Sell Back My Ticket
					</button>
					<button
						className={ghostCta}
						onClick={onCancelAnyway}
						type='button'
					>
						Cancel without selling back
					</button>
				</div>

				{/* Fine print */}
				<Text className={finePrintStyle}>
					Seat listed at 20% off. Payout on match.
				</Text>
			</div>
		</div>
	);
};
