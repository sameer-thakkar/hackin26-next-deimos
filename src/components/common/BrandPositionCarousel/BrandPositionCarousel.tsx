import { useMemo } from 'react';

import { BrandPosition } from '@headout/espeon/components/BrandPosition';
import { PageSection } from '@headout/espeon/components/common/PageSection';

import { getBrandPositionCards } from 'Utils/brandPositionUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { brandPositionCarouselStyles } from './styles';
import type { TBrandPositionCarouselProps } from './types';

const BrandPositionCarousel = ({
	isMobile,
	variant = 'default',
	heading,
	cards,
}: TBrandPositionCarouselProps) => {
	const intl = useIntlAdapter();
	const defaultCards = useMemo(() => getBrandPositionCards(intl), [intl]);

	return (
		<PageSection
			title={heading}
			showHeading={!!heading}
			overrideStyles={brandPositionCarouselStyles.raw({ variant })}
		>
			<BrandPosition isMobile={isMobile} cards={cards ?? defaultCards} />
		</PageSection>
	);
};

export default BrandPositionCarousel;
