import { useState } from 'react';

import { Icon } from '@headout/eevee';
import Tickets from '@headout/onix/web/category/tickets/Tickets';
import Location from '@headout/onix/web/ui/stroke/Location';
import { css, cva } from '@headout/pixie/css';

import Conditional from 'Components/common/conditional';
import Image from 'Components/common/image';

import { CollectionsSvg } from 'Assets/svg/feedPage/CollectionsSvg';
import { StackedCardSvg } from 'Assets/svg/feedPage/StackedCardSvg';

import { SEARCH_ENTITY_TYPE } from 'Constants/constants';

const mainContainer = css({
	position: 'relative',
});

const iconContainer = cva({
	base: {
		display: 'flex',
		justifyContent: 'center',
		alignItems: 'center',
		width: '2.625rem',
		minWidth: '2.625rem',
		height: '2.625rem',
		borderRadius: '0.25rem',
		border: '1px solid',
		borderColor: 'semantic.dividers.dark',
		backgroundColor: 'semantic.surface.light.grey.2',
		overflow: 'hidden',

		'& svg': {
			width: '1.125rem',
			height: '1.125rem',
		},
	},
	variants: {
		showStackedCards: {
			true: {
				position: 'relative',
			},
			false: {},
		},
	},
});

const resultImage = cva({
	base: {
		borderRadius: '0',
	},
	variants: {
		showStackedCards: {
			true: {
				position: 'relative',
				zIndex: 1,
				border: '1px solid',
				borderColor: 'core.primary.white',
				boxShadow:
					'0px -1px 2px rgba(0, 0, 0, 0.08), 0px 4px 8px rgba(0, 0, 0, 0.12)',
			},
			false: {},
		},
	},
});

const stackedCardContainer = css({
	position: 'absolute',
	marginLeft: '-0.3125rem',
	marginTop: '-0.4375rem',

	'& svg': {
		width: '3.25rem',
		height: '3.25rem',
	},
});

const FallbackIcons = {
	city: <Icon svg={Location} />,
	collections: <CollectionsSvg />,
	product: <Icon svg={Tickets} />,
	category: <CollectionsSvg />,
	subcategory: <CollectionsSvg />,
	default: <Icon svg={Location} />,
};

type SearchItemImageProps = {
	imageUrl: string;
	alt: string;
	searchType: 'city' | 'product' | 'collections' | 'category' | 'subcategory';
};

const SearchItemImage = ({
	imageUrl,
	alt,
	searchType,
}: SearchItemImageProps) => {
	const [error, setError] = useState(false);
	const isFallback = imageUrl?.includes('/fallback/');
	const showStackedCards = [
		SEARCH_ENTITY_TYPE.COLLECTION,
		SEARCH_ENTITY_TYPE.CATEGORY,
		SEARCH_ENTITY_TYPE.SUBCATEGORY,
	].includes(
		searchType as (typeof SEARCH_ENTITY_TYPE)[keyof typeof SEARCH_ENTITY_TYPE],
	);

	const handleImageError = () => setError(true);

	if (
		imageUrl &&
		!error &&
		!isFallback &&
		searchType !== SEARCH_ENTITY_TYPE.CITY
	) {
		return (
			<div className={mainContainer}>
				<Conditional if={showStackedCards}>
					<div className={stackedCardContainer}>
						<StackedCardSvg />
					</div>
				</Conditional>
				<div className={iconContainer({ showStackedCards })}>
					<Image
						className={resultImage({ showStackedCards })}
						src={imageUrl}
						width={42}
						height={42}
						alt={alt}
						onError={handleImageError}
					/>
				</div>
			</div>
		);
	}

	return (
		<div className={iconContainer()}>
			{FallbackIcons[searchType] || FallbackIcons['default']}
		</div>
	);
};

export default SearchItemImage;
