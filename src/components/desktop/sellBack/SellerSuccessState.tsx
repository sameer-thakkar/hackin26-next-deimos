import { css } from '@headout/pixie/css';

type SellerSuccessStateProps = {
	experienceName: string;
	seatLabel: string;
	showtime: string;
	payoutCents: number;
	currencySymbol?: string;
};

const formatCents = (cents: number, symbol: string) =>
	`${symbol}${(cents / 100).toFixed(0)}`;

// Card wrapper
const wrapperStyle = css({
	background: '#ffffff',
	borderRadius: '16px',
	boxShadow: '0 4px 24px rgba(0,0,0,0.13)',
	overflow: 'hidden',
	width: '480px',
	maxWidth: '100%',
	margin: '4rem auto',
});

// Green gradient header
const headerStyle = css({
	background: 'linear-gradient(135deg, #16A34A 0%, #15803D 100%)',
	padding: '36px 28px 32px',
	textAlign: 'center',
});

// Checkmark circle
const checkCircleStyle = css({
	width: '72px',
	height: '72px',
	borderRadius: '50%',
	background: 'rgba(255,255,255,0.2)',
	margin: '0 auto 16px',
	display: 'flex',
	alignItems: 'center',
	justifyContent: 'center',
});

// Headline
const headlineStyle = css({
	fontSize: '24px',
	fontWeight: '700',
	color: '#ffffff',
	margin: '0 0 8px',
});

// Body copy
const bodyCopyStyle = css({
	fontSize: '14px',
	color: 'rgba(255,255,255,0.85)',
	lineHeight: '1.5',
	margin: '0',
});

// Body section
const bodySectionStyle = css({
	padding: '24px 28px',
});

// Booking summary pill
const pillStyle = css({
	display: 'flex',
	flexDirection: 'row',
	gap: '8px',
	background: '#F7F7F7',
	borderRadius: '10px',
	padding: '12px 14px',
	marginBottom: '24px',
	justifyContent: 'center',
	alignItems: 'center',
});

const pillExperienceStyle = css({
	fontSize: '13px',
	fontWeight: '600',
	color: '#1A1A1A',
});

const pillDotStyle = css({
	fontSize: '13px',
	color: '#D1D5DB',
});

const pillSecondaryStyle = css({
	fontSize: '13px',
	color: '#6B6B6B',
});

// "What Happens Next?" card
const nextCardStyle = css({
	background: '#F9F7FF',
	borderRadius: '12px',
	padding: '20px',
	marginBottom: '24px',
});

// Section heading
const nextHeadingStyle = css({
	fontSize: '13px',
	fontWeight: '700',
	color: '#1A1A1A',
	textTransform: 'uppercase',
	letterSpacing: '0.06em',
	margin: '0 0 16px',
});

// Steps list
const stepsListStyle = css({
	display: 'flex',
	flexDirection: 'column',
	gap: '16px',
});

// Each step
const stepRowStyle = css({
	display: 'flex',
	flexDirection: 'row',
	gap: '14px',
	alignItems: 'flex-start',
});

// Step number badge
const stepBadgeStyle = css({
	width: '28px',
	height: '28px',
	borderRadius: '50%',
	background: '#7C3AED',
	display: 'flex',
	alignItems: 'center',
	justifyContent: 'center',
	flexShrink: '0',
});

const stepNumberStyle = css({
	fontSize: '12px',
	fontWeight: '700',
	color: '#ffffff',
});

// Step text block
const stepTextBlockStyle = css({
	display: 'flex',
	flexDirection: 'column',
	gap: '2px',
});

const stepTitleStyle = css({
	fontSize: '13px',
	fontWeight: '600',
	color: '#1A1A1A',
	margin: '0',
});

const stepSubStyle = css({
	fontSize: '12px',
	color: '#6B6B6B',
	margin: '0',
});

// CTA Button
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
	display: 'block',
});

export const SellerSuccessState = ({
	experienceName,
	seatLabel,
	showtime,
	payoutCents,
	currencySymbol = '£',
}: SellerSuccessStateProps) => {
	const payoutFormatted = formatCents(payoutCents, currencySymbol);

	return (
		<div className={wrapperStyle}>
			{/* Green gradient header */}
			<div className={headerStyle}>
				{/* Checkmark circle */}
				<div className={checkCircleStyle}>
					<svg
						width='40'
						height='40'
						viewBox='0 0 24 24'
						fill='none'
						xmlns='http://www.w3.org/2000/svg'
					>
						<path
							d='M20 6L9 17l-5-5'
							stroke='white'
							strokeWidth='2.5'
							strokeLinecap='round'
							strokeLinejoin='round'
						/>
					</svg>
				</div>

				{/* Headline */}
				<p className={headlineStyle}>Your ticket is listed!</p>

				{/* Body copy */}
				<p className={bodyCopyStyle}>
					We&apos;ll notify you the moment your seat is claimed. Wallet
					credit of <strong>{payoutFormatted}</strong> will be added
					automatically.
				</p>
			</div>

			{/* Body section */}
			<div className={bodySectionStyle}>
				{/* Booking summary pill */}
				<div className={pillStyle}>
					<span className={pillExperienceStyle}>{experienceName}</span>
					<span className={pillDotStyle}>·</span>
					<span className={pillSecondaryStyle}>{seatLabel}</span>
					<span className={pillDotStyle}>·</span>
					<span className={pillSecondaryStyle}>{showtime}</span>
				</div>

				{/* What Happens Next card */}
				<div className={nextCardStyle}>
					<p className={nextHeadingStyle}>What Happens Next?</p>

					<div className={stepsListStyle}>
						{/* Step 1 */}
						<div className={stepRowStyle}>
							<div className={stepBadgeStyle}>
								<span className={stepNumberStyle}>1</span>
							</div>
							<div className={stepTextBlockStyle}>
								<p className={stepTitleStyle}>
									Your seat appears as a Flash Deal
								</p>
								<p className={stepSubStyle}>
									Listed for tonight&apos;s show at 20% off
								</p>
							</div>
						</div>

						{/* Step 2 */}
						<div className={stepRowStyle}>
							<div className={stepBadgeStyle}>
								<span className={stepNumberStyle}>2</span>
							</div>
							<div className={stepTextBlockStyle}>
								<p className={stepTitleStyle}>A buyer claims it</p>
								<p className={stepSubStyle}>Usually within the hour</p>
							</div>
						</div>

						{/* Step 3 */}
						<div className={stepRowStyle}>
							<div className={stepBadgeStyle}>
								<span className={stepNumberStyle}>3</span>
							</div>
							<div className={stepTextBlockStyle}>
								<p className={stepTitleStyle}>
									{payoutFormatted} lands in your Headout Wallet
								</p>
								<p className={stepSubStyle}>Instantly on seat claim</p>
							</div>
						</div>
					</div>
				</div>

				{/* CTA Button */}
				<button
					className={ctaButtonStyle}
					type='button'
					onClick={() => {
						window.location.href = '/my-bookings';
					}}
				>
					← Back to My Bookings
				</button>
			</div>
		</div>
	);
};
