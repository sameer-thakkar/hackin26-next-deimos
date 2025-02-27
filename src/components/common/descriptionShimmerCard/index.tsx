import { useEffect, useRef, useState } from 'react';
import classNames from 'classnames';

import { Icon } from '@headout/eevee';
import Plus from '@headout/onix/web/ui/symbols/stroke/Plus';

import type { TTopReasonsObj } from 'Containers/common/whyVisitSection';

import LinkCTA from 'Components/common/linkCTA';

import { StarGlow } from 'Assets/svg/star';

import { trackEvent } from 'Utils/analytics';
import { debounce } from 'Utils/gen';
import PlatformUtils from 'Utils/platformUtils';

import {
	ANALYTICS_EVENTS,
	ANALYTICS_PROPERTIES,
	COLLECTION_PAGE,
} from 'Constants/analytics';
import { strings } from 'Constants/strings';

import { plusIconStyles } from '../proTipsSection/tipsCard/styles';

import { StyledStarsContainer, StyledWhyVisitCard } from './styles';

export type TTopReasonsProps = TTopReasonsObj & {
	index: number;
	isIntersecting?: boolean;
	onClickSeeMore?: (index: number) => void;
	scrolledPast: boolean;
	shortVariant?: boolean;
};

const TopReasonCard = ({
	heading,
	description,
	index,
	isIntersecting = false,
	scrolledPast = false,
	onClickSeeMore,
	shortVariant = false,
}: TTopReasonsProps) => {
	const isMobile = !PlatformUtils.isDesktop();
	const [isOverflowing, setIsOverflowing] = useState(false);
	const cardRef = useRef<HTMLDivElement | null>(null);
	const [isViewedEventTracked, setIsViewedEventTracked] = useState(false);

	useEffect(() => {
		let observer: IntersectionObserver | undefined;
		if (isMobile) {
			if (isIntersecting && !isViewedEventTracked) {
				trackEvent({
					eventName: ANALYTICS_EVENTS.COLLECTION_PAGE_SECTION_VIEWED,
					[ANALYTICS_PROPERTIES.SECTION]: COLLECTION_PAGE.WHY_VISIT,
					[ANALYTICS_PROPERTIES.RANKING]: index + 1,
				});
				setIsViewedEventTracked(true);
			}
		} else {
			if (!cardRef.current) return;
			let hasFiredOnce = false;
			const observer = new IntersectionObserver(
				debounce(([entry]: [entry: any]) => {
					if (entry.isIntersecting && !hasFiredOnce) {
						hasFiredOnce = true;
						trackEvent({
							eventName:
								ANALYTICS_EVENTS.COLLECTION_PAGE_SECTION_VIEWED,
							[ANALYTICS_PROPERTIES.SECTION]:
								COLLECTION_PAGE.WHY_VISIT,
							[ANALYTICS_PROPERTIES.RANKING]: index + 1,
						});
					}
				}, 300),
			);
			observer.observe(cardRef.current);
		}

		return () => observer?.disconnect();
	}, [index, isIntersecting, isMobile, isViewedEventTracked]);

	useEffect(() => {
		const cardElement = cardRef.current;
		if (!cardElement) return;
		const isOverflowing =
			cardElement.scrollHeight > cardElement.clientHeight;
		setIsOverflowing(isOverflowing);
	}, []);

	const cardClasses = classNames({
		'carousel-card': isMobile,
		'on-screen': isMobile && isIntersecting,
		scrolled: scrolledPast,
	});
	return (
		<StyledWhyVisitCard
			$shortVariant={shortVariant}
			className={cardClasses}
		>
			<div className='stars-container'>
				<StyledStarsContainer className='star-container'>
					<div className='star'>
						<StarGlow className='star-svg' />
					</div>
					<div className='star'>
						<StarGlow className='star-svg' />
					</div>
				</StyledStarsContainer>
			</div>
			<div className='card-container' ref={cardRef}>
				<div className='content-container'>
					<h6 className='heading'>{heading}</h6>
					<div className='description-container'>
						<p
							className='description'
							dangerouslySetInnerHTML={{ __html: description }}
						/>
						{isOverflowing && (
							<div className='see-more-container'>
								<div className='content-fade' />
								<LinkCTA
									as='button'
									text={strings.SEE_MORE}
									onClick={() => onClickSeeMore?.(index)}
									trailingIcon={<Icon svg={Plus} />}
									size='medium'
									heavy={true}
									className={plusIconStyles}
								/>
							</div>
						)}
					</div>
				</div>
			</div>
		</StyledWhyVisitCard>
	);
};

export default TopReasonCard;
