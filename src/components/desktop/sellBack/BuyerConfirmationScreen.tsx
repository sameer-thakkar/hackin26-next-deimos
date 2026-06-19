import { css } from '@headout/pixie/css';

type BuyerConfirmationScreenProps = {
	bookingRef: string;
	experienceName: string;
	seatLabel: string;
	showtime: string;
	venueName: string;
	pricePaid: string;
};

// Deterministic QR-like grid from a string seed
const generateQrCells = (seed: string, size: number): boolean[][] => {
	const hash = seed.split('').reduce((acc, ch) => acc * 31 + ch.charCodeAt(0), 7);
	const grid: boolean[][] = [];
	for (let r = 0; r < size; r++) {
		grid[r] = [];
		for (let c = 0; c < size; c++) {
			// Fixed corner finder patterns (top-left, top-right, bottom-left)
			const inFinderTL =
				(r < 7 && c < 7) &&
				!(r >= 1 && r <= 5 && c >= 1 && c <= 5) ||
				(r >= 2 && r <= 4 && c >= 2 && c <= 4);
			const inFinderTR =
				(r < 7 && c >= size - 7) &&
				!(r >= 1 && r <= 5 && c >= size - 6 && c <= size - 2) ||
				(r >= 2 && r <= 4 && c >= size - 5 && c <= size - 3);
			const inFinderBL =
				(r >= size - 7 && c < 7) &&
				!(r >= size - 6 && r <= size - 2 && c >= 1 && c <= 5) ||
				(r >= size - 5 && r <= size - 3 && c >= 2 && c <= 4);

			if (r < 9 && c < 9) {
				// top-left finder + separator
				grid[r][c] =
					(r < 7 && c < 7) &&
					(r === 0 || r === 6 || c === 0 || c === 6 || (r >= 2 && r <= 4 && c >= 2 && c <= 4));
			} else if (r < 9 && c >= size - 8) {
				// top-right finder + separator
				grid[r][c] =
					(r < 7 && c >= size - 7) &&
					(r === 0 || r === 6 || c === size - 7 || c === size - 1 || (r >= 2 && r <= 4 && c >= size - 5 && c <= size - 3));
			} else if (r >= size - 8 && c < 9) {
				// bottom-left finder + separator
				grid[r][c] =
					(r >= size - 7 && c < 7) &&
					(r === size - 7 || r === size - 1 || c === 0 || c === 6 || (r >= size - 5 && r <= size - 3 && c >= 2 && c <= 4));
			} else {
				// data cells — pseudo-random from seed
				const bit = ((hash ^ (r * 73 + c * 17 + r * c)) >>> 0) % 3;
				grid[r][c] = bit !== 0;
			}
		}
	}
	return grid;
};

const MockQr = ({ seed }: { seed: string }) => {
	const SIZE = 21;
	const cells = generateQrCells(seed, SIZE);
	const CELL = 8; // px per cell
	const totalPx = SIZE * CELL;

	return (
		<svg
			width={totalPx}
			height={totalPx}
			viewBox={`0 0 ${totalPx} ${totalPx}`}
			aria-label='QR code for ticket admission'
			role='img'
		>
			<rect width={totalPx} height={totalPx} fill='#ffffff' />
			{cells.map((row, r) =>
				row.map((filled, c) =>
					filled ? (
						<rect
							key={`${r}-${c}`}
							x={c * CELL}
							y={r * CELL}
							width={CELL}
							height={CELL}
							fill='#111111'
						/>
					) : null
				)
			)}
		</svg>
	);
};

// ─── Styles ───────────────────────────────────────────────────────────────────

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

const headerEmojiStyle = css({
	fontSize: '3rem',
	marginBottom: '12px',
	display: 'block',
});

const headlineStyle = css({
	fontSize: '24px',
	fontWeight: '700',
	color: '#ffffff',
	margin: '0 0 8px',
});

const headerSubStyle = css({
	fontSize: '14px',
	color: 'rgba(255,255,255,0.85)',
	lineHeight: '1.5',
	margin: '0',
});

// Body section
const bodyStyle = css({
	padding: '24px 28px',
	display: 'flex',
	flexDirection: 'column',
	gap: '20px',
	alignItems: 'center',
});

// QR wrapper
const qrWrapperStyle = css({
	padding: '16px',
	background: '#ffffff',
	border: '2px solid #E5E7EB',
	borderRadius: '12px',
	display: 'inline-block',
	boxShadow: '0 1px 4px rgba(0,0,0,0.08)',
});

// QR caption
const qrCaptionStyle = css({
	fontSize: '12px',
	color: '#9CA3AF',
	marginTop: '8px',
	letterSpacing: '0.04em',
	textTransform: 'uppercase',
	textAlign: 'center',
});

// Details card
const detailsCardStyle = css({
	width: '100%',
	background: '#F7F7F7',
	borderRadius: '12px',
	padding: '16px',
});

const detailRowStyle = css({
	display: 'flex',
	justifyContent: 'space-between',
	alignItems: 'center',
	fontSize: '14px',
});

const detailLabelStyle = css({
	color: '#6B6B6B',
	fontWeight: '400',
});

const detailValueStyle = css({
	color: '#1A1A1A',
	fontWeight: '600',
	textAlign: 'right',
});

const dividerStyle = css({
	height: '1px',
	background: '#E5E7EB',
	margin: '4px 0',
});

// Amber info box
const infoBoxStyle = css({
	width: '100%',
	padding: '16px',
	background: '#FFFBEB',
	border: '1px solid #FDE68A',
	borderRadius: '10px',
	display: 'flex',
	flexDirection: 'row',
	gap: '10px',
});

const infoTextStyle = css({
	fontSize: '13px',
	lineHeight: '1.55',
	color: '#92400E',
});

// Booking ref
const refTextStyle = css({
	fontFamily: 'monospace',
	fontSize: '12px',
	color: '#9CA3AF',
	letterSpacing: '0.08em',
});

// ─── Component ────────────────────────────────────────────────────────────────

export const BuyerConfirmationScreen = ({
	bookingRef,
	experienceName,
	seatLabel,
	showtime,
	venueName,
	pricePaid,
}: BuyerConfirmationScreenProps) => (
	<div className={wrapperStyle}>
		{/* Green gradient header */}
		<div className={headerStyle}>
			<span className={headerEmojiStyle}>🎟️</span>
			<p className={headlineStyle}>You&apos;re going tonight!</p>
			<p className={headerSubStyle}>Your Flash Deal ticket is confirmed.</p>
		</div>

		{/* Body */}
		<div className={bodyStyle}>
			{/* QR code block */}
			<div>
				<div className={qrWrapperStyle}>
					<MockQr seed={bookingRef} />
				</div>
				<p className={qrCaptionStyle}>Scan at entrance · valid once</p>
			</div>

			{/* Details card */}
			<div className={detailsCardStyle}>
				<div className={detailRowStyle}>
					<span className={detailLabelStyle}>Show</span>
					<span className={detailValueStyle}>{experienceName}</span>
				</div>
				<div className={detailRowStyle}>
					<span className={detailLabelStyle}>Seat</span>
					<span className={detailValueStyle}>{seatLabel}</span>
				</div>
				<div className={detailRowStyle}>
					<span className={detailLabelStyle}>Time</span>
					<span className={detailValueStyle}>{showtime}</span>
				</div>
				<div className={detailRowStyle}>
					<span className={detailLabelStyle}>Venue</span>
					<span className={detailValueStyle}>{venueName}</span>
				</div>
				<div className={dividerStyle} />
				<div className={detailRowStyle}>
					<span className={detailLabelStyle}>Paid</span>
					<span className={detailValueStyle}>{pricePaid}</span>
				</div>
			</div>

			{/* Amber info box */}
			<div className={infoBoxStyle}>
				<span style={{ fontSize: '1.25rem', flexShrink: 0 }}>⚠️</span>
				<p className={infoTextStyle}>
					This is a transferred ticket. Arrive 15 minutes early — venue staff
					will verify the original booking. Your name will be on the updated
					guest list.
				</p>
			</div>

			{/* Booking ref */}
			<p className={refTextStyle}>Ref: {bookingRef}</p>
		</div>
	</div>
);
