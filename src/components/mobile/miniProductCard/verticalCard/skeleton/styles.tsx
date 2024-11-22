import { sva } from '@headout/pixie/css';

export const skeletonStyles = sva({
	slots: ['container', 'image', 'contentContainer', 'contentBar'],
	base: {
		container: {
			display: 'flex',
			flexDirection: 'column',
			alignItems: 'flex-start',
			justifyContent: 'flex-start',
			minWidth: '9.75rem',
			maxWidth: '9.75rem',
			minHeight: '14.5rem',
		},
		image: {
			width: '100%',
			height: '6.125rem',
			borderRadius: '8px',
			marginBottom: '0.5rem',
			backgroundColor: 'semantic.surface.light.grey.2',
			animation: 'shimmerSkeletonKeyframe 1.8s linear infinite forwards',
			background:
				'linear-gradient(to right, #e6e5e5 8%, #f9f7f7 38%, #e6e5e5 54%)',
			backgroundSize: '312px 100%',
		},
		contentContainer: {
			width: '100%',
			display: 'flex',
			flexDirection: 'column',
			'& div': {
				width: '100%',
				height: '17px',
				marginBottom: '0.25rem',
				backgroundColor: 'semantic.surface.light.grey.2',
				animation:
					'shimmerSkeletonKeyframe 1.8s linear infinite forwards',
				background:
					'linear-gradient(to right, #e6e5e5 8%, #f9f7f7 38%, #e6e5e5 54%)',
				backgroundSize: '312px 100%',
			},
			'& div:first-child': {
				width: '4.125rem',
			},
			'& div:nth-child(4)': {
				marginBottom: '.375rem',
			},
			'& div:nth-child(5)': {
				marginBottom: '.125rem',
				width: '2.25rem',
				height: '16px',
			},
			'& div:nth-child(6)': {
				width: '6rem',
				height: '22px',
				marginBottom: '0',
			},
		},
		contentBar: {
			borderRadius: '4px',
		},
	},
});

export const shimmerSkeletonKeyframe = {
	'0%': {
		backgroundPosition: '312px 0',
	},
	'100%': {
		backgroundPosition: '-312px 0',
	},
};
