import { forwardRef } from 'react';

import { cva, cx } from '@headout/pixie/css';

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
		'& > div': {
			flex: '0 0 auto',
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
	classNameOverride?: string;
	children: React.ReactNode;
};

const MobileCarousel = forwardRef<HTMLDivElement, TProps>(
	(
		{
			gridSpace = 'small',
			gap = 'small',
			children,
			classNameOverride = '',
		},
		ref,
	) => {
		const containerClass = mobileCarouselContainerStyles({
			gridSpace,
			gap,
		});
		return (
			<div ref={ref} className={cx(containerClass, classNameOverride)}>
				{children}
			</div>
		);
	},
);

MobileCarousel.displayName = 'MobileCarousel';

export default MobileCarousel;
