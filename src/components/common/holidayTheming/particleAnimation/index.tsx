import type { CSSProperties } from 'react';
import React, { useMemo } from 'react';

import { cx } from '@headout/pixie/css';

import type { IParticleAnimationProps } from 'Components/common/holidayTheming/interface';
import Image from 'Components/common/image';

import { bottomStyles, particleStyles, topStyles } from './styles';

const ORIGIN = Object.freeze({
	TOP: 'top',
	BOTTOM: 'bottom',
});

const ParticleAnimation = ({
	assetUrl,
	minAssetSize = 10,
	count = 30,
	animationDurationInSeconds = 2,
	origin = ORIGIN.TOP,
}: IParticleAnimationProps) => {
	const particles: {
		id: number;
		left: number;
		delay: number;
		duration: number;
		size: number;
	}[] = useMemo(
		() =>
			[...Array(count)].map((_, i) => ({
				id: i,
				left: (i * 100) / count,
				delay: Math.random() * 3,
				duration: animationDurationInSeconds + Math.random() * 2,
				size: minAssetSize + Math.random() * 15,
			})),
		[],
	);

	const fromTop = origin === ORIGIN.TOP;

	return (
		<>
			{particles.map(particle => (
				<Image
					key={particle.id}
					src={assetUrl}
					className={cx(
						particleStyles,
						fromTop ? topStyles : bottomStyles,
					)}
					width={particle.size}
					height={particle.size}
					style={
						{
							'--var-left': `${particle.left}%`,
							'--var-delay': `${particle.delay}s`,
							'--var-duration': `${particle.duration}s`,
							'--var-animation-name': fromTop
								? 'float'
								: 'floatReverse',
						} as CSSProperties
					}
					alt=''
				/>
			))}
		</>
	);
};

export default ParticleAnimation;
