import { useState } from 'react';

import { css } from '@headout/pixie/css';
import { Text } from '@headout/eevee';

type RefundMode = 'WALLET' | 'CASH';

type SellBackInterstitialProps = {
	show: boolean;
	seatLabel: string;
	showtime: string;
	walletCreditAmount: string;
	cashRefundAmount: string;
	onSellBackWallet: () => void;
	onSellBackCash: () => void;
	onCancelAnyway: () => void;
};

/* ─── Card shell ─────────────────────────────────────────────────────────── */

const cardStyle = css({
	background: '#ffffff',
	borderRadius: '16px',
	boxShadow: '0 4px 24px rgba(0,0,0,0.13)',
	overflow: 'hidden',
	width: '480px',
	maxWidth: '100%',
});

/* ─── Header bar ─────────────────────────────────────────────────────────── */

const headerStyle = css({
	background: '#7C3AED',
	padding: '20px 28px 18px',
	display: 'flex',
	flexDirection: 'row',
	alignItems: 'center',
	justifyContent: 'space-between',
});

const headerLeftStyle = css({
	display: 'flex',
	flexDirection: 'row',
	alignItems: 'center',
	gap: '8px',
});

const headerLabelStyle = css({
	color: '#ffffff',
	fontSize: '13px',
	fontWeight: '600',
});

const closeButtonStyle = css({
	width: '28px',
	height: '28px',
	borderRadius: '50%',
	background: 'rgba(255,255,255,0.15)',
	border: 'none',
	display: 'flex',
	alignItems: 'center',
	justifyContent: 'center',
	cursor: 'pointer',
	padding: '0',
	flexShrink: '0',
});

/* ─── Body ───────────────────────────────────────────────────────────────── */

const bodyStyle = css({
	padding: '28px',
});

const headlineStyle = css({
	fontSize: '22px',
	fontWeight: '700',
	color: '#1A1A1A',
	lineHeight: '1.25',
	margin: '0 0 8px',
});

const subheadlineStyle = css({
	fontSize: '14px',
	color: '#6B6B6B',
	lineHeight: '1.55',
	margin: '0 0 20px',
});

/* ─── Ticket info pill ───────────────────────────────────────────────────── */

const ticketPillStyle = css({
	display: 'flex',
	flexDirection: 'row',
	alignItems: 'center',
	gap: '8px',
	background: '#F7F7F7',
	borderRadius: '10px',
	padding: '12px 14px',
	marginBottom: '24px',
});

const ticketSeparatorStyle = css({
	color: '#D1D5DB',
});

const ticketShowStyle = css({
	fontSize: '13px',
	fontWeight: '700',
	color: '#1A1A1A',
});

const ticketMetaStyle = css({
	fontSize: '13px',
	color: '#6B6B6B',
});

/* ─── Option cards ───────────────────────────────────────────────────────── */

const walletOptionStyle = (selected: boolean) =>
	css({
		border: selected ? '2px solid #7C3AED' : '2px solid #E5E7EB',
		background: selected ? '#F5F3FF' : '#ffffff',
		borderRadius: '12px',
		padding: '18px 20px',
		marginBottom: '12px',
		cursor: 'pointer',
		position: 'relative',
	});

const cashOptionStyle = (selected: boolean) =>
	css({
		border: selected ? '2px solid #7C3AED' : '2px solid #E5E7EB',
		background: selected ? '#F5F3FF' : '#ffffff',
		borderRadius: '12px',
		padding: '18px 20px',
		marginBottom: '24px',
		cursor: 'pointer',
		position: 'relative',
	});

const recommendedChipStyle = css({
	position: 'absolute',
	top: '-1px',
	right: '14px',
	background: '#7C3AED',
	color: '#ffffff',
	fontSize: '10px',
	fontWeight: '700',
	letterSpacing: '0.06em',
	textTransform: 'uppercase',
	padding: '3px 10px',
	borderRadius: '0 0 8px 8px',
});

const optionInnerStyle = css({
	display: 'flex',
	flexDirection: 'row',
	alignItems: 'flex-start',
	justifyContent: 'space-between',
});

const optionLeftStyle = css({
	display: 'flex',
	flexDirection: 'column',
	gap: '4px',
});

const radioRowStyle = css({
	display: 'flex',
	flexDirection: 'row',
	alignItems: 'center',
	gap: '8px',
});

const optionLabelStyle = css({
	fontSize: '15px',
	fontWeight: '700',
	color: '#1A1A1A',
});

const walletSubLabelStyle = css({
	fontSize: '12px',
	fontWeight: '600',
	color: '#7C3AED',
	paddingLeft: '28px',
});

const cashSubLabelStyle = css({
	fontSize: '12px',
	color: '#6B6B6B',
	paddingLeft: '28px',
});

const optionRightStyle = css({
	display: 'flex',
	flexDirection: 'column',
	alignItems: 'flex-end',
	gap: '2px',
});

const walletAmountStyle = (selected: boolean) =>
	css({
		fontSize: '24px',
		fontWeight: '700',
		color: selected ? '#7C3AED' : '#1A1A1A',
	});

const cashAmountStyle = (selected: boolean) =>
	css({
		fontSize: '24px',
		fontWeight: '700',
		color: selected ? '#7C3AED' : '#1A1A1A',
	});

const walletInstantStyle = css({
	fontSize: '11px',
	fontWeight: '500',
	color: '#7C3AED',
});

const cashDaysStyle = css({
	fontSize: '11px',
	fontWeight: '500',
	color: '#6B6B6B',
});

/* ─── CTA ────────────────────────────────────────────────────────────────── */

const ctaButtonStyle = css({
	width: '100%',
	background: '#7C3AED',
	color: '#ffffff',
	border: 'none',
	borderRadius: '8px',
	padding: '15px 24px',
	fontSize: '15px',
	fontWeight: '700',
	cursor: 'pointer',
	marginBottom: '14px',
	display: 'block',
});

const secondaryLinkStyle = css({
	display: 'block',
	textAlign: 'center',
	marginBottom: '16px',
	fontSize: '13px',
	color: '#6B6B6B',
	cursor: 'pointer',
	borderBottom: '1px solid #D1D5DB',
	borderLeft: 'none',
	borderRight: 'none',
	borderTop: 'none',
	paddingBottom: '1px',
	background: 'none',
	width: '100%',
});

/* ─── Footer ─────────────────────────────────────────────────────────────── */

const footerStyle = css({
	borderTop: '1px solid #F3F4F6',
	paddingTop: '14px',
});

const footerTextStyle = css({
	fontSize: '11px',
	color: '#9CA3AF',
	lineHeight: '1.6',
	textAlign: 'center',
	margin: '0',
});

/* ─── Radio dot ──────────────────────────────────────────────────────────── */

const RadioDot = ({ selected }: { selected: boolean }) => (
	<div
		style={{
			width: '20px',
			height: '20px',
			borderRadius: '50%',
			border: '2px solid #7C3AED',
			background: selected ? '#7C3AED' : '#ffffff',
			display: 'flex',
			alignItems: 'center',
			justifyContent: 'center',
			flexShrink: 0,
		}}
	>
		{selected && (
			<div
				style={{
					width: '8px',
					height: '8px',
					borderRadius: '50%',
					background: '#ffffff',
				}}
			/>
		)}
	</div>
);

/* ─── Component ──────────────────────────────────────────────────────────── */

export const SellBackInterstitial = ({
	show,
	seatLabel,
	showtime,
	walletCreditAmount,
	cashRefundAmount,
	onSellBackWallet,
	onSellBackCash,
	onCancelAnyway,
}: SellBackInterstitialProps) => {
	const [mode, setMode] = useState<RefundMode>('WALLET');

	if (!show) return null;

	const handleConfirm = () => {
		if (mode === 'WALLET') {
			onSellBackWallet();
		} else {
			onSellBackCash();
		}
	};

	return (
		<div className={cardStyle} role='dialog' aria-modal='true' aria-labelledby='sb-headline'>
			{/* Header bar */}
			<div className={headerStyle}>
				<div className={headerLeftStyle}>
					<svg width='22' height='22' viewBox='0 0 24 24' fill='none' aria-hidden='true'>
						<path
							d='M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z'
							fill='white'
							fillOpacity='0.9'
						/>
					</svg>
					<span className={headerLabelStyle}>Before you cancel…</span>
				</div>
				<button
					className={closeButtonStyle}
					onClick={onCancelAnyway}
					aria-label='Close'
					type='button'
				>
					<svg width='14' height='14' viewBox='0 0 24 24' fill='none' aria-hidden='true'>
						<path
							d='M18 6L6 18M6 6l12 12'
							stroke='white'
							strokeWidth='2.5'
							strokeLinecap='round'
						/>
					</svg>
				</button>
			</div>

			{/* Body */}
			<div className={bodyStyle}>
				{/* Headline */}
				<Text id='sb-headline' className={headlineStyle}>
					Get money back for your ticket
				</Text>

				{/* Subheadline */}
				<Text className={subheadlineStyle}>
					We&apos;ll buy your ticket back. Choose how you&apos;d like to be paid — you&apos;ll receive it once your seat is claimed.
				</Text>

				{/* Ticket info pill */}
				<div className={ticketPillStyle}>
					<svg width='16' height='16' viewBox='0 0 24 24' fill='none' aria-hidden='true'>
						<path d='M20 12V22H4V12' stroke='#7C3AED' strokeWidth='2' />
						<path d='M22 7H2v5h20V7z' stroke='#7C3AED' strokeWidth='2' />
					</svg>
					<span className={ticketShowStyle}>{show}</span>
					<span className={ticketSeparatorStyle}>·</span>
					<span className={ticketMetaStyle}>{seatLabel}</span>
					<span className={ticketSeparatorStyle}>·</span>
					<span className={ticketMetaStyle}>{showtime}</span>
				</div>

				{/* Wallet Credit option */}
				<div
					className={walletOptionStyle(mode === 'WALLET')}
					onClick={() => setMode('WALLET')}
					role='radio'
					aria-checked={mode === 'WALLET'}
					tabIndex={0}
					onKeyDown={e => e.key === 'Enter' && setMode('WALLET')}
				>
					<span className={recommendedChipStyle}>Recommended</span>
					<div className={optionInnerStyle}>
						<div className={optionLeftStyle}>
							<div className={radioRowStyle}>
								<RadioDot selected={mode === 'WALLET'} />
								<span className={optionLabelStyle}>Wallet Credit</span>
							</div>
							<span className={walletSubLabelStyle}>✦ Best value</span>
						</div>
						<div className={optionRightStyle}>
							<span className={walletAmountStyle(mode === 'WALLET')}>{walletCreditAmount}</span>
							<span className={walletInstantStyle}>+instant credit</span>
						</div>
					</div>
				</div>

				{/* Cash Refund option */}
				<div
					className={cashOptionStyle(mode === 'CASH')}
					onClick={() => setMode('CASH')}
					role='radio'
					aria-checked={mode === 'CASH'}
					tabIndex={0}
					onKeyDown={e => e.key === 'Enter' && setMode('CASH')}
				>
					<div className={optionInnerStyle}>
						<div className={optionLeftStyle}>
							<div className={radioRowStyle}>
								<RadioDot selected={mode === 'CASH'} />
								<span className={optionLabelStyle}>Cash Refund</span>
							</div>
							<span className={cashSubLabelStyle}>Back to original payment method</span>
						</div>
						<div className={optionRightStyle}>
							<span className={cashAmountStyle(mode === 'CASH')}>{cashRefundAmount}</span>
							<span className={cashDaysStyle}>3–5 business days</span>
						</div>
					</div>
				</div>

				{/* CTA button */}
				<button
					className={ctaButtonStyle}
					onClick={handleConfirm}
					type='button'
				>
					Sell Back My Ticket →
				</button>

				{/* Secondary link */}
				<button
					className={secondaryLinkStyle}
					onClick={onCancelAnyway}
					type='button'
				>
					Cancel without selling back
				</button>

				{/* Footer disclaimer */}
				<div className={footerStyle}>
					<Text className={footerTextStyle}>
						Seat listed at 20% off original price. Payout on match.
					</Text>
				</div>
			</div>
		</div>
	);
};
