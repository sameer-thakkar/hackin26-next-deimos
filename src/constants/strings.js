import LocalizedStrings from 'react-localization';
import { EN } from 'Static/labels/english';
import { ES } from 'Static/labels/español';
import { FR } from 'Static/labels/français';
import { DE } from 'Static/labels/deutsch';
import { IT } from 'Static/labels/italiano';
import { PT } from 'Static/labels/português';
import { NL } from 'Static/labels/nederlands';
import { ZH } from 'Static/labels/chinese';
import { JA } from 'Static/labels/japanese';
import { KO } from 'Static/labels/korean';

export const strings =
	new LocalizedStrings({
		en: EN,
		es: ES,
		fr: FR,
		it: IT,
		de: DE,
		pt: PT,
		nl: NL,
		zh: ZH,
		ja: JA,
		ko: KO,
	}) || EN;
