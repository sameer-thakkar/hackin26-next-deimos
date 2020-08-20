import LocalizedStrings from 'react-localization';
import { EN } from 'Static/labels/english';

export const strings =
	new LocalizedStrings({
		default: EN,
	}) || EN;
