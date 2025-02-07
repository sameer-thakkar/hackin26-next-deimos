import { css } from '@headout/pixie/css';

const Heading = css({
	width: '120px',
	height: '24px',
	borderRadius: '12px',
	background: '#f5f5f5',
});

const SelectionFieldContainer = css({
	display: 'flex',
	gap: '24px',
	marginTop: '12px',
});

const SelectionFieldPrimary = css({
	width: '260px',
	height: '56px',
	borderRadius: '12px',
	background: '#f5f5f5',
});
const SelectionFieldSecondary = css({
	width: '260px',
	height: '56px',
	borderRadius: '12px',
	background: '#f5f5f5',
});

const TourSelectionField = css({
	width: '260px',
	height: '24px',
	borderRadius: '12px',
	background: '#f5f5f5',
	marginTop: '42px',
});

const TourSelectionFieldSecondary = css({
	width: '190px',
	height: '24px',
	borderRadius: '12px',
	background: '#f5f5f5',
	marginTop: '6px',
});

const TourItemContainer = css({
	display: 'flex',
	gap: '24px',
	width: '100%',
	marginTop: '32px',
});

const TourItemWrapper = css({
	width: '100%',
	display: 'flex',
	flexDirection: 'column',
	gap: '16px',
});

const TourItem = css({
	width: '100%',
	height: '60px',
	borderRadius: '12px',
	background: '#f5f5f5',
});

const BroadwayContainer = css({
	width: '100%',
	height: '420px',
	borderRadius: '24px',
	background: '#f5f5f5',
});

export const DwebLoader = () => {
	return (
		<div>
			<div className={Heading} />
			<div className={SelectionFieldContainer}>
				<div className={SelectionFieldPrimary} />
				<div className={SelectionFieldSecondary} />
			</div>
			<div className={TourSelectionField} />
			<div className={TourSelectionFieldSecondary} />
			<div className={TourItemContainer}>
				<div className={TourItemWrapper}>
					<div className={TourItem} />
					<div className={TourItem} />
					<div className={TourItem} />
					<div className={TourItem} />
					<div className={TourItem} />
					<div className={TourItem} />
					<div className={TourItem} />
					<div className={TourItem} />
					<div className={TourItem} />
					<div className={TourItem} />
					<div className={TourItem} />
					<div className={TourItem} />
				</div>
				<div className={BroadwayContainer} />
			</div>
		</div>
	);
};
