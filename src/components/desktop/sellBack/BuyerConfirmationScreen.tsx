import { css } from '@headout/pixie/css';
import { Text } from '@headout/eevee';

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
	gap: 'space.24',
	textAlign: 'center',
});

const successBadge = css({
	display: 'inline-flex',
	alignItems: 'center',
	gap: 'space.8',
	padding: 'space.8 space.16',
	background: '#d1fae5',
	borderRadius: 'radius.20',
	fontSize: 'font.size.14',
	fontWeight: 'font.weight.600',
	color: '#065f46',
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
	marginTop: 'space.4',
});

const qrWrapper = css({
	padding: 'space.16',
	background: '#ffffff',
	border: '2px solid #e5e7eb',
	borderRadius: 'radius.12',
	display: 'inline-block',
	boxShadow: '0 1px 4px rgba(0,0,0,0.08)',
});

const qrCaption = css({
	fontSize: 'font.size.12',
	fontWeight: 'font.weight.500',
	color: 'semantic.text.grey.4',
	marginTop: 'space.8',
	letterSpacing: '0.04em',
	textTransform: 'uppercase',
});

const detailsCard = css({
	width: '100%',
	background: '#f9fafb',
	borderRadius: 'radius.12',
	padding: 'space.16',
	display: 'flex',
	flexDirection: 'column',
	gap: 'space.10',
	textAlign: 'left',
});

const detailRow = css({
	display: 'flex',
	justifyContent: 'space-between',
	alignItems: 'center',
	fontSize: 'font.size.14',
});

const detailLabel = css({
	color: 'semantic.text.grey.3',
	fontWeight: 'font.weight.400',
});

const detailValue = css({
	color: 'semantic.text.grey.1',
	fontWeight: 'font.weight.600',
	textAlign: 'right',
});

const divider = css({
	width: '100%',
	height: '1px',
	background: '#e5e7eb',
});

const infoBox = css({
	width: '100%',
	padding: 'space.16',
	background: '#fffbeb',
	border: '1px solid #fde68a',
	borderRadius: 'radius.10',
	display: 'flex',
	gap: 'space.10',
	textAlign: 'left',
});

const infoText = css({
	fontSize: 'font.size.13',
	lineHeight: 'lh.20',
	color: '#92400e',
});

const refText = css({
	fontSize: 'font.size.12',
	color: 'semantic.text.grey.4',
	fontFamily: 'monospace',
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
	<div className={wrapper}>
		<span className={successBadge}>✅ Booking Confirmed</span>

		<div>
			<Text className={headingStyle}>You&apos;re going tonight!</Text>
			<Text className={subTextStyle}>
				Your Flash Deal ticket is confirmed. Show the QR code at the venue.
			</Text>
		</div>

		<div>
			<div className={qrWrapper}>
				<MockQr seed={bookingRef} />
			</div>
			<p className={qrCaption}>Scan at entrance · valid once</p>
		</div>

		<div className={detailsCard}>
			<div className={detailRow}>
				<span className={detailLabel}>Show</span>
				<span className={detailValue}>{experienceName}</span>
			</div>
			<div className={detailRow}>
				<span className={detailLabel}>Seat</span>
				<span className={detailValue}>{seatLabel}</span>
			</div>
			<div className={detailRow}>
				<span className={detailLabel}>Time</span>
				<span className={detailValue}>{showtime}</span>
			</div>
			<div className={detailRow}>
				<span className={detailLabel}>Venue</span>
				<span className={detailValue}>{venueName}</span>
			</div>
			<div className={divider} />
			<div className={detailRow}>
				<span className={detailLabel}>Paid</span>
				<span className={detailValue}>{pricePaid}</span>
			</div>
		</div>

		<div className={infoBox}>
			<span style={{ fontSize: '1.25rem', flexShrink: 0 }}>⚠️</span>
			<Text className={infoText}>
				This is a transferred ticket. Arrive 15 minutes early — venue staff
				will verify the original booking. Your name will be on the updated
				guest list.
			</Text>
		</div>

		<p className={refText}>Ref: {bookingRef}</p>
	</div>
);
