import React, { useEffect, useRef, useState } from 'react';

import { Icon } from '@headout/eevee';
import Plus from '@headout/onix/web/ui/symbols/stroke/Plus';

import LinkCTA from 'Components/common/linkCTA';

import { LightningIcon, TipsNotch } from 'Assets/svg/tipsNotch';

import { trackEvent } from 'Utils/analytics';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';

import { plusIconStyles, StyledTipsCard } from './styles';
import type { TipsCardProps } from './types';

const TipsCard = ({ content, onClickSeeMore, rank, index }: TipsCardProps) => {
	const intl = useIntlAdapter();
	const [isOverflowing, setIsOverflowing] = useState(false);
	const cardRef = useRef<HTMLDivElement | null>(null);

	useEffect(() => {
		const cardElement = cardRef.current;
		if (!cardElement) return;
		const isOverflowing =
			cardElement.scrollHeight > cardElement.clientHeight;
		setIsOverflowing(isOverflowing);
	}, []);

	const handleTipsCardClick = () => {
		if (isOverflowing) {
			onClickSeeMore?.(index);
		}
		trackEvent({
			eventName: ANALYTICS_EVENTS.ENTITY_CARD_CLICKED,
			[ANALYTICS_PROPERTIES.CARD_TYPE]:
				ANALYTICS_PROPERTIES.CARD_VARIANT.PRO_TIP,
			[ANALYTICS_PROPERTIES.RANKING]: rank,
		});
	};

	return (
		<StyledTipsCard className='tips-card' onClick={handleTipsCardClick}>
			<div className='card-body'>
				<div className='notch-container'>
					<TipsNotch className='notch' />
					<div className='rank'>
						<LightningIcon />
						{rank}
					</div>
				</div>
				<div ref={cardRef} className='content-container'>
					<p className='content block'>{content}</p>
					{isOverflowing && (
						<div className='see-more-container'>
							<div className='content-fade' />
							<LinkCTA
								as='button'
								text={intl.t('SEE_MORE')}
								trailingIcon={<Icon svg={Plus} />}
								size='medium'
								heavy={true}
								underline={false}
								className={plusIconStyles}
							/>
						</div>
					)}
				</div>
			</div>
		</StyledTipsCard>
	);
};

export default TipsCard;
