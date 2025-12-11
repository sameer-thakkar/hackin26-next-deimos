import React from 'react';
import Image from 'next/image';

import { Box, Text } from '@headout/eevee';

import { DEX_BY_HEADOUT_LOGO_URL } from 'Constants/constants';
import { strings } from 'Constants/strings';

import { dexVariantInsertStyles } from './style';

export const DexVariantInsert = () => {
	const styles = dexVariantInsertStyles();
	return (
		<Box className={styles.container}>
			<Text
				textStyle='ui.label.regular.heavy'
				color='transparent'
				className={styles.title}
			>
				{strings.DEX_AUDIOGUIDE.IMMERSIVE_AI_GUIDE_BOOSTER_TEXT}
			</Text>
			<Box className={styles.logoContainer}>
				<Text textStyle='ui.label.small' color='semantic.text.grey.3'>
					{strings.DEX_AUDIOGUIDE.WITH}
				</Text>
				<Image
					src={DEX_BY_HEADOUT_LOGO_URL}
					alt='DEX by Headout'
					width={60}
					height={24}
					className={styles.logo}
				/>
			</Box>
		</Box>
	);
};
