import { forwardRef } from 'react';

import { cva } from '@headout/pixie/css';

const mobileCarouselContainerStyles = cva({
	base: {
		position: 'relative',
		display: 'flex',
		flexDirection: 'row',
		overflowX: 'auto',
		overflowY: 'hidden',
		'&::-webkit-scrollbar': {
			display: 'none',
			height: '0',
		},
	},
	variants: {
		gridSpace: {
			small: {
				paddingInline: 'space.16',
			},
			medium: {
				paddingInline: 'space.24',
			},
		},
		gap: {
			small: {
				gap: 'space.16',
			},
			medium: {
				gap: 'space.24',
			},
		},
	},
});

type TProps = {
	gap?: 'small' | 'medium';
	gridSpace?: 'small' | 'medium';
	children: React.ReactNode;
};

const MobileCarousel = forwardRef<HTMLDivElement, TProps>(
	({ gridSpace = 'small', gap = 'small', children }, ref) => {
		const containerClass = mobileCarouselContainerStyles({
			gridSpace,
			gap,
		});
		return (
			<div ref={ref} className={containerClass}>
				{children}
			</div>
		);
	},
);

MobileCarousel.displayName = 'MobileCarousel';

export default MobileCarousel;
