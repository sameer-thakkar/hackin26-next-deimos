import React, { useEffect, useRef, useState } from 'react';

import { PlusIconSvg } from 'Assets/svg/productPage';
import { LightningIcon, TipsNotch } from 'Assets/svg/tipsNotch';

import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';

import { StyledTipsCard } from './styles';
import type { TipsCardProps } from './types';

const TipsCard = ({ content, onClickSeeMore, rank, index }: TipsCardProps) => {
	const [isOverflowing, setIsOverflowing] = useState(false);
	const cardRef = useRef<HTMLDivElement | null>(null);

	useEffect(() => {
		const cardElement = cardRef.current;
		if (!cardElement) return;
		const isOverflowing =
			cardElement.scrollHeight > cardElement.clientHeight;
		setIsOverflowing(isOverflowing);
	}, []);

	return (
		<StyledTipsCard className='tips-card'>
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
							<button
								className='see-more-btn'
								onClick={() => onClickSeeMore?.(index)}
							>
								{strings.SEE_MORE}
								<PlusIconSvg
									className='plus-icon'
									stroke={colors.GREY_DS.G2}
								/>
							</button>
						</div>
					)}
				</div>
			</div>
		</StyledTipsCard>
	);
};

export default TipsCard;
