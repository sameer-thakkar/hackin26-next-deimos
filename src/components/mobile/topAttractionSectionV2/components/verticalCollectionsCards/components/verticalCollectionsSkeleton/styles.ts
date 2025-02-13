import { sva } from '@headout/pixie/css';

export const skeletonStyles = sva({
	slots: [
		'card',
		'imageContainer',
		'rankContainer',
		'details',
		'detailsTop',
		'rating',
		'header',
		'bookings',
		'bookingsImages',
		'bookingsLabel',
		'collectionSubtext',
		'priceLink',
	],
	base: {
		card: {
			display: 'flex',
			cursor: 'pointer',
			paddingY: '[0]',
			paddingX: 'space.16',
			gap: 'space.12',
			width: '100%',
			position: 'relative',
			zIndex: 2,
		},
		imageContainer: {
			flexShrink: 0,
			height: '[168px]',
			width: '[126px]',
			borderRadius: 'radius.8',
			position: 'relative',
			animation: 'shimmerSkeletonKeyframe 1.8s linear infinite forwards',
			background:
				'linear-gradient(to right, #e6e5e5 8%, #f9f7f7 38%, #e6e5e5 54%)',
		},
		details: {
			position: 'relative',
			display: 'flex',
			flexDirection: 'column',
			gap: 'space.8',
		},
		detailsTop: {
			display: 'flex',
			flexDirection: 'column',
		},
		rating: {
			width: '[100px]',
			height: '[16px]',
			borderRadius: 'radius.4',
			marginBottom: 'space.2',
			animation: 'shimmerSkeletonKeyframe 1.8s linear infinite forwards',
			background:
				'linear-gradient(to right, #e6e5e5 8%, #f9f7f7 38%, #e6e5e5 54%)',
		},
		header: {
			width: '[200px]',
			height: '[22px]',
			borderRadius: 'radius.4',
			marginBottom: 'space.4',
			animation: 'shimmerSkeletonKeyframe 1.8s linear infinite forwards',
			background:
				'linear-gradient(to right, #e6e5e5 8%, #f9f7f7 38%, #e6e5e5 54%)',
		},
		bookings: {
			width: '[180px]',
			height: '[24px]',
			borderRadius: 'radius.12',
			marginBottom: 'space.4',
			animation: 'shimmerSkeletonKeyframe 1.8s linear infinite forwards',
			background:
				'linear-gradient(to right, #e6e5e5 8%, #f9f7f7 38%, #e6e5e5 54%)',
		},
		collectionSubtext: {
			width: '[205px]',
			height: '[48px]',
			borderRadius: 'radius.4',
			animation: 'shimmerSkeletonKeyframe 1.8s linear infinite forwards',
			background:
				'linear-gradient(to right, #e6e5e5 8%, #f9f7f7 38%, #e6e5e5 54%)',
		},
		priceLink: {
			width: '[77px]',
			height: '[20px]',
			borderRadius: 'radius.4',
			animation: 'shimmerSkeletonKeyframe 1.8s linear infinite forwards',
			background:
				'linear-gradient(to right, #e6e5e5 8%, #f9f7f7 38%, #e6e5e5 54%)',
		},
	},
});

export const shimmerSkeletonKeyframe = {
	'0%': {
		backgroundPosition: '[312px] 0',
	},
	'100%': {
		backgroundPosition: '[-312px] 0',
	},
};
