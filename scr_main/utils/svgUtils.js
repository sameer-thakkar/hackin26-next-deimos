class SvgUtils {
	/**
	 * Removes width and height attributes on the svg tag
	 * @param svg
	 * @returns string
	 */
	static cleanSeatMapSvg(svg) {
		let cleanSvg = svg;
		if (/<svg[^>]*width=("|')[0-9a-z.]*('|").*>/.test(svg))
			cleanSvg = cleanSvg.replace(/width=("|')[0-9a-z.]*('|")/, '');
		if (/<svg[^>]*height=("|')[0-9a-z.]*('|").*>/.test(svg))
			cleanSvg = cleanSvg.replace(/height=("|')[0-9a-z.]*('|")/, '');
		return cleanSvg;
	}
}

export default SvgUtils;
