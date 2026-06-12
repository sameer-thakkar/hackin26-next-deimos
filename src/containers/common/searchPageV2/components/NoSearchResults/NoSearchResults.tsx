import { Box, Button, Text } from '@headout/eevee';
import { Image } from '@headout/espeon/components/common/Image';

import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { EMPTY_STATE_IMAGS } from 'Constants/constants';

import {
	NO_RESULTS_ILLUSTRATION_HEIGHT,
	NO_RESULTS_ILLUSTRATION_WIDTH,
} from './constants';
import { noSearchResultsStyles } from './styles';
import type { TNoSearchResultsProps } from './types';

export const NoSearchResults = ({ onResetFilters }: TNoSearchResultsProps) => {
	const intl = useIntlAdapter();
	const styles = noSearchResultsStyles();

	return (
		<Box className={styles.root}>
			<Box className={styles.illustration}>
				<Image
					url={EMPTY_STATE_IMAGS.NO_SEARCH_RESULTS_NEW}
					alt=''
					width={NO_RESULTS_ILLUSTRATION_WIDTH}
					height={NO_RESULTS_ILLUSTRATION_HEIGHT}
					className={styles.image}
				/>
				<Box className={styles.textBlock}>
					<Text as='p' className={styles.title}>
						{intl.t('SEARCH_LIST_PAGE.NO_RESULT_FOUND')}
					</Text>
					<Text as='p' className={styles.subtitle}>
						{intl.t('SEARCH_LIST_PAGE.NO_RESULT_SUBTEXT')}
					</Text>
				</Box>
			</Box>
			<Button
				as='button'
				variant='primary'
				btnType='black'
				size='medium'
				width='[12.5rem]'
				primaryText={intl.t('CPF_RESET')}
				onClick={onResetFilters}
			/>
		</Box>
	);
};
