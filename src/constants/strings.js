import LocalizedStrings from 'react-localization';
import { EN } from 'Static/labels/english';
import { ES } from 'Static/labels/español';
import { FR } from 'Static/labels/français';
import { DE } from 'Static/labels/deutsch';
import { IT } from 'Static/labels/italiano';
import { PT } from 'Static/labels/português';
import { NL } from 'Static/labels/nederlands';
import { JA } from 'Static/labels/japanese';
import { KO } from 'Static/labels/korean';
import { ZH_CN } from 'Static/labels/simplifiedChinese';
import { ZH_TW } from 'Static/labels/traditionalChinese';

export const strings =
	new LocalizedStrings({
		en: EN,
		es: ES,
		fr: FR,
		it: IT,
		de: DE,
		pt: PT,
		nl: NL,
		ja: JA,
		ko: KO,
		'zh-cn': ZH_CN,
		'zh-tw': ZH_TW,
	}) || EN;
