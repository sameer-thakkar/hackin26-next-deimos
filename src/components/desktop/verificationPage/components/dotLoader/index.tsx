import { cx } from '@headout/pixie/css';

import { loaderContainerStyles, svgLoaderStyles } from './styles';

export const DotLoader = ({ className }: { className?: string }) => {
	return (
		<div className={loaderContainerStyles}>
			<svg
				version='1.1'
				id='L5'
				xmlns='http://www.w3.org/2000/svg'
				xmlnsXlink='http://www.w3.org/1999/xlink'
				x='0px'
				y='0px'
				viewBox='0 0 100 100'
				enableBackground='new 0 0 0 0'
				xmlSpace='preserve'
				className={cx(svgLoaderStyles, className)}
			>
				<circle
					fill='currentColor'
					stroke='none'
					cx='10'
					cy='50'
					r='10'
				>
					<animateTransform
						attributeName='transform'
						dur='.7s'
						type='translate'
						values='0 6 ; 0 -6; 0 6'
						repeatCount='indefinite'
						begin='0.1'
					/>
				</circle>
				<circle
					fill='currentColor'
					stroke='none'
					cx='50'
					cy='50'
					r='10'
				>
					<animateTransform
						attributeName='transform'
						dur='.7s'
						type='translate'
						values='0 6 ; 0 -6; 0 6'
						repeatCount='indefinite'
						begin='0.25'
					/>
				</circle>
				<circle
					fill='currentColor'
					stroke='none'
					cx='90'
					cy='50'
					r='10'
				>
					<animateTransform
						attributeName='transform'
						dur='.7s'
						type='translate'
						values='0 6 ; 0 -6; 0 6'
						repeatCount='indefinite'
						begin='0.4'
					/>
				</circle>
			</svg>
		</div>
	);
};
