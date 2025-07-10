import { css } from '@headout/pixie/css';

import { inlineLoaderStyles } from './styles';
import type { InlineLoaderProps } from './types';

export const InlineLoader = ({ className }: InlineLoaderProps) => {
	return <div className={css(inlineLoaderStyles, className)} />;
};
