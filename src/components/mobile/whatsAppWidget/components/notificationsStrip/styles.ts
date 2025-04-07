import { sva } from '@headout/pixie/css';

export const notificationsStripStyles = sva({
	slots: [
		'wrapper',
		'notification',
		'notificationsWrapper',
		'horizontalLine',
		'reversedHorizontalLine',
		'glideDownAnimate',
		'glideUpAnimate',
		'bellRingAnimate',
		'bellContainer',
		'backgroundImage',
		'notificationLabel',
	],
	base: {
		wrapper: {
			width: '100%',
			boxSizing: 'border-box',
			display: 'flex',
			alignItems: 'center',
			gap: 'space.4',
			position: 'relative',
		},
		backgroundImage: {
			position: 'absolute',
			top: 'space.14',
			left: '0',
			width: '100%',
			height: '[181px]',
			zIndex: '-1',
			backgroundSize: 'cover',
			backgroundPosition: 'center',
			backgroundRepeat: 'no-repeat',
			backgroundColor: '[#f1fff6]',
			backgroundBlendMode: 'multiply',
			backgroundImage: 'var(--WhatsAppBgImage)',
		},
		notificationsWrapper: {
			width: '100%',
			maxWidth: '[261px]',
			padding: '0',
			backgroundColor: 'semantic.text.white',
			margin: '[0 auto]',
			borderRadius: 'radius.12',
			display: 'flex',
			justifyContent: 'center',
			alignItems: 'center',
			gap: 'space.4',
			height: '[27px]',
			border: '[1px solid rgba(255, 255, 255, 0.9)]',
			overflow: 'hidden',
			flex: 1,
		},
		notification: {
			display: 'flex',
			justifyContent: 'center',
			alignItems: 'center',
			flex: 1,
			gap: 'space.4',
			animationDuration: '[250ms]',
			animationTimingFunction: 'cubic-bezier(0, 0, 1, 1)',
		},
		notificationLabel: {
			transform: 'translateY(-1.4px)',
		},
		bellContainer: {
			width: '[1rem]',
			height: '[1rem]',
		},
		horizontalLine: {
			width: '[calc(50% - 140px)]',
			minWidth: '[36px]',
			maxWidth: '100%',
			height: '[1px]',
			background:
				'[linear-gradient(90deg, rgba(0, 0, 0, 0) 0%, rgba(0, 0, 0, 0.1) 100%)]',
		},
		reversedHorizontalLine: {
			width: '[calc(50% - 140px)]',
			minWidth: '[36px]',
			maxWidth: '100%',
			height: '[1px]',
			background:
				'[linear-gradient(90deg, rgba(0, 0, 0, 0) 0%, rgba(0, 0, 0, 0.1) 100%)]',
			transform: '[rotate(-180deg)]',
		},
		glideDownAnimate: {
			animationName: 'slideDownKeyframe',
			animationDuration: '[250ms]',
			animationTimingFunction: 'cubic-bezier(0, 0, 1, 1)',
		},
		glideUpAnimate: {
			animationName: 'slideUpKeyframe',
			animationDuration: '[250ms]',
			animationTimingFunction: 'cubic-bezier(0, 0, 1, 1)',
		},
	},
	variants: {
		isGlideDown: {
			true: {
				notification: {
					animationName: 'slideDownKeyframe',
				},
			},
			false: {
				notification: {
					animationName: 'slideUpKeyframe',
				},
			},
		},
	},
});
