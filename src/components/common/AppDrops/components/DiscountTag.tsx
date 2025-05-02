import React from 'react';

import { Text } from '@headout/eevee';
import { Image } from '@headout/espeon/components/common/Image';

import { DROPS_LOGO_URL } from 'Components/common/AppDrops/constants';
import { discountTagRecipe } from 'Components/common/AppDrops/styles';
import type { TDiscountTagProps } from 'Components/common/AppDrops/types';

import { strings } from 'Constants/strings';

export const DiscountTag = ({
	isMobile = false,
	variant = 'default',
}: TDiscountTagProps) => {
	const styles = discountTagRecipe({ variant, isMobile });

	return (
		<div
			data-testid='qaid-drops-banner-discount-tag'
			className={styles.wrapper}
		>
			<div className={styles.tag}>
				<Text
					data-testid='qaid-drops-banner-discount-tag-text'
					as='span'
					className={styles.text}
				>
					{strings.DROPS.DISCOUNT_TAG}
				</Text>
				<div
					data-testid='qaid-drops-banner-discount-tag-logo'
					className={styles.logo}
				>
					<Image url={DROPS_LOGO_URL} alt='drops-logo' />
				</div>
			</div>
		</div>
	);
};
