import React, { useEffect, useRef, useState } from 'react';

import Image from 'Components/common/image';
import LP from 'Components/common/localizedTags/localizedParagraph';

import { PlusIconSvg } from 'Assets/svg/productPage';

import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';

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
						<button
							className='see-more-btn'
							onClick={() => onClickSeeMore(index)}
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
		</StyledFunfactCard>
	);
};
