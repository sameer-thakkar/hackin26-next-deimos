import type { ForwardedRef } from 'react';
import React, { forwardRef, useEffect, useRef, useState } from 'react';
import classNames from 'classnames';

import { Icon } from '@headout/eevee';
import Plus from '@headout/onix/web/ui/symbols/stroke/Plus';

import Conditional from 'Components/common/conditional';
import Image from 'Components/common/image';
import LinkCTA from 'Components/common/linkCTA';
import LH3 from 'Components/common/localizedTags/localizedHeading3';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import { plusIconStyles } from 'Components/common/proTipsSection/tipsCard/styles';

import { debounce } from 'Utils/gen';

import { strings } from 'Constants/strings';

import { StyledHighlightContentBody, StyledHighlightMwebCard } from './styles';
import type { THighlightContentBody, THighlightProps } from './types';

const HighlightContentBodyWithRef = (
	props: THighlightContentBody,
	ref: ForwardedRef<HTMLDivElement>,
) => {
	const { name, description } = props;

	return (
		<StyledHighlightContentBody className='content-wrapper'>
			<LH3 className='card-content-heading'>{name}</LH3>
			<Conditional if={description}>
				<div ref={ref}>
					<LSpan className='card-content-description'>
						<p dangerouslySetInnerHTML={{ __html: description }} />
					</LSpan>
				</div>
			</Conditional>
		</StyledHighlightContentBody>
	);
};

export const HighlightCard = ({
	name,
	description,
	index,
	isIntersecting = false,
	scrolledPast = false,
	media,
	isPopupItem = false,
	onClickSeeMore,
	trackCardInView,
}: THighlightProps) => {
	const { url: imageUrl } = media;

	const cardRef = useRef<HTMLDivElement | null>(null);
	const [isOverflowing, setIsOverflowing] = useState(false);
	const [isViewedEventTracked, setIsViewedEventTracked] = useState(false);

	useEffect(() => {
		const cardElement = cardRef.current;
		if (!cardElement || !isIntersecting) return;

		const debouncedFn = debounce(() => {
			if (!isIntersecting) return;
			const isOverflowing =
				cardElement.scrollHeight > cardElement.clientHeight;
			setIsOverflowing(isOverflowing);
		}, 500);
		debouncedFn();
		return () => {
			debouncedFn.cancel();
		};
	}, [isIntersecting]);

	useEffect(() => {
		if (!trackCardInView) return;
		if (isIntersecting && !isViewedEventTracked) {
			trackCardInView(index);
			setIsViewedEventTracked(true);
		}
	}, [isIntersecting, isViewedEventTracked]);

	const cardClasses = classNames({
		'carousel-card': true,
		'content-overflowing': isOverflowing,
		'on-screen': isIntersecting,
		scrolled: scrolledPast,
	});

	return (
		<StyledHighlightMwebCard className={cardClasses}>
			<div className='card-body'>
				<div className='card-image-container'>
					<Image
						height={322}
						width={270}
						src={imageUrl ?? ''}
						alt={name}
						density={2.1}
					/>
				</div>
				<div className='card-content'>
					<LSpan className='card-content-heading'>{name}</LSpan>
					<Conditional if={!isPopupItem}>
						<div ref={cardRef} className='description-container'>
							<p
								className='description'
								dangerouslySetInnerHTML={{
									__html: description,
								}}
							/>
							{isIntersecting && isOverflowing && (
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
					</Conditional>
				</div>
			</div>
		</StyledHighlightMwebCard>
	);
};

export const HighlightContentBody = forwardRef(HighlightContentBodyWithRef);
