import { sva } from '@headout/pixie/css';

export const fabStyles = sva({
	slots: ['button'],
	base: {
		button: {
			position: 'fixed',
			zIndex: 1000,
			bottom: '76px',
			right: '16px',
			height: '40px',
			borderRadius: '40px',
			border: '1.2px solid #0000',
			background:
				'linear-gradient(180deg, #8000FF 0%, #9A28FC 52.74%, #BD5BF7 92.5%) padding-box, linear-gradient(180deg, #E6CCFF 0%, #9A28FC 54.59%, #E6CCFF 100%) border-box',
			padding: '10px 12px',
			display: 'flex',
			justifyContent: 'center',
			alignItems: 'center',
			textStyle: 'Semantics/CTA/Small',
			color: 'semantic.text.white',
			whiteSpace: 'nowrap',
			columnGap: '4px',
			boxShadow: '4px 4px 24px 0px rgba(128, 0, 255, 0.24)',
			transition: 'transform 300ms cubic-bezier(0.7, 0, 0.3, 1)',
			_active: {
				transform: 'scale(0.98)',
			},
			_focus: {
				transform: 'scale(0.98)',
			},
			'& svg': {
				minWidth: '20px',
				height: '20px',
				marginTop: '2px',
			},
		},
	},
});
