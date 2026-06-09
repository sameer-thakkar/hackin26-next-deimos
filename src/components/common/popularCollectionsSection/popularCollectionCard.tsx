import type { ForwardedRef } from 'react';
import React, { forwardRef } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';

import { useAppSelector } from 'Hooks/useAppSelector';
import { getLocalisedPrice } from 'Utils/currencyUtils';
import PlatformUtils from 'Utils/platformUtils';
import { getCurrenciesMap, getPoiInfoById } from 'Utils/stateUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import type { TCollection } from 'ReduxTypes/collection';

import Conditional from '../conditional';
import LH3 from '../localizedTags/localizedHeading3';
import LSpan from '../localizedTags/localizedSpan';

import { StyledCurrencyTag, StyledPill } from './styles';

const ThumbsUpIcon = dynamic(
	() => import(/* webpackChunkName: 'ThumbsUpIcon' */ 'Assets/svg/thumbsUp'),
);

type TPopularCollectionContentBody = {
	collection: TCollection;
	showPoiInfo: boolean;
	urlSlug: string;
};

const PopularCollectionContentBodyWithRef = (
	props: TPopularCollectionContentBody,
	ref: ForwardedRef<HTMLDivElement>,
) => {
	const { collection, showPoiInfo, urlSlug } = props;

	const isDesktop = PlatformUtils.isDesktop();
	const { displayName, subtext, poiId, personaAffinityTags } = collection;
	const poiInfo = useAppSelector(state => getPoiInfoById(state, poiId!));

	const personaTagsLabel = personaAffinityTags
		?.slice(0, 2)
		.map(({ name }: { name: string }) => name)
		.join(', ');
	return (
		<div className='content-wrapper'>
			<Conditional if={personaTagsLabel}>
				<div className='card-content-persona-info-container'>
					<ThumbsUpIcon
						height={isDesktop ? 16 : 12}
						width={isDesktop ? 16 : 12}
					/>
					<LSpan className='card-content-persona-info-label'>
						{personaTagsLabel}
					</LSpan>
				</div>
			</Conditional>
			<Link prefetch={false} href={urlSlug} aria-label={displayName}>
				<LH3 className='card-content-heading'>{displayName}</LH3>
			</Link>
			<Conditional
				if={showPoiInfo && (poiInfo?.type || poiInfo?.subType)}
			>
				<div className='card-content-pills-container'>
					<Pill content={poiInfo?.subType! || poiInfo?.type!} />
				</div>
			</Conditional>
			<Conditional if={subtext}>
				<div ref={ref}>
					<LSpan className='card-content-description'>
						{subtext}
					</LSpan>
				</div>
			</Conditional>
		</div>
	);
};

const Pill = ({ content }: { content: string }) => {
	return (
		<StyledPill>
			<LSpan className='content-text'>{content}</LSpan>
		</StyledPill>
	);
};

export const PopularCollectionCardPrice = ({
	listingPrice,
	currency,
	language,
}: {
	listingPrice: number;
	currency: string;
	language: string;
}) => {
	const intl = useIntlAdapter();
	const currencyObj = useAppSelector(
		state => getCurrenciesMap(state)?.[currency],
	);
	return (
		<StyledCurrencyTag className='block'>
			{intl.t('FROM')}{' '}
			{getLocalisedPrice(listingPrice, currencyObj, language)}
		</StyledCurrencyTag>
	);
};

export const PopularCollectionCardContent = forwardRef(
	PopularCollectionContentBodyWithRef,
);
