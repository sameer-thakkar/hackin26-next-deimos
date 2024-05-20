import { useEffect, useRef, useState } from 'react';
import classNames from 'classnames';

import { TTopReasonsObj } from 'Containers/common/whyVisitSection';

import { ChevronRightSvgNew } from 'Assets/svg/feedPage';
import { PlusIconSvg } from 'Assets/svg/productPage';
import { StarGlow } from 'Assets/svg/star';

import { trackEvent } from 'Utils/analytics';
import { debounce } from 'Utils/gen';
import PlatformUtils from 'Utils/platformUtils';

import {
	ANALYTICS_EVENTS,
	ANALYTICS_PROPERTIES,
	COLLECTION_PAGE,
} from 'Constants/analytics';
import { COLLECTION_PAGE_SECTIONS } from 'Constants/constants';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';

import { StyledStarsContainer, StyledWhyVisitCard } from './styles';

export type TTopReasonsProps = TTopReasonsObj & {
	index: number;
	isIntersecting?: boolean;
	onClickSeeMore?: (index: number) => void;
	scrolledPast: boolean;
};

const TopReasonCard = ({
	heading,
	description,
	index,
	isIntersecting = false,
	scrolledPast = false,
	onClickSeeMore,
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
		<StyledWhyVisitCard className={cardClasses}>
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
								<button
									className='see-more-btn'
									onClick={() => onClickSeeMore?.(index)}
								>
									{strings.SEE_MORE}
									{isMobile ? (
										<PlusIconSvg
											className='plus-icon'
											stroke={colors.PURPS}
										/>
									) : (
										<div className='chevron-container'>
											<ChevronRightSvgNew
												className='left'
												stroke={colors.PURPS}
											/>
											<ChevronRightSvgNew
												className='right'
												stroke={colors.PURPS}
											/>
										</div>
									)}
								</button>
							</div>
						)}
					</div>
				</div>
			</div>
		</StyledWhyVisitCard>
	);
};

export default TopReasonCard;
