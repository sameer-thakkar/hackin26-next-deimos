import React from 'react';

import { Text } from '@headout/eevee';
import { sva } from '@headout/pixie/css';

import Conditional from 'Components/common/conditional';

import { useAppSelector } from 'Hooks/useAppSelector';
import { getCurrentLanguageCode } from 'Utils/stateUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { PROFILE_TYPE } from 'Constants/constants';

const priceVariesTextRecipe = sva({
	slots: ['priceVariesText'],
	base: {
		priceVariesText: {
			color: 'semantic.text.grey.3',
			marginTop: 'space.2',
			textWrap: 'wrap',
		},
	},
	variants: {
		isEnLang: {
			true: {
				priceVariesText: {
					textStyle: 'ui.label.small',
				},
			},
			false: {
				priceVariesText: {
					textStyle: 'ui.label.extraSmall',
				},
			},
		},
	},
	defaultVariants: {
		isEnLang: true,
	},
});

type PriceVariesByGroupSizeProps = {
	paxProfileType?: string;
};

const PriceVariesByGroupSize = ({
	paxProfileType,
}: PriceVariesByGroupSizeProps) => {
	const intl = useIntlAdapter();
	const languageCode = useAppSelector(state => getCurrentLanguageCode(state));
	const isEnLang = languageCode === 'en';
	const styles = priceVariesTextRecipe({
		isEnLang,
	});

	return (
		<Conditional if={paxProfileType === PROFILE_TYPE.PER_GROUP}>
			<Text as='p' className={styles.priceVariesText}>
				{intl.t('PRICE_VARIES_BY_GROUP_SIZE')}
			</Text>
		</Conditional>
	);
};

export default PriceVariesByGroupSize;
