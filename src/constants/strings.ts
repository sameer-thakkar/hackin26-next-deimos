import type { LocalizedStringsMethods } from 'react-localization';

import type { EN as EN_AQUA } from '@headout/aqua/src/constants/labels/english';
// eslint-disable-next-line import/no-unresolved
import { strings as AquaStrings } from '@headout/aqua/strings';

import type { LABELS } from 'Static/labels/english';

type Formatted = number | string | JSX.Element;
type FormatObject<U extends Formatted> = { [key: string]: U };

export type Labels = typeof LABELS;

type ExtendedLocalizedStringsMethods = Omit<
	LocalizedStringsMethods,
	'formatString'
> & {
	formatString<T extends Formatted>(
		str: string | number,
		...values: Array<T | FormatObject<T> | Formatted>
	): string;
};

export type Strings = Labels & ExtendedLocalizedStringsMethods & typeof EN_AQUA;

const strings: Strings = AquaStrings;

export { strings };
