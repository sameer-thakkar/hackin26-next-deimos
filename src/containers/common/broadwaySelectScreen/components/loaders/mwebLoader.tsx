import { css } from '@headout/pixie/css';

const mwebSkeletonStyles = css({
	padding: 'space.16',
	'& .heading-text': {
		height: '20px',
		width: '200px',
		backgroundColor: '#e2e2e2',
		borderRadius: 'radius.8',
	},
	'& .sub-heading-text': {
		height: '20px',
		width: '100px',
		backgroundColor: '#e2e2e2',
		marginTop: 'space.4',
		borderRadius: 'radius.8',
	},
	'& .card-list': {
		display: 'flex',
		flexDirection: 'column',
		gap: 'space.16',
		marginTop: 'space.16',
	},
	'& .card': {
		display: 'flex',
		gap: 'space.12',
		backgroundColor: '#f8f8f8',
		padding: 'space.8',
		borderRadius: 'radius.8',
		'& .card-image': {
			height: '114px',
			width: '120px',
			backgroundColor: '#e2e2e2',
			borderRadius: 'radius.8',
		},

		'& .card-content': {
			display: 'flex',
			flexDirection: 'column',
			height: '114px',
			width: '100%',
			flex: 1,
			justifyContent: 'space-between',
			borderRadius: 'radius.8',
			'& .card-title': {
				height: '20px',
				width: '70%',
				backgroundColor: '#e2e2e2',
				borderRadius: 'radius.8',
			},

			'& .card-price': {
				height: '20px',
				width: '50px',
				backgroundColor: '#e2e2e2',
				borderRadius: 'radius.8',
			},

			'& .card-price-text': {
				height: '20px',
				width: '100px',
				marginTop: 'space.4',
				backgroundColor: '#e2e2e2',
				borderRadius: 'radius.8',
			},
		},
	},
});

const MwebBroadwaySkeleton = () => {
	return (
		<div className={mwebSkeletonStyles}>
			<div className='heading'>
				<div className='heading-text' />
				<div className='sub-heading-text' />
			</div>
			<div className='card-list'>
				<div className='card'>
					<div className='card-image' />
					<div className='card-content'>
						<div className='card-title'></div>
						<div className='card-pricing'>
							<div className='card-price' />
							<div className='card-price-text' />
						</div>
					</div>
				</div>
				<div className='card'>
					<div className='card-image' />
					<div className='card-content'>
						<div className='card-title'></div>
						<div className='card-pricing'>
							<div className='card-price' />
							<div className='card-price-text' />
						</div>
					</div>
				</div>
				<div className='card'>
					<div className='card-image' />
					<div className='card-content'>
						<div className='card-title'></div>
						<div className='card-pricing'>
							<div className='card-price' />
							<div className='card-price-text' />
						</div>
					</div>
				</div>
				<div className='card'>
					<div className='card-image' />
					<div className='card-content'>
						<div className='card-title'></div>
						<div className='card-pricing'>
							<div className='card-price' />
							<div className='card-price-text' />
						</div>
					</div>
				</div>
			</div>
		</div>
	);
};

export default MwebBroadwaySkeleton;
