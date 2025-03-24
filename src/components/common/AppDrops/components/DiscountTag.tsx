import React from 'react';

import { Text } from '@headout/eevee';
import { Image } from '@headout/espeon/components/common/Image';

import { DROPS_LOGO_URL } from 'Components/common/AppDrops/constants';
import { discountTagRecipe } from 'Components/common/AppDrops/styles';
import type { TDiscountTagProps } from 'Components/common/AppDrops/types';

import { strings } from 'Constants/strings';

export const DiscountTag = ({ variant = 'default' }: TDiscountTagProps) => {
	const styles = discountTagRecipe({ variant });

	return (
		<div className={styles.wrapper}>
			<div className={styles.tag}>
				<Text as='span' className={styles.text}>
					{strings.DROPS.DISCOUNT_TAG}
				</Text>
				<div className={styles.logo}>
					<Image url={DROPS_LOGO_URL} alt='drops-logo' />
				</div>
			</div>
		</div>
	);
};
