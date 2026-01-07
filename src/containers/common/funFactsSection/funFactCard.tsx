import React, { useEffect, useRef, useState } from 'react';

import { Icon } from '@headout/eevee';
import Plus from '@headout/onix/web/ui/symbols/stroke/Plus';

import Image from 'Components/common/image';
import LinkCTA from 'Components/common/linkCTA';
import LP from 'Components/common/localizedTags/localizedParagraph';
import { plusIconStyles } from 'Components/common/proTipsSection/tipsCard/styles';

import { trackEvent } from 'Utils/analytics';

import {
	ANALYTICS_EVENTS,
	ANALYTICS_PROPERTIES,
	COLLECTION_PAGE,
} from 'Constants/analytics';
import { strings } from 'Constants/strings';

import { StyledFunfactCard } from './styles';

export const FunFactCard = ({
	fact,
	index,
	onClickSeeMore,
}: {
	fact: string;
	index: number;
	onClickSeeMore: (index: number) => void;
}) => {
	const [isOverflowing, setIsOverflowing] = useState(false);
	const cardRef = useRef<HTMLDivElement | null>(null);

	useEffect(() => {
		const cardElement = cardRef.current;
		if (!cardElement) return;
		const isOverflowing =
			cardElement.scrollHeight > cardElement.clientHeight;
		setIsOverflowing(isOverflowing);
	}, []);

	const handleFunFactCardClick = () => {
		onClickSeeMore?.(index);

		trackEvent({
			eventName: ANALYTICS_EVENTS.ENTITY_CARD_CLICKED,
			[ANALYTICS_PROPERTIES.CARD_TYPE]: COLLECTION_PAGE.DID_YOU_KNOW,
		});
	};

	return (
		<StyledFunfactCard className='fact-card' key={fact}>
			<Image
				src='https://cdn-imgix.headout.com/assets/svg/pink-pin.svg'
				alt='Pin'
				width={55}
				height={55}
				className='card-pin'
			/>
			<div ref={cardRef} className='content-container'>
				<LP className='block'>{fact}</LP>
				{isOverflowing && (
					<div className='see-more-container'>
						<div className='content-fade' />
						<LinkCTA
							as='button'
							text={strings.SEE_MORE}
							onClick={handleFunFactCardClick}
							trailingIcon={<Icon svg={Plus} />}
							size='medium'
							heavy={true}
							className={plusIconStyles}
						/>
					</div>
				)}
			</div>
		</StyledFunfactCard>
	);
};
