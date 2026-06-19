import { css } from '@headout/pixie/css';
import { Text } from '@headout/eevee';

type SellerSuccessStateProps = {
	experienceName: string;
	seatLabel: string;
	showtime: string;
	payoutCents: number;
	currencySymbol?: string;
};

const wrapper = css({
	maxWidth: '36rem',
	margin: '4rem auto',
	padding: 'space.40',
	background: '#ffffff',
	border: '1px solid #e5e7eb',
	borderRadius: 'radius.16',
	display: 'flex',
	flexDirection: 'column',
	alignItems: 'center',
	gap: 'space.20',
	textAlign: 'center',
});

const iconStyle = css({
	fontSize: '3.5rem',
	lineHeight: 1,
});

const headingStyle = css({
	fontSize: 'font.size.24',
	fontWeight: 'font.weight.700',
	lineHeight: 'lh.32',
	color: 'semantic.text.grey.1',
});

const subTextStyle = css({
	fontSize: 'font.size.15',
	fontWeight: 'font.weight.400',
	lineHeight: 'lh.22',
	color: 'semantic.text.grey.3',
});

const contextPill = css({
	padding: 'space.8 space.16',
	background: '#f3f4f6',
	borderRadius: 'radius.20',
	fontSize: 'font.size.14',
	fontWeight: 'font.weight.500',
	color: 'semantic.text.grey.2',
});

const stepsList = css({
	display: 'flex',
	flexDirection: 'column',
	gap: 'space.10',
	textAlign: 'left',
	width: '100%',
	padding: 'space.16',
	background: '#faf5ff',
	borderRadius: 'radius.12',
});

const stepItem = css({
	display: 'flex',
	gap: 'space.10',
	alignItems: 'flex-start',
	fontSize: 'font.size.14',
	lineHeight: 'lh.20',
	color: 'semantic.text.grey.2',
});

const stepNumber = css({
	display: 'inline-flex',
	alignItems: 'center',
	justifyContent: 'center',
	width: '1.25rem',
	height: '1.25rem',
	borderRadius: 'radius.full',
	background: '#8000ff',
	color: '#ffffff',
	fontSize: 'font.size.11',
	fontWeight: 'font.weight.700',
	flexShrink: 0,
	marginTop: '0.125rem',
});

const backBtn = css({
	display: 'inline-flex',
	alignItems: 'center',
	justifyContent: 'center',
	padding: 'space.12 space.24',
	background: 'transparent',
	border: '1.5px solid #8000ff',
	color: '#8000ff',
	fontSize: 'font.size.15',
	fontWeight: 'font.weight.600',
	borderRadius: 'radius.10',
	cursor: 'pointer',
	'&:hover': { background: '#faf5ff' },
});

const formatCents = (cents: number, symbol: string) =>
	`${symbol}${(cents / 100).toFixed(0)}`;

const WHAT_HAPPENS_NEXT = [
	'Your seat appears as a Flash Deal for tonight's show',
	'A buyer claims it',
];

export const SellerSuccessState = ({
	experienceName,
	seatLabel,
	showtime,
	payoutCents,
	currencySymbol = '£',
}: SellerSuccessStateProps) => {
	const payoutFormatted = formatCents(payoutCents, currencySymbol);

	return (
		<div className={wrapper}>
			<span className={iconStyle}>✅</span>

			<div>
				<Text className={headingStyle}>Your ticket is listed!</Text>
				<Text className={subTextStyle} style={{ marginTop: '0.5rem' }}>
					We&apos;ll notify you when your seat is claimed.
					<br />
					Wallet credit of {payoutFormatted} will be added automatically.
				</Text>
			</div>

			<span className={contextPill}>
				{experienceName} · {seatLabel} · {showtime}
			</span>

			<div className={stepsList}>
				<Text
					style={{
						fontSize: '0.8125rem',
						fontWeight: 600,
						color: '#6b7280',
						textTransform: 'uppercase',
						letterSpacing: '0.05em',
					}}
				>
					What happens next
				</Text>
				{WHAT_HAPPENS_NEXT.map((step, i) => (
					<div key={i} className={stepItem}>
						<span className={stepNumber}>{i + 1}</span>
						<span>{step}</span>
					</div>
				))}
				<div className={stepItem}>
					<span className={stepNumber}>3</span>
					<span>
						{payoutFormatted} lands in your Headout Wallet
					</span>
				</div>
			</div>

			<button
				className={backBtn}
				onClick={() => {
					if (typeof window !== 'undefined') {
						window.location.href = '/my-bookings';
					}
				}}
				type='button'
			>
				Back to My Bookings
			</button>
		</div>
	);
};
