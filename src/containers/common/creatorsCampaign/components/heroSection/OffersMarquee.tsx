import { useRef } from 'react';
import Marquee from 'react-light-marquee';

import { Text } from '@headout/eevee';

import StarIcon from 'Assets/svg/starIcon';

import useOnScreen from 'Hooks/useOnScreen';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { styles } from './styles';

export const OffersMarquee = ({ marqueeLabel }: { marqueeLabel?: string }) => {
	const intl = useIntlAdapter();
	const wrapperRef = useRef<HTMLDivElement | null>(null);
	const isOnScreen = useOnScreen({
		ref: wrapperRef,
		options: { threshold: 1 },
		disconnectAfterOneIntersection: true,
	});

	const label =
		marqueeLabel ?? intl.t('CREATORS_CAMPAIGN.HERO.MARQUEE_LABEL');

	return (
		<div ref={wrapperRef} className={styles.marqueeContainer}>
			<Marquee
				id='creators-campaign'
				direction='left'
				play={isOnScreen}
				speed={40}
				initialSlideIndex={0}
			>
				{[0, 1, 2].map(index => (
					<div key={index} className={styles.marqueeLabelContainer}>
						<Text
							as='span'
							color='semantic.text.white'
							textStyle='ui.label.small.heavy'
							className={styles.marqueeLabel}
						>
							{label}
						</Text>
						<StarIcon />
					</div>
				))}
			</Marquee>
		</div>
	);
};
