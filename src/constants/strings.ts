import type { LocalizedStringsMethods } from 'react-localization';
import LocalizedStrings from 'react-localization';

import { EN } from 'Static/labels/english';

type Formatted = number | string | JSX.Element;
type FormatObject<U extends Formatted> = { [key: string]: U };

export type Labels = typeof EN;

type ExtendedLocalizedStringsMethods = Omit<
	LocalizedStringsMethods,
	'formatString'
> & {
	formatString<T extends Formatted>(
		str: string | number,
		...values: Array<T | FormatObject<T> | Formatted>
	): string;
};

export type Strings = Labels & ExtendedLocalizedStringsMethods;

const strings: Strings = new LocalizedStrings({
	default: EN,
}) as Strings;

export { strings };
