import { useEffect, useRef, useState } from 'react';
import classNames from 'classnames';

import { Icon } from '@headout/eevee';
import Plus from '@headout/onix/web/ui/symbols/stroke/Plus';

import type { TTopReasonsObj } from 'Containers/common/whyVisitSection';

import LinkCTA from 'Components/common/linkCTA';

import { StarGlow } from 'Assets/svg/star';

import PlatformUtils from 'Utils/platformUtils';

import { strings } from 'Constants/strings';

import { plusIconStyles } from '../proTipsSection/tipsCard/styles';

import { StyledStarsContainer, StyledWhyVisitCard } from './styles';

export type TTopReasonsProps = TTopReasonsObj & {
	index: number;
	onClickSeeMore?: (index: number) => void;
	shortVariant?: boolean;
};

const TopReasonCard = ({
	heading,
	description,
	index,
	onClickSeeMore,
	shortVariant = false,
}: TTopReasonsProps) => {
	const isMobile = !PlatformUtils.isDesktop();
	const [isOverflowing, setIsOverflowing] = useState(false);
	const [isIntersecting, setIsIntersecting] = useState(false);
	const cardRef = useRef<HTMLDivElement | null>(null);

	// IntersectionObserver for animations only (no tracking)
	useEffect(() => {
		if (!cardRef.current) return;

		const observer = new IntersectionObserver(
			([entry]) => {
				if (entry.isIntersecting) {
					setIsIntersecting(true);
				}
			},
			{
				threshold: 0.1,
			},
		);

		observer.observe(cardRef.current);

		return () => observer.disconnect();
	}, []);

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
